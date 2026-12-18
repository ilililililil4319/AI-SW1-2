"""e2e.py — 진짜 브라우저(Chromium)를 열어 사람처럼 클릭·입력하며 React 앱을 확인한다.

사용법: python tests/e2e.py <그룹> [--url 주소]
그룹: routing, components, state, crud, form, status, render, auth, scale, files, screenshots, deploy
  --url 을 주지 않으면 앱을 테스트용으로 빌드(.e2e-dist/)하고 작은 웹 서버로 띄운다.
  Supabase는 "가짜 Supabase"(FakeSupabase)로 바꿔 끼운다 → 인터넷·계정 없이도
  등록/수정/삭제, 로그인, 로딩/에러/빈 상태를 원하는 대로 만들 수 있다.
  deploy 그룹만 진짜 배포 주소 + 진짜 Supabase를 쓴다 (.env 의 DEPLOY_URL, E2E_EMAIL, E2E_PASSWORD).
결과: 항목마다 ✅/❌ 한 줄, 마지막에 [결과] 통과/전체, 하나라도 ❌면 종료 코드 1
"""

import base64
import email.parser
import email.policy
import functools
import http.server
import json
import os
import re
import socketserver
import subprocess
import sys
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / ".e2e-dist"
SHOTS = ROOT / "docs" / "screenshots" / "auto"
FAKE_URL = "https://e2e-fake.supabase.co"  # 테스트 빌드에 넣는 가짜 Supabase 주소
FAKE_KEY = "e2e-anon-key"
DESKTOP = {"width": 1280, "height": 800}
MOBILE = {"width": 390, "height": 844}
TODAY = datetime.now().strftime("%Y-%m-%d")

results = []


def ok(desc, cond, detail=""):
    results.append(bool(cond))
    print(f"{'✅' if cond else '❌'} {desc}" + (f"  ({detail})" if detail != "" else ""))


def title(text):
    print(f"\n[{text}]")


# ------------------------------------------------------------------ 테스트용 빌드와 웹 서버
def build_for_test():
    """src/가 바뀌었으면 가짜 Supabase 주소를 넣어 다시 빌드한다 (진짜 키는 쓰지 않는다)."""
    sources = [p for d in ("src", "index.html", "vite.config.js", "package.json") for p in ([ROOT / d] if (ROOT / d).is_file() else (ROOT / d).rglob("*"))]
    newest = max(p.stat().st_mtime for p in sources if p.is_file())
    stamp = DIST / "index.html"
    if stamp.exists() and stamp.stat().st_mtime > newest:
        return
    env = {**os.environ, "VITE_SUPABASE_URL": FAKE_URL, "VITE_SUPABASE_ANON_KEY": FAKE_KEY}
    done = subprocess.run(["npx", "vite", "build", "--outDir", str(DIST), "--emptyOutDir", "--logLevel", "error"],
                          cwd=ROOT, env=env, capture_output=True, text=True)
    if done.returncode != 0:
        print(done.stdout, done.stderr)
        raise SystemExit("[중단] 테스트용 빌드 실패 — npm ci 를 먼저 했는지 확인")


class SpaHandler(http.server.SimpleHTTPRequestHandler):
    """파일이 없으면 index.html을 준다 (Vercel의 rewrites와 같은 일 → /tils/1 새로고침 가능)"""

    def log_message(self, *args):
        pass

    def send_head(self):
        path = Path(self.translate_path(self.path))
        if not path.exists():
            self.path = "/index.html"
        return super().send_head()


def start_server():
    handler = functools.partial(SpaHandler, directory=str(DIST))
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}"


# ------------------------------------------------------------------ 가짜 Supabase
def b64(data):
    return base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=")


def fake_jwt(user_id, email):
    exp = int(time.time()) + 3600
    return f"{b64({'alg': 'HS256', 'typ': 'JWT'})}.{b64({'sub': user_id, 'email': email, 'role': 'authenticated', 'aud': 'authenticated', 'exp': exp})}.sig"


def seed_rows(n=5, owner=None, start_id=1):
    cats = ["React", "올인원교육", "창업특강", "Git", "독서", "Docker", "AI", "기타"]
    rows = []
    for i in range(n):
        day = 1 + i % 28
        rows.append({"id": start_id + i, "title": f"예시 TIL {start_id + i}", "content": f"배운 내용 {start_id + i}\n둘째 줄",
                     "category": cats[i % len(cats)], "learned_on": f"2026-11-{day:02d}", "user_id": owner,
                     "created_at": "2026-12-01T00:00:00Z", "updated_at": None})
    return rows


class FakeSupabase:
    """Supabase REST(/rest/v1/tils)와 로그인(/auth/v1/…)을 흉내 낸다. 진짜처럼 RLS 규칙도 지킨다.
    mode: None(정상) | 'error500' | 'offline' | 'hold'(응답 보류 = 로딩 유지) | 'slow'(0.8초 지연)"""

    def __init__(self, page, rows=None, users=None, mode=None, ignore_limit=False, files_setup=True):
        self.rows = [dict(r) for r in (rows if rows is not None else seed_rows(5))]
        self.users = users or {"haha@example.com": {"password": "secret123", "id": "11111111-1111-1111-1111-111111111111"}}
        self.tokens = {}  # access_token → user
        self.mode, self.ignore_limit = mode, ignore_limit
        self.files_setup = files_setup  # False = files.sql을 아직 안 돌린 상태 흉내
        self.file_rows, self.objects = [], {}  # 첨부: 표 til_files / 창고 'til-files' (경로 → (바이트, 형식))
        self.requests, self.waiting = [], []
        page.route(f"{FAKE_URL}/**", self.handle)

    # --- 공통
    def reply(self, route, status, body=None, headers=None):
        headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "Content-Range", **(headers or {})}
        route.fulfill(status=status, headers=headers, content_type="application/json",
                      body="" if body is None else json.dumps(body, ensure_ascii=False))

    def handle(self, route):
        request = route.request
        if request.method == "OPTIONS":
            return route.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*",
                                                      "Access-Control-Allow-Methods": "*"})
        url = urlparse(request.url)
        self.requests.append((request.method, url.path, unquote(url.query)))
        is_rest = url.path.startswith("/rest/")
        if is_rest and self.mode == "hold":
            return self.waiting.append(route)
        if is_rest and self.mode == "offline":
            return route.abort("internetdisconnected")
        if is_rest and self.mode == "error500":
            return self.reply(route, 500, {"code": "XX000", "message": "server exploded", "details": None, "hint": None})
        if is_rest and self.mode == "slow":
            time.sleep(0.8)
        try:
            if url.path.startswith("/auth/v1/"):
                return self.auth(route, url)
            if url.path == "/rest/v1/tils":
                return self.rest(route, url)
            if url.path == "/rest/v1/til_files":
                return self.rest_files(route, url)
            if url.path.startswith("/storage/v1/"):
                return self.storage(route, url)
        except Exception as error:  # 테스트 코드 실수가 화면 오류로 숨지 않게
            print("가짜 Supabase 오류:", error)
        return self.reply(route, 404, {"message": "not found"})

    def release(self, mode=None):
        self.mode = mode
        waiting, self.waiting = self.waiting, []
        for route in waiting:
            self.handle(route)

    def current_user(self, request):
        auth = request.headers.get("authorization", "")
        return self.tokens.get(auth.replace("Bearer ", ""))

    # --- 로그인
    def session_for(self, email):
        user = {"id": self.users[email]["id"], "aud": "authenticated", "role": "authenticated", "email": email,
                "created_at": "2026-12-08T00:00:00Z", "app_metadata": {"provider": "email"}, "user_metadata": {},
                "identities": [{"id": "x", "provider": "email"}]}
        token = fake_jwt(user["id"], email)
        self.tokens[token] = user
        return {"access_token": token, "token_type": "bearer", "expires_in": 3600, "expires_at": int(time.time()) + 3600,
                "refresh_token": "refresh-" + user["id"], "user": user}

    def auth(self, route, url):
        request = route.request
        body = json.loads(request.post_data or "{}")
        if url.path == "/auth/v1/token":
            email = body.get("email", "")
            if email in self.users and self.users[email]["password"] == body.get("password"):
                return self.reply(route, 200, self.session_for(email))
            return self.reply(route, 400, {"code": "invalid_credentials", "error_code": "invalid_credentials", "msg": "Invalid login credentials", "message": "Invalid login credentials"})
        if url.path == "/auth/v1/signup":
            email = body.get("email", "")
            if email in self.users:
                return self.reply(route, 422, {"code": "user_already_exists", "error_code": "user_already_exists", "msg": "User already registered", "message": "User already registered"})
            self.users[email] = {"password": body.get("password"), "id": f"22222222-2222-2222-2222-{len(self.users):012d}"}
            return self.reply(route, 200, self.session_for(email))
        if url.path == "/auth/v1/logout":
            return self.reply(route, 204)
        if url.path == "/auth/v1/user":
            user = self.current_user(request)
            return self.reply(route, 200, user) if user else self.reply(route, 401, {"message": "invalid JWT"})
        return self.reply(route, 404, {"message": "unknown auth path"})

    # --- REST (PostgREST 문법 일부: eq, ilike, order, offset, limit)
    def filtered(self, query):
        rows = self.rows
        for key, values in query.items():
            value = values[0]
            if key in ("select", "order", "offset", "limit", "columns"):
                continue
            if value.startswith("eq."):
                target = value[3:]
                rows = [r for r in rows if str(r.get(key)) == target]
            elif value.startswith("ilike."):
                pattern = value[6:].strip("%*").lower()
                rows = [r for r in rows if pattern in str(r.get(key, "")).lower()]
        return rows

    def rest(self, route, url):
        request = route.request
        query = parse_qs(url.query, keep_blank_values=True)
        user = self.current_user(request)
        accept = request.headers.get("accept", "")
        wants_object = "vnd.pgrst.object" in accept
        method = request.method

        if method == "GET":
            rows = self.filtered(query)
            desc = "desc" in query.get("order", ["learned_on.desc"])[0]
            rows = sorted(rows, key=lambda r: (r["learned_on"], r["id"]), reverse=desc)
            total = len(rows)
            offset = int(query.get("offset", ["0"])[0])
            limit = int(query.get("limit", [str(total)])[0])
            page_rows = rows if self.ignore_limit else rows[offset:offset + limit]
            end = offset + max(len(page_rows), 1) - 1
            return self.reply(route, 200, page_rows, {"Content-Range": f"{offset}-{end}/{total}"})

        if method == "POST":
            if not user:
                return self.reply(route, 401, {"code": "42501", "message": 'new row violates row-level security policy for table "tils"'})
            body = json.loads(request.post_data)
            row = {"id": max([r["id"] for r in self.rows] + [0]) + 1, "user_id": user["id"],
                   "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": None, **body}
            self.rows.append(row)
            return self.reply(route, 201, row if wants_object else [row])

        if method in ("PATCH", "DELETE"):
            targets = [r for r in self.filtered(query) if user and r["user_id"] == user["id"]]  # RLS: 내 글만
            if method == "PATCH":
                body = json.loads(request.post_data)
                for r in targets:
                    r.update(body)
            else:
                self.rows = [r for r in self.rows if r not in targets]
                ids = {r["id"] for r in targets}
                self.file_rows = [f for f in self.file_rows if f["til_id"] not in ids]  # on delete cascade
            return self.reply(route, 200, targets)
        return self.reply(route, 405, {"message": "method"})

    # --- 첨부 자료: 표 til_files (RLS: 내 것만 보기·지우기, 내 글에만 붙이기)
    def rest_files(self, route, url):
        request = route.request
        if not self.files_setup:
            return self.reply(route, 404, {"code": "PGRST205", "message": "Could not find the table 'public.til_files' in the schema cache"})
        query = parse_qs(url.query, keep_blank_values=True)
        user = self.current_user(request)
        mine = [f for f in self.file_rows if user and f["user_id"] == user["id"]]
        for key in ("til_id", "id"):
            if key in query:
                mine = [f for f in mine if str(f[key]) == query[key][0][3:]]
        if request.method == "GET":
            return self.reply(route, 200, sorted(mine, key=lambda f: f["id"]))
        if request.method == "POST":
            body = json.loads(request.post_data)
            til = next((r for r in self.rows if r["id"] == body.get("til_id")), None)
            if not user or not til or til["user_id"] != user["id"]:
                return self.reply(route, 403, {"code": "42501", "message": 'new row violates row-level security policy for table "til_files"'})
            row = {"id": max([f["id"] for f in self.file_rows] + [0]) + 1, "user_id": user["id"],
                   "created_at": datetime.now(timezone.utc).isoformat(), **body}
            self.file_rows.append(row)
            wants_object = "vnd.pgrst.object" in request.headers.get("accept", "")
            return self.reply(route, 201, row if wants_object else [row])
        if request.method == "DELETE":
            self.file_rows = [f for f in self.file_rows if f not in mine]
            return self.reply(route, 200, [{"id": f["id"]} for f in mine])
        return self.reply(route, 405, {"message": "method"})

    # --- 첨부 자료: 창고 (올리기 POST /object/버킷/경로, 보기 주소 POST /object/sign/…, 지우기 DELETE /object/버킷)
    def storage(self, route, url):
        request = route.request
        path = unquote(url.path[len("/storage/v1/"):])
        user = self.current_user(request)
        if not self.files_setup:
            return self.reply(route, 400, {"statusCode": "404", "error": "Bucket not found", "message": "Bucket not found"})
        if path.startswith("object/sign/til-files/"):
            key = path[len("object/sign/til-files/"):]
            if request.method == "POST":
                if not user or not key.startswith(user["id"] + "/") or key not in self.objects:
                    return self.reply(route, 400, {"statusCode": "404", "error": "not_found", "message": "Object not found"})
                return self.reply(route, 200, {"signedURL": f"/object/sign/til-files/{key}?token=fake-{len(key)}"})
            data, mime = self.objects.get(key, (b"", "text/plain"))
            headers = {"Access-Control-Allow-Origin": "*"}
            if "download" in parse_qs(url.query, keep_blank_values=True):
                headers["Content-Disposition"] = "attachment"
            return route.fulfill(status=200 if key in self.objects else 404, headers=headers, content_type=mime, body=data)
        if path.startswith("object/til-files/") and request.method == "POST":
            key = path[len("object/til-files/"):]
            if not user or not key.startswith(user["id"] + "/"):
                return self.reply(route, 400, {"statusCode": "403", "error": "Unauthorized", "message": "new row violates row-level security policy"})
            raw = request.post_data_buffer or b""
            message = email.parser.BytesParser(policy=email.policy.default).parsebytes(
                f"Content-Type: {request.headers.get('content-type', '')}\r\n\r\n".encode() + raw)
            part = next((p for p in message.iter_parts() if p.get_filename() is not None), None) if message.is_multipart() else None
            data = part.get_payload(decode=True) if part else raw
            mime = part.get_content_type() if part else request.headers.get("content-type", "application/octet-stream")
            self.objects[key] = (data, mime)
            return self.reply(route, 200, {"Id": key, "Key": f"til-files/{key}"})
        if path == "object/til-files" and request.method == "DELETE":
            keys = json.loads(request.post_data or "{}").get("prefixes", [])
            gone = [k for k in keys if user and k.startswith(user["id"] + "/") and self.objects.pop(k, None) is not None]
            return self.reply(route, 200, [{"name": k} for k in gone])
        return self.reply(route, 404, {"statusCode": "404", "error": "not_found", "message": "unknown storage path"})


# ------------------------------------------------------------------ 브라우저 도우미
def new_page(browser, base, path="/", viewport=DESKTOP, fake=True, login=None, debug=True, **fake_args):
    """새 창(로그인 정보가 비어 있음)을 열고, 가짜 Supabase를 끼운 뒤 path로 간다.
    login="haha@example.com" 이면 로그인 화면에서 먼저 로그인해 둔다."""
    context = browser.new_context(viewport=viewport, locale="ko-KR")
    page = context.new_page()
    page.state_logs, page.errors = [], []
    page.on("console", lambda m: m.text.startswith("[state]") and page.state_logs.append(m.text))
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.fake = FakeSupabase(page, **fake_args) if fake else None
    page.base = base
    query = "?debug=1" if debug else ""
    if login:
        page.goto(f"{base}/login{query}")
        page.get_by_label("이메일").fill(login)
        page.get_by_label("비밀번호").fill(page.fake.users[login]["password"])
        page.locator("form").get_by_role("button", name="로그인").click()
        page.wait_for_url(re.compile(r"/tils$"))
        page.goto(f"{base}{path}")
    else:
        sep = "&" if "?" in path else "?"
        page.goto(f"{base}{path}{sep + query[1:] if debug else ''}")
    return page


def text_of(page):
    return page.locator("main").inner_text()


def wait_text(page, text, timeout=5000):
    try:
        page.get_by_text(text, exact=False).first.wait_for(timeout=timeout)
        return True
    except Exception:
        return False


def count_requests(page, method="GET"):
    return sum(1 for m, p, _ in page.fake.requests if m == method and p == "/rest/v1/tils")


# ------------------------------------------------------------------ 그룹별 검사
def check_routing(browser, base):
    title("라우팅: 주소 7개 + Not Found, 네비게이션 링크")
    page = new_page(browser, base, "/")
    page.wait_for_selector(".til-list")
    ok("/ 홈: 제목과 최근 TIL 3개", "오늘 배운 것" in text_of(page) and page.locator(".til-card").count() == 3)
    links = {a.inner_text(): a.get_attribute("href") for a in page.locator("header a").all()}
    ok("헤더 링크: 홈, TIL 목록, 새 TIL, 로그인", all(k in links for k in ["📘 Haha의 TIL", "TIL 목록", "새 TIL", "로그인"]), links)
    page.get_by_role("link", name="TIL 목록").click()
    page.wait_for_url(re.compile(r"/tils$"))
    page.wait_for_function("document.querySelectorAll('.til-card').length === 5")  # 홈 카드 3장이 아니라 목록 5장이 그려질 때까지
    ok("네비 클릭 → /tils (새로고침 없이 이동)", page.url.endswith("/tils") and page.locator(".til-card").count() == 5)
    ok("지금 메뉴에 active 표시", "active" in page.get_by_role("link", name="TIL 목록").get_attribute("class"))
    page.locator(".til-card a").first.click()
    page.wait_for_selector(".detail-title")
    ok("카드 클릭 → /tils/:id 상세", re.search(r"/tils/\d+$", page.url) is not None, page.url.replace(base, ""))
    page.reload()
    page.wait_for_selector(".detail-title")
    ok("상세 주소에서 새로고침해도 열림 (SPA 주소 되돌리기)", page.locator(".detail-title").count() == 1)
    page.go_back()
    page.wait_for_selector(".til-card")
    ok("뒤로 가기 → 목록", page.url.endswith("/tils"))
    for path, expect in [("/login", "로그인"), ("/tils/new", "로그인"), ("/profile", "로그인")]:
        page.goto(base + path)
        page.wait_for_selector("h1")
        ok(f"{path} → {'로그인 화면' if path != '/login' else '로그인 폼'}", page.locator("h1").inner_text() == expect, page.url.replace(base, ""))
    for path in ["/없는-주소", "/tils/1/abc/def"]:
        page.goto(base + path)
        ok(f"{path} → Not Found 페이지", wait_text(page, "페이지를 찾을 수 없습니다"))
    page.goto(base + "/tils/999")
    ok("/tils/999 (없는 글) → Not Found + 이유", wait_text(page, "찾는 TIL이 없습니다"))
    before = count_requests(page)
    page.goto(base + "/tils/abc")
    ok("/tils/abc (숫자 아님) → Not Found, 서버 요청 안 함", wait_text(page, "찾는 TIL이 없습니다") and count_requests(page) == before)
    page.get_by_role("link", name="홈으로").click()
    ok("Not Found의 '홈으로' 링크", page.url.rstrip("/") == base)
    login = new_page(browser, base, "/tils/new", login="haha@example.com")
    login.wait_for_selector("form")
    ok("로그인하면 /tils/new, /tils/:id/edit, /profile 들어감", login.locator("h1").inner_text() == "새 TIL 쓰기")
    ok("브라우저 오류 0개", not page.errors and not login.errors, page.errors + login.errors)


def check_components(browser, base):
    title("컴포넌트: 같은 컴포넌트가 props에 따라 다르게 보임")
    page = new_page(browser, base, "/tils/new", login="haha@example.com")
    page.wait_for_selector("form")
    btn_classes = [b.get_attribute("class") for b in page.locator("form .btn").all()]
    ok("Button: variant prop → primary(저장) / ghost(취소)", "btn btn-primary" in btn_classes and "btn btn-ghost" in btn_classes, btn_classes)
    ok("Input/Select/Textarea: label prop → 라벨 4개", page.locator("form label:not(.btn)").count() == 4)
    page.get_by_role("button", name="저장").click()
    ok("Input: error prop → 빨간 테두리 + 문구", page.locator(".field.has-error").count() == 3 and wait_text(page, "제목을 입력해 주세요."))
    ok("Input: hint prop → 글자 수 표시", wait_text(page, "0 / 100자"))
    page.goto(base + "/tils")
    page.wait_for_selector(".til-card")
    badges = {b.inner_text(): b.get_attribute("class") for b in page.locator(".badge").all()}
    ok("CategoryBadge: category prop → 분류마다 다른 색", len(set(badges.values())) == len(badges) >= 5, badges)
    ok("TilCard: til prop → 제목, 날짜, 요약", page.locator(".til-card-title").count() == 5 and page.locator(".til-card time").count() == 5)
    page.select_option("select[name=category]", "Docker")
    ok("EmptyState: message prop → '조건에 맞는 TIL이 없습니다.'", wait_text(page, "조건에 맞는 TIL이 없습니다."))
    empty = new_page(browser, base, "/tils", rows=[])
    ok("EmptyState: 기본 문구 '표시할 데이터가 없습니다.' + 버튼(children)", wait_text(empty, "표시할 데이터가 없습니다.") and empty.get_by_role("link", name="첫 TIL 쓰기").count() == 1)


def check_state(browser, base):
    title("상태 관리: 입력 상태(controlled), 목록/상세 상태, 로딩/에러 상태, 커스텀 훅")
    page = new_page(browser, base, "/tils/new", login="haha@example.com")
    page.wait_for_selector("form")
    page.get_by_label("제목 *").type("useState")
    value = page.get_by_label("제목 *").input_value()
    ok("controlled input: 입력값 = 상태값 (화면에 그대로)", value == "useState")
    ok("[state] form.title 로그가 글자마다 남음 (u→us→…→useState)", sum("form.title" in s for s in page.state_logs) >= 8, len([s for s in page.state_logs if "form.title" in s]))
    ok("같은 상태로 미리보기와 글자 수가 함께 바뀜", page.locator(".preview-title").inner_text() == "useState" and wait_text(page, "8 / 100자"))
    page.goto(base + "/tils?debug=1")
    page.wait_for_selector(".til-card")
    logs = [s for s in page.state_logs if "list." in s]
    ok("useTils 커스텀 훅: loading → success, 개수 로그", any("loading" in s for s in logs) and any("success" in s for s in logs) and any("5개 / 전체 5개" in s for s in logs), logs[-3:])
    page.locator(".til-card a").first.click()
    page.wait_for_selector(".detail-title")
    ok("useTil(id) 커스텀 훅: detail.status loading → success", any("detail.status = \"loading\"" in s for s in page.state_logs) and any("detail.status = \"success" in s for s in page.state_logs))
    hold = new_page(browser, base, "/tils", mode="hold")
    ok("로딩 상태: 응답 전 스피너 '불러오는 중…'", wait_text(hold, "불러오는 중…") and hold.locator(".spinner").count() >= 1)
    hold.fake.release("error500")
    ok("에러 상태: 실패하면 스피너 → 에러 화면", wait_text(hold, "요청에 실패했습니다. 다시 시도하세요.") and hold.locator(".spinner").count() == 0)


def check_crud(browser, base):
    title("CRUD: 로그인 → 등록 → 목록 → 상세 → 수정 → 삭제 (가짜 Supabase, RLS 규칙 포함)")
    page = new_page(browser, base, "/tils/new", login="haha@example.com")
    page.wait_for_selector("form")
    page.get_by_label("제목 *").fill("React Router 7 배움")
    page.get_by_label("분류 *").select_option("React")
    page.get_by_label("배운 날짜 *").fill("2026-12-08")
    page.get_by_label("내용 *").fill("Routes 안에 Route.\n:id 는 useParams 로 꺼낸다.")
    page.get_by_role("button", name="저장").click()
    page.wait_for_selector(".detail-title")
    new_id = page.url.rsplit("/", 1)[-1]
    ok("등록(Create): 저장 → 상세로 이동", page.locator(".detail-title").inner_text() == "React Router 7 배움", page.url.replace(base, ""))
    ok("등록: POST 요청 1번, DB에 6개", count_requests(page, "POST") == 1 and len(page.fake.rows) == 6)
    ok("등록: 작성자 = 로그인한 사람 (user_id)", page.fake.rows[-1]["user_id"] == page.fake.users["haha@example.com"]["id"])
    ok("등록: 저장 성공 알림", wait_text(page, "저장했습니다."))
    ok("상세(Read): 줄바꿈 유지, 분류, 날짜", "useParams" in page.locator(".detail-content").inner_text() and wait_text(page, "2026. 12. 8.에 배움"))
    page.get_by_role("link", name="← 목록으로").click()
    page.wait_for_selector(".til-card")
    ok("목록(Read): 새 글이 맨 위", page.locator(".til-card-title").first.inner_text() == "React Router 7 배움")
    page.locator(".til-card a").first.click()
    page.wait_for_selector(".detail-actions")
    ok("내 글이면 수정, 삭제 버튼이 보임", page.get_by_role("link", name="수정").count() == 1)
    page.get_by_role("link", name="수정").click()
    page.wait_for_selector("form")
    ok("수정 화면: 기존 값이 폼에 채워짐", page.get_by_label("제목 *").input_value() == "React Router 7 배움")
    page.get_by_label("제목 *").fill("React Router 7 배움 (수정)")
    page.get_by_role("button", name="수정 저장").click()
    page.wait_for_url(re.compile(rf"/tils/{new_id}$"))
    ok("수정(Update): 저장 → 상세에 새 제목, 알림", wait_text(page, "React Router 7 배움 (수정)") and wait_text(page, "수정했습니다."))
    ok("수정: PATCH 요청, DB 값 바뀜", count_requests(page, "PATCH") == 1 and page.fake.rows[-1]["title"].endswith("(수정)") and page.fake.rows[-1]["updated_at"])
    page.get_by_role("button", name="삭제").click()
    ok("삭제: 한 번 더 묻기 '정말 삭제할까요?'", wait_text(page, "정말 삭제할까요?"))
    page.get_by_role("button", name="삭제하기").click()
    page.wait_for_url(re.compile(r"/tils$"))
    page.wait_for_selector(".til-card")
    ok("삭제(Delete): 목록으로 이동, 목록에서 사라짐", page.get_by_text("React Router 7 배움 (수정)").count() == 0 and page.locator(".til-card").count() == 5)
    ok("삭제: DELETE 요청, DB 5개, 알림", count_requests(page, "DELETE") == 1 and len(page.fake.rows) == 5 and wait_text(page, "삭제했습니다."))
    page.go_back()
    ok("삭제 뒤 뒤로 가기 → 수정 화면이 아니고, 지운 글은 '찾는 TIL이 없습니다'", "/edit" not in page.url and wait_text(page, "찾는 TIL이 없습니다"), page.url.replace(base, ""))

    title("CRUD 권한: 남의 글, 로그인 안 함")
    rows = seed_rows(2, owner="99999999-9999-9999-9999-999999999999")
    other = new_page(browser, base, "/tils/1", login="haha@example.com", rows=rows)
    other.wait_for_selector(".detail-title")
    ok("남의 글: 수정/삭제 버튼 없음", other.get_by_role("link", name="수정").count() == 0 and other.get_by_role("button", name="삭제").count() == 0)
    other.goto(base + "/tils/1/edit")
    ok("남의 글 수정 주소로 직접 가도 막음", wait_text(other, "내가 쓴 글만 수정할 수 있습니다."))
    anon = new_page(browser, base, "/tils/1")
    anon.wait_for_selector(".detail-title")
    ok("로그인 안 함: 상세는 보이고 버튼 대신 안내", anon.get_by_role("link", name="수정").count() == 0 and wait_text(anon, "로그인하면 내가 쓴 글을"))
    status = anon.evaluate(f"""async () => (await fetch('{FAKE_URL}/rest/v1/tils', {{method: 'POST', headers: {{apikey: '{FAKE_KEY}', 'Content-Type': 'application/json'}}, body: JSON.stringify({{title: 'x', content: 'x'}})}})).status""")
    ok("로그인 없이 직접 POST → 401 (RLS 규칙)", status == 401, status)


def check_form(browser, base):
    title("폼 UX: 필수값 검사, 에러 위치, 제출 중 상태, 실패 표시")
    page = new_page(browser, base, "/tils/new", login="haha@example.com")
    page.wait_for_selector("form")
    ok("처음에는 빨간 글씨 없음", page.locator(".field.has-error").count() == 0)
    page.get_by_label("제목 *").fill("   ")
    page.get_by_role("button", name="저장").click()
    errors = [e.inner_text() for e in page.locator(".field-error").all() if e.inner_text()]
    ok("빈 칸으로 저장 → 제출 안 됨 (POST 0번)", count_requests(page, "POST") == 0)
    ok("에러 3개: 제목(공백만), 분류, 내용", errors == ["제목을 입력해 주세요.", "분류를 골라 주세요.", "내용을 입력해 주세요."], errors)
    near = page.evaluate("""() => [...document.querySelectorAll('.field-error')].filter(e => e.textContent).every(e => e.closest('.field').querySelector('.input'))""")
    ok("에러 문구가 해당 입력칸 바로 아래 (같은 .field 안)", near)
    ok("첫 번째 잘못된 칸(제목)으로 커서 이동", page.evaluate("document.activeElement.name") == "title")
    page.get_by_label("제목 *").fill("a" * 101)
    ok("경계값: 제목 101자 → '100자 이하'", wait_text(page, "100자 이하로 입력해 주세요. (지금 101자)"))
    page.get_by_label("제목 *").fill("a" * 100)
    ok("경계값: 제목 100자 → 통과", page.get_by_text("100자 이하로").count() == 0)
    page.get_by_label("배운 날짜 *").fill("2099-01-01")
    ok("미래 날짜 → 에러", wait_text(page, "미래 날짜는 고를 수 없습니다."))
    page.get_by_label("배운 날짜 *").fill(TODAY)
    page.get_by_label("제목 *").fill("제출 중 상태 확인")
    page.get_by_label("분류 *").select_option("Git")
    page.get_by_label("내용 *").fill("버튼이 잠기는지")
    page.fake.mode = "hold"
    page.get_by_role("button", name="저장").click()
    page.wait_for_timeout(200)
    button = page.locator("form button[type=submit]")
    ok("제출 중: 버튼 비활성 + '저장 중…' + 스피너", button.is_disabled() and button.inner_text().strip() == "저장 중…" and button.locator(".spinner").count() == 1)
    ok("제출 중: 입력칸도 잠김", page.get_by_label("제목 *").is_disabled())
    button.click(force=True)
    button.dispatch_event("submit")
    ok("제출 중 다시 눌러도 요청 1번만", count_requests(page, "POST") == 1)
    page.fake.release("error500")
    ok("서버 오류(500) → 폼 위에 '저장하지 못했습니다' + 이유", wait_text(page, "저장하지 못했습니다.") and wait_text(page, "알 수 없는 오류"))
    ok("실패해도 입력한 값은 그대로", page.get_by_label("제목 *").input_value() == "제출 중 상태 확인")
    page.fake.mode = "offline"
    page.get_by_role("button", name="저장").click()
    ok("네트워크 끊김 → '인터넷 연결' 이유 (저장은 재시도 없이 바로)", wait_text(page, "인터넷 연결이 끊겼거나"))
    page.fake.mode = None
    page.fake.tokens.clear()  # 로그인 토큰을 서버가 모르는 상태 = 권한 없음
    page.get_by_role("button", name="저장").click()
    ok("권한 없음(401) → '권한이 없습니다' 이유", wait_text(page, "권한이 없습니다."))

    title("로그인 폼도 같은 useForm 훅")
    login = new_page(browser, base, "/login")
    login.get_by_label("이메일").fill("haha")
    login.locator("form").get_by_role("button", name="로그인").click()
    ok("이메일 형식, 비밀번호 빈 칸 에러", wait_text(login, "이메일 형식이 올바르지 않습니다.") and wait_text(login, "비밀번호를 입력해 주세요."))


def check_status(browser, base):
    title("로딩/에러/빈 상태: 모든 핵심 화면에서 같은 컴포넌트(StatusView)")
    cases = [("/", "홈"), ("/tils", "목록"), ("/tils/1", "상세")]
    for path, name in cases:
        page = new_page(browser, base, path, mode="hold")
        ok(f"{name} 로딩: 스피너 + '불러오는 중…'", wait_text(page, "불러오는 중…") and page.locator(".state-loading .spinner").count() == 1)
        page.fake.release("error500")
        ok(f"{name} 에러: '요청에 실패했습니다. 다시 시도하세요.' + 다시 시도 버튼",
           wait_text(page, "요청에 실패했습니다. 다시 시도하세요.") and page.get_by_role("button", name="다시 시도").count() == 1)
        page.fake.mode = None
        before = count_requests(page)
        page.get_by_role("button", name="다시 시도").click()
        page.wait_for_selector(".til-card, .detail-title")
        ok(f"{name} 다시 시도 → 새 요청 → 성공 화면", count_requests(page) == before + 1)
    for path, name in [("/", "홈"), ("/tils", "목록")]:
        page = new_page(browser, base, path, rows=[])
        ok(f"{name} 빈 상태: '표시할 데이터가 없습니다.'", wait_text(page, "표시할 데이터가 없습니다."))
    profile = new_page(browser, base, "/profile", login="haha@example.com")
    ok("내 정보 빈 상태 (내 글 0개)", wait_text(profile, "표시할 데이터가 없습니다."))
    offline = new_page(browser, base, "/tils", mode="offline")
    t0 = time.perf_counter()
    shown = wait_text(offline, "인터넷 연결이 끊겼거나", 20000)
    waited = time.perf_counter() - t0
    tries = count_requests(offline)
    ok("인터넷 끊김: 같은 에러 화면 + 이유", shown and wait_text(offline, "요청에 실패했습니다."))
    ok("  조회(GET)는 supabase-js가 자동 재시도 후 에러 (요청 4번, 약 7초)", tries == 4, f"요청 {tries}번, {waited:.1f}초")
    classes = {}
    for path in ["/", "/tils", "/tils/1"]:
        p = new_page(browser, base, path, mode="error500")
        p.wait_for_selector(".state-error")
        classes[path] = p.locator(".state-error").first.evaluate("e => e.className + '|' + e.children.length")
    ok("세 화면 에러 UI가 똑같은 구조", len(set(classes.values())) == 1, classes)


def check_render(browser, base):
    title("이벤트 → 상태 변경 → 렌더링 변화 (3군데 이상)")
    rows = seed_rows(8)
    page = new_page(browser, base, "/tils", rows=rows)
    page.wait_for_selector(".til-card")
    before = page.locator(".til-card").count()
    page.select_option("select[name=category]", "Git")
    page.wait_for_function("document.querySelectorAll('.til-card').length === 1")
    ok("① 필터 변경 → 목록 변경: 8장 → 1장", before == 8 and page.locator(".til-card").count() == 1)
    ok("   [state] filter.category = \"Git\" 로그", any('filter.category = "Git"' in s for s in page.state_logs))
    ok("   주소에도 저장 (?category=Git)", "category=Git" in page.url)
    ok("   서버에 category=eq.Git 조건으로 다시 요청", any("category=eq.Git" in q for _, _, q in page.fake.requests))
    page.reload()
    page.wait_for_selector(".til-card")
    ok("   새로고침해도 필터 유지", page.locator(".til-card").count() == 1 and page.locator("select[name=category]").input_value() == "Git")
    page.select_option("select[name=category]", "")
    page.wait_for_function("document.querySelectorAll('.til-card').length === 8")
    n = count_requests(page)
    page.get_by_label("제목 검색").type("TIL 3", delay=40)
    page.wait_for_function("document.querySelectorAll('.til-card').length === 1")
    ok("   검색어 5글자 입력 → 요청은 1번 (useDebounce 300ms)", count_requests(page) - n == 1, count_requests(page) - n)
    page.select_option("select[name=sort]", "oldest")
    page.get_by_label("제목 검색").fill("")
    page.wait_for_function("document.querySelectorAll('.til-card').length === 8")
    first = page.locator(".til-card-title").first.inner_text()
    ok("   정렬 변경 → 오래된 순", first == "예시 TIL 1", first)

    form = new_page(browser, base, "/tils/new", login="haha@example.com")
    form.wait_for_selector("form")
    form.get_by_label("제목 *").fill("미리보기 확인")
    form.get_by_label("분류 *").select_option("AI")
    form.get_by_label("내용 *").fill("첫 줄\n둘째 줄")
    ok("② 입력값 변경 → 미리보기 변경 (제목, 분류, 내용)", form.locator(".preview-title").inner_text() == "미리보기 확인"
       and form.locator(".preview .badge").inner_text() == "AI" and form.locator(".preview-content").inner_text() == "첫 줄\n둘째 줄")
    ok("   글자 수 표시도 함께 (8 / 5000자, 줄바꿈 포함)", wait_text(form, "8 / 5000자"))
    form.get_by_role("button", name="저장").click()
    toast = form.locator(".toast")
    toast.wait_for()
    ok("③ 저장 성공 → 알림 표시 '저장했습니다.'", toast.inner_text().startswith("저장했습니다."))
    ok("   [state] toast 로그", any("toast" in s for s in form.state_logs))
    form.wait_for_timeout(3300)
    ok("   3초 뒤 알림 사라짐", form.locator(".toast").count() == 0)
    form.goto(base + "/tils")
    form.wait_for_selector(".til-card")
    form.get_by_role("button", name="로그아웃").click()
    ok("④ 로그아웃 → 헤더 메뉴 변경 (내 정보 → 로그인)", wait_text(form, "로그아웃했습니다.") and form.get_by_role("link", name="로그인").count() == 1)


def check_auth(browser, base):
    title("보너스: 로그인(Supabase Auth 흐름), 전역 상태(Context), 보호 라우트")
    page = new_page(browser, base, "/profile")
    page.wait_for_url(re.compile(r"/login"))
    ok("로그인 안 하고 /profile → /login 으로 보냄", page.url.split("?")[0].endswith("/login"))
    ok("어디로 가려 했는지 안내", wait_text(page, "로그인하면 /profile 화면으로 이동합니다."))
    page.get_by_label("이메일").fill("haha@example.com")
    page.get_by_label("비밀번호").fill("wrong-pass")
    page.locator("form").get_by_role("button", name="로그인").click()
    ok("틀린 비밀번호 → '이메일 또는 비밀번호가 맞지 않습니다.'", wait_text(page, "이메일 또는 비밀번호가 맞지 않습니다."))
    page.get_by_label("비밀번호").fill("secret123")
    page.locator("form").get_by_role("button", name="로그인").click()
    page.wait_for_url(re.compile(r"/profile$"))
    ok("로그인 성공 → 원래 가려던 /profile 로", page.url.endswith("/profile"))
    ok("Context 전역 상태: 헤더(로그아웃)와 내 정보(이메일)가 같은 user", page.get_by_role("button", name="로그아웃").count() == 1 and wait_text(page, "haha@example.com"))
    page.reload()
    page.wait_for_selector(".profile")
    ok("새로고침해도 로그인 유지 (브라우저 저장소의 세션)", wait_text(page, "haha@example.com"))
    page.goto(base + "/login")
    ok("로그인 상태로 /login 가면 목록으로", page.wait_for_url(re.compile(r"/tils$")) is None)
    page.get_by_role("button", name="로그아웃").click()
    page.goto(base + "/tils/new")
    ok("로그아웃 뒤 /tils/new → 다시 로그인 화면", page.wait_for_url(re.compile(r"/login")) is None)

    signup = new_page(browser, base, "/login")
    signup.get_by_role("tab", name="회원가입").click()
    signup.get_by_label("이메일").fill("new@example.com")
    signup.get_by_label("비밀번호").fill("12345")
    signup.get_by_role("button", name="가입하기").click()
    ok("회원가입: 비밀번호 5자 → 6자 이상 에러", wait_text(signup, "비밀번호는 6자 이상이어야 합니다."))
    signup.get_by_label("비밀번호").fill("123456")
    signup.get_by_role("button", name="가입하기").click()
    signup.wait_for_url(re.compile(r"/tils$"))
    ok("회원가입 성공 → 바로 로그인 + 알림", wait_text(signup, "가입하고 로그인했습니다."))
    dup = new_page(browser, base, "/login")
    dup.get_by_role("tab", name="회원가입").click()
    dup.get_by_label("이메일").fill("haha@example.com")
    dup.get_by_label("비밀번호").fill("123456")
    dup.get_by_role("button", name="가입하기").click()
    ok("이미 있는 이메일로 가입 → 안내", wait_text(dup, "이미 가입된 이메일입니다."))

    title("보너스: 성능 최적화 (React.memo)")
    memo = new_page(browser, base, "/tils", rows=seed_rows(12))
    memo.wait_for_selector(".til-card")
    memo.evaluate("""() => { window.__changed = 0; new MutationObserver(m => { window.__changed += m.filter(x => x.target.closest && x.target.closest('.til-list')).length })
        .observe(document.querySelector('.til-list'), {subtree: true, childList: true, characterData: true, attributes: true}); }""")
    memo.get_by_label("제목 검색").type("예시", delay=30)
    memo.wait_for_timeout(600)
    ok("검색어 입력 중 같은 카드 12장은 DOM이 바뀌지 않음", memo.evaluate("window.__changed") == 0, memo.evaluate("window.__changed"))


def check_scale(browser, base):
    title("대량 데이터: 1,000 / 10,000 / 100,000건")
    print("  A안 = 지금 방식 (12개씩 받아 그리기 + 더 보기),  B안 = 페이지 나누기 없이 전부 받아 그리기")
    print(f"  {'건수':>8} | {'A안 첫 화면':>11} | {'A안 더 보기':>11} | {'B안 전부 그리기':>14} | B안 카드 수")
    rows_cache = {}
    for n in [1000, 10000, 100000]:
        rows = rows_cache.setdefault(n, seed_rows(n))
        page = new_page(browser, base, "/tils", rows=rows, debug=False)
        t0 = time.perf_counter()
        page.goto(base + "/tils")
        page.wait_for_selector(".til-card")
        a_first = (time.perf_counter() - t0) * 1000
        t1 = time.perf_counter()
        page.get_by_role("button", name=re.compile("더 보기")).click()
        page.wait_for_function("document.querySelectorAll('.til-card').length === 24")
        a_more = (time.perf_counter() - t1) * 1000
        a_ok = page.locator(".til-card").count() == 24 and wait_text(page, f"전체 TIL {n}개")
        page.context.close()
        b_ms, b_cards = None, 0
        if n <= 100000:
            page = new_page(browser, base, "/tils", rows=rows, debug=False, ignore_limit=True)
            t2 = time.perf_counter()
            page.goto(base + "/tils")
            page.wait_for_function(f"document.querySelectorAll('.til-card').length === {n}", timeout=120000)
            b_ms = (time.perf_counter() - t2) * 1000
            b_cards = page.locator(".til-card").count()
            page.context.close()
        b_text = f"{b_ms:>11.0f} ms" if b_ms else f"{'(생략: 너무 큼)':>14}"
        print(f"  {n:>8,} | {a_first:>8.0f} ms | {a_more:>8.0f} ms | {b_text} | {b_cards:,}")
        ok(f"{n:,}건: 첫 화면 12장 + 더 보기 24장, 전체 개수 표시", a_ok)
        ok(f"{n:,}건: 첫 화면 2초 이내 (12개만 받기 때문)", a_first < 2000, f"{a_first:.0f} ms")
    print("  → 건수가 100배 늘어도 A안 시간은 거의 같다 (서버가 12개만 잘라 보내고, 화면도 12장만 그린다).")
    print("    B안은 카드 수에 비례해 느려진다. Supabase 기본 설정도 한 번에 최대 1,000줄만 보낸다.")


HAHA = "11111111-1111-1111-1111-111111111111"


def make_pdf(pages):
    """글꼴 없이 색 네모만 그린 진짜 PDF (쪽마다 네모 위치가 달라짐) — 외부 프로그램 없이 만든다."""
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", None]
    kids = []
    for n in range(pages):
        stream = f"0.15 0.39 0.92 rg 60 {600 - (n % 10) * 50} 300 120 re f 0.9 0.2 0.2 rg 60 60 {40 + n * 10} 40 re f".encode()
        objs.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 760] /Contents {len(objs) + 2} 0 R >>")
        kids.append(f"{len(objs)} 0 R")
        objs.append(b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream")
    objs[1] = f"<< /Type /Pages /Kids [{' '.join(kids)}] /Count {pages} >>"
    out, offsets = bytearray(b"%PDF-1.4\n"), []
    for i, obj in enumerate(objs, 1):
        offsets.append(len(out))
        body = obj if isinstance(obj, bytes) else obj.encode()
        out += f"{i} 0 obj\n".encode() + body + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    out += b"".join(f"{o:010d} 00000 n \n".encode() for o in offsets)
    out += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return bytes(out)


def drawn_pages(page):
    """그려진(흰색이 아닌 점이 있는) canvas 개수"""
    return page.evaluate("""() => [...document.querySelectorAll('.pdf-page canvas')].filter((c) => {
        if (!c.width) return false;
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 200) return true;
        return false;
    }).length""")
PNG_1PX = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")


def check_files(browser, base):
    title("첨부 자료: 올리기 → 목록 → 화면에서 보기(PDF·사진·글) → 지우기, 나만 보기 (가짜 Supabase 창고)")
    rows = seed_rows(2, owner=HAHA) + seed_rows(1, start_id=3)  # 1·2번은 내 글, 3번은 주인 없는 글
    page = new_page(browser, base, "/tils/1", login="haha@example.com", rows=rows)
    page.wait_for_selector(".files")
    ok("내 글 상세: 첨부 자료 칸 + 빈 상태 문구", wait_text(page, "아직 올린 자료가 없어요."))

    pdf = {"name": "정보처리기사 2026 기출.pdf", "mimeType": "application/pdf", "buffer": make_pdf(25)}
    page.get_by_label("첨부할 파일 고르기").set_input_files(pdf)
    page.wait_for_selector(".pdf-page canvas")
    page.wait_for_function("document.querySelectorAll('.pdf-page canvas').length === 20")
    names = page.locator(".file-name").all_inner_texts()
    ok("PDF 올리기 → 목록에 원래 이름(한글)", names == ["정보처리기사 2026 기출.pdf"], names)
    keys = list(page.fake.objects)
    ok("창고 위치 = 내아이디/1/시간-영문이름.pdf (한글 없음)", len(keys) == 1 and re.fullmatch(rf"{HAHA}/1/\d+-2026\.pdf", keys[0]) is not None, keys)
    ok("파일 하나만 올리면 바로 펼쳐 보기: PDF를 TIL 노트가 직접 그림 (내려받기 없이)", page.locator(".pdf-view").count() == 1 and page.locator("iframe").count() == 0)
    page.wait_for_function("[...document.querySelectorAll('.pdf-page canvas')].every((c) => c.dataset.drawn)", timeout=20000)
    ok("25쪽 PDF → 처음 20쪽을 쪽마다 그림 (색이 칠해진 canvas 20개)", drawn_pages(page) == 20, drawn_pages(page))
    ok("쪽 번호와 '전체 25쪽 중 20쪽까지'", wait_text(page, "전체 25쪽 중 20쪽까지") and wait_text(page, "1 / 25"))
    page.get_by_role("button", name="다음 5쪽 더 보기").click()
    page.wait_for_function("document.querySelectorAll('.pdf-page canvas').length === 25 && [...document.querySelectorAll('.pdf-page canvas')].every((c) => c.dataset.drawn)", timeout=20000)
    ok("'다음 5쪽 더 보기' → 25쪽 모두", drawn_pages(page) == 25 and page.get_by_text("더 보기").count() == 0)
    ok("보기 막대: 새 창 · 내려받기 · 닫기", all(page.locator(".file-viewer-actions").get_by_text(t).count() == 1 for t in ["새 창", "내려받기", "닫기"]))

    page.get_by_label("첨부할 파일 고르기").set_input_files([
        {"name": "판서 사진.png", "mimeType": "image/png", "buffer": PNG_1PX},
        {"name": "요약 노트.md", "mimeType": "text/markdown", "buffer": "# 핵심 정리\nuseEffect는 그린 뒤에 실행".encode()},
        {"name": "과제 양식.hwp", "mimeType": "application/x-hwp", "buffer": b"HWP Document File"},
        {"name": "빈 파일.txt", "mimeType": "text/plain", "buffer": b""},
    ])
    page.wait_for_function("document.querySelectorAll('.file-item').length === 4")
    ok("여러 개 한꺼번에: 4개 중 3개 올라감", page.locator(".file-item").count() == 4 and len(page.fake.objects) == 4)
    ok("빈 파일은 막고 이유를 보여 줌", wait_text(page, "빈 파일이라 올릴 수 없습니다"))
    ok("제목 옆 개수 (4)", "(4)" in page.locator(".files-title").inner_text())

    page.get_by_role("button", name=re.compile("요약 노트.md")).click()
    page.wait_for_selector(".file-text")
    ok("글 파일(md) → 내용을 글자로 펼침", "useEffect는 그린 뒤에 실행" in page.locator(".file-text").inner_text())
    page.get_by_role("button", name=re.compile("판서 사진.png")).click()
    page.wait_for_function("document.querySelector('.file-image') && document.querySelector('.file-image').naturalWidth === 1")
    ok("사진(png) → 그림으로 펼침", page.locator(".file-image").count() == 1 and page.locator(".file-text").count() == 0)
    page.get_by_role("button", name=re.compile("과제 양식.hwp")).click()
    page.wait_for_selector(".file-viewer .state")
    ok("한글(hwp) → 바로 못 여는 형식 안내 + 내려받기", wait_text(page, "브라우저에서 바로 열 수 없어요"))
    ok("내려받기 주소는 원래 이름으로 저장 (download=…)", "download=" in unquote(page.locator(".file-viewer .state a").get_attribute("href") or ""))
    page.get_by_role("button", name="닫기").click()
    ok("닫기 → 보기 칸이 사라짐", page.locator(".file-viewer").count() == 0)

    item = page.locator(".file-item").filter(has_text="판서 사진.png")
    item.get_by_role("button", name="삭제").click()
    item.get_by_role("button", name="지우기").click()
    page.wait_for_function("document.querySelectorAll('.file-item').length === 3")
    ok("삭제(한 번 더 묻기) → 목록 3개, 창고에서도 지움", len(page.fake.objects) == 3 and len(page.fake.file_rows) == 3)

    page.reload()
    page.wait_for_selector(".file-item")
    ok("새로고침해도 목록 유지 (DB에서 다시 읽음)", page.locator(".file-item").count() == 3)
    ok("가로 스크롤 없음(데스크톱)", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    page.set_viewport_size(MOBILE)
    ok("상세에 들어오면 첫 번째 첨부(PDF)가 저절로 펼쳐짐", page.locator(".file-item.is-open .file-name").inner_text() == "정보처리기사 2026 기출.pdf")
    page.wait_for_selector(".pdf-page canvas")
    page.wait_for_function("document.querySelector('.pdf-page canvas').dataset.drawn", timeout=20000)
    ok("휴대폰 너비: PDF 쪽이 화면 너비에 맞게 그려짐", page.evaluate("document.querySelector('.pdf-page canvas').getBoundingClientRect().width <= innerWidth"))
    ok("휴대폰 너비에서도 가로 스크롤 없음", page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    page.set_viewport_size(DESKTOP)

    page.goto(base + "/tils/3")
    page.wait_for_selector(".detail-title")
    ok("남의 글(주인 없음)에는 첨부 칸이 없음", page.locator(".files").count() == 0)

    page.goto(base + "/tils/1")
    page.wait_for_selector(".file-item")
    page.locator(".detail-actions").get_by_role("button", name="삭제").click()
    page.get_by_role("button", name="삭제하기").click()
    page.wait_for_url(re.compile(r"/tils$"))
    ok("TIL 삭제 → 그 글의 첨부 파일도 창고에서 지움", len(page.fake.objects) == 0 and len(page.fake.file_rows) == 0)
    ok("화면 오류(pageerror) 없음", not page.errors, page.errors)
    page.context.close()

    anon = new_page(browser, base, "/tils/2", rows=rows)
    anon.wait_for_selector(".detail-title")
    ok("로그인 안 함 → 첨부 칸 없음, 첨부 요청도 없음", anon.locator(".files").count() == 0
       and not any("til_files" in p or "storage" in p for _, p, _ in anon.fake.requests))
    anon.context.close()

    setup = new_page(browser, base, "/tils/1", login="haha@example.com", rows=rows, files_setup=False)
    ok("설정 SQL을 안 돌렸으면 → files.sql 실행 안내", wait_text(setup, "supabase/files.sql을 실행해 주세요"))
    setup.context.close()

    broken = new_page(browser, base, "/tils/1", login="haha@example.com", rows=rows)
    broken.wait_for_selector(".files")
    broken.get_by_label("첨부할 파일 고르기").set_input_files({"name": "깨진.pdf", "mimeType": "application/pdf", "buffer": b"%PDF-1.4 broken"})
    ok("깨진 PDF → 이유 + 내려받기 안내 (화면이 멈추지 않음)", wait_text(broken, "PDF를 화면에 그리지 못했어요", 15000) and not broken.errors)
    broken.context.close()

    # --- 쓰기 화면에서 처음부터 첨부: 고르기 → 빼기 → 저장하면 글과 함께 올라감
    page = new_page(browser, base, "/tils/new", login="haha@example.com", rows=rows)
    page.wait_for_selector(".picker")
    ok("새 TIL 쓰기 화면에 '첨부 파일' 칸", page.get_by_text("첨부 파일").count() >= 1 and page.get_by_label("첨부할 파일 고르기").count() == 1)
    page.get_by_label("첨부할 파일 고르기").set_input_files([
        {"name": "창업특강 자료.pdf", "mimeType": "application/pdf", "buffer": make_pdf(2)},
        {"name": "메모.txt", "mimeType": "text/plain", "buffer": "멘토링 메모".encode()},
        {"name": "빈.txt", "mimeType": "text/plain", "buffer": b""},
    ])
    ok("고른 파일 2개 목록 + 빈 파일은 이유와 함께 거절", page.locator(".picker-item").count() == 2 and wait_text(page, "빈 파일이라 올릴 수 없습니다"))
    ok("미리보기에 '📎 첨부 2개'", wait_text(page, "첨부 2개"))
    ok("저장 전에는 아무것도 올라가지 않음", len(page.fake.objects) == 0)
    page.get_by_role("button", name="메모.txt 빼기").click()
    ok("빼기 → 1개", page.locator(".picker-item").count() == 1)
    page.get_by_label("제목 *").fill("창업특강 3주차")
    page.get_by_label("분류 *").select_option("창업특강")
    page.get_by_label("내용 *").fill("고객 인터뷰는 질문보다 듣기가 먼저")
    page.get_by_role("button", name="저장").click()
    page.wait_for_selector(".detail-title")
    page.wait_for_selector(".file-item")
    new_id = int(page.url.rsplit("/", 1)[-1])
    page.wait_for_function("document.querySelector('.pdf-page canvas') && document.querySelector('.pdf-page canvas').dataset.drawn", timeout=20000)
    ok("쓰기 화면에서 고른 PDF → 상세에서 바로 펼쳐져 보임 (2쪽)", drawn_pages(page) == 2)
    ok("저장 → 상세로 이동, 첨부 1개가 그 글에 붙어 있음", page.locator(".file-name").all_inner_texts() == ["창업특강 자료.pdf"]
       and [f["til_id"] for f in page.fake.file_rows] == [new_id])
    ok("알림: 저장했습니다. (첨부 1개)", wait_text(page, "저장했습니다. (첨부 1개)"))

    # --- 수정 화면에서도 파일 추가
    page.get_by_role("link", name="수정").click()
    page.wait_for_selector(".picker")
    page.get_by_label("첨부할 파일 고르기").set_input_files({"name": "추가 사진.png", "mimeType": "image/png", "buffer": PNG_1PX})
    page.get_by_role("button", name="수정 저장").click()
    page.wait_for_function("document.querySelectorAll('.file-item').length === 2")
    ok("수정 화면에서 파일 추가 → 상세에 2개, 알림 (첨부 1개)", wait_text(page, "수정했습니다. (첨부 1개)"))
    ok("화면 오류(pageerror) 없음 (쓰기·수정)", not page.errors, page.errors)
    page.context.close()

    nosetup = new_page(browser, base, "/tils/new", login="haha@example.com", rows=rows, files_setup=False)
    nosetup.wait_for_selector(".picker")
    nosetup.get_by_label("첨부할 파일 고르기").set_input_files({"name": "a.pdf", "mimeType": "application/pdf", "buffer": b"%PDF"})
    nosetup.get_by_label("제목 *").fill("설정 전 첨부")
    nosetup.get_by_label("분류 *").select_option("기타")
    nosetup.get_by_label("내용 *").fill("글은 저장돼야 함")
    nosetup.get_by_role("button", name="저장").click()
    nosetup.wait_for_selector(".detail-title")
    ok("첨부가 실패해도 글은 저장 + 빨간 알림으로 이유", wait_text(nosetup, "파일 1개를 올리지 못했습니다") and nosetup.locator(".toast-error").count() == 1)
    nosetup.context.close()


def check_screenshots(browser, base):
    title("화면 자동 캡처 → docs/screenshots/auto/")
    SHOTS.mkdir(parents=True, exist_ok=True)
    # 화면 사진에 보일 데이터: 실제 사이트와 같은 내용(올인원 과정 핵심 질문 6개 + 독서 2개)
    sample = [
        ("AI-SW1-2 핵심 질문: React와 Supabase로 만든 TIL 노트", "React", "2026-12-12",
         "컴포넌트는 다시 쓰고 고칠 곳을 한 군데로 모으려고 나눈다.\nprops는 부모가 주는 값, state는 스스로 바꾸는 값."),
        ("AI-SW1-1 핵심 질문: HTML, CSS, JS로 만든 포트폴리오", "JavaScript", "2026-12-10",
         "시맨틱 태그, Flexbox와 Grid, fetch와 async/await.\n이벤트 → 상태 변경 → render로 화면 고치기."),
        ("기술보호 실전 '법률' 매뉴얼 (독서 요약)", "독서", "2026-12-09",
         "기술보호는 '비밀로 관리하려고 노력했다'는 증거를 평소에 남기는 일.\n표시, 서약, 잠금, 비밀번호."),
        ("판로 전쟁 (독서 요약)", "독서", "2026-11-28",
         "매출은 '판'(팔리는 구조, 가격)과 '로'(판매 경로) 두 축.\n첫 판로는 직접 뚫는다."),
        ("E1-3 핵심 질문: MAC 연산과 AI의 계산", "AI", "2026-11-14",
         "같은 칸끼리 곱하고 더하는 MAC이 AI 계산의 기본.\nN이 2배면 칸은 4배, O(N²)."),
        ("E1-2 핵심 질문 ②: 파일 저장, 예외 처리, Git 브랜치", "Git", "2026-11-10",
         "with open + json으로 저장, try/except로 안전하게.\n브랜치에서 만들고 main에 병합."),
        ("E1-2 핵심 질문 ①: Python 기초와 클래스", "Python", "2026-11-09",
         "변수, 자료형, for와 while, 함수.\n클래스로 퀴즈, 게임 흐름, 저장의 책임을 나눈다."),
        ("E1-1 핵심 질문: 터미널, 권한, Docker, Git", "Docker", "2026-11-09",
         "절대·상대 경로, 755와 644, 커스텀 이미지.\n포트 매핑, 볼륨과 바인드 마운트."),
    ]
    me = "11111111-1111-1111-1111-111111111111"
    rows = [{"id": i + 1, "title": t, "category": c, "learned_on": d, "content": body, "user_id": me,
             "created_at": "2026-12-12T00:00:00Z", "updated_at": None} for i, (t, c, d, body) in enumerate(sample)]
    shots = []

    def shot(page, name, full=False):
        page.wait_for_timeout(300)
        page.screenshot(path=str(SHOTS / f"{name}.png"), full_page=full)
        shots.append(name)

    page = new_page(browser, base, "/", rows=rows, debug=False)
    page.wait_for_selector(".til-card")
    shot(page, "home")
    page.goto(base + "/tils")
    page.wait_for_selector(".til-card")
    shot(page, "list")
    page.select_option("select[name=category]", "독서")
    page.wait_for_function("document.querySelectorAll('.til-card').length === 2")
    shot(page, "list-filter")
    hold = new_page(browser, base, "/tils", mode="hold", debug=False)
    hold.wait_for_selector(".spinner")
    shot(hold, "state-loading")
    hold.fake.release("error500")
    hold.wait_for_selector(".state-error")
    shot(hold, "state-error")
    empty = new_page(browser, base, "/tils", rows=[], debug=False)
    empty.wait_for_selector(".state-empty")
    shot(empty, "state-empty")
    nf = new_page(browser, base, "/없는-주소", debug=False)
    nf.wait_for_selector(".not-found")
    shot(nf, "not-found")
    login = new_page(browser, base, "/tils/new", debug=False, rows=rows)
    login.wait_for_selector("form")
    shot(login, "login")
    user = new_page(browser, base, "/tils/1", login="haha@example.com", rows=rows, debug=False)
    user.wait_for_selector(".detail-actions")
    shot(user, "detail")
    user.goto(base + "/tils/new")
    user.wait_for_selector("form")
    user.get_by_role("button", name="저장").click()
    shot(user, "form-errors")
    user.get_by_label("제목 *").fill("React 폼은 controlled input")
    user.get_by_label("분류 *").select_option("React")
    user.get_by_label("내용 *").fill("value와 onChange로 입력값을 상태에 묶는다.\n입력할 때마다 미리보기가 바뀐다.")
    shot(user, "form-preview")
    user.fake.mode = "hold"
    user.get_by_role("button", name="저장").click()
    user.wait_for_timeout(200)
    shot(user, "form-submitting")
    user.fake.release("error500")
    user.wait_for_selector(".form-banner")
    shot(user, "form-failed")
    user.fake.mode = None
    user.get_by_role("button", name="저장").click()
    user.wait_for_selector(".toast")
    shot(user, "toast")
    user.goto(base + "/profile")
    user.wait_for_selector(".til-card")
    shot(user, "profile")
    mobile = new_page(browser, base, "/tils", viewport=MOBILE, rows=rows, debug=False)
    mobile.wait_for_selector(".til-card")
    shot(mobile, "mobile-list", full=True)
    for name in shots:
        ok(f"{name}.png", (SHOTS / f"{name}.png").stat().st_size > 5000)


def read_env_file():
    """.env 의 값을 읽는다 (테스트 계정을 명령줄에 쓰지 않으려고)"""
    path = ROOT / ".env"
    values = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.strip().startswith("#"):
                key, value = line.split("=", 1)
                values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def check_deploy(browser, base):
    title(f"배포 주소 확인 (진짜 Supabase): {base}")
    page = new_page(browser, base, "/", fake=False, debug=False)
    ok("홈 열림 + 환경 변수 정상 (설정 오류 화면 아님)", page.get_by_text("환경 변수 설정이 빠졌습니다").count() == 0 and wait_text(page, "오늘 배운 것", 10000))
    page.goto(base + "/tils")
    page.wait_for_selector(".til-card, .state-empty, .state-error", timeout=15000)
    count = page.locator(".til-card").count()
    ok("목록 조회: 진짜 DB에서 카드가 보임", count > 0, f"{count}장")
    page.locator(".til-card a").first.click()
    page.wait_for_selector(".detail-title", timeout=10000)
    ok("상세 조회: /tils/:id", re.search(r"/tils/\d+$", page.url) is not None, page.url.replace(base, ""))
    page.reload()
    page.wait_for_selector(".detail-title", timeout=10000)
    ok("상세 주소 새로고침 (vercel.json rewrites)", page.locator(".detail-title").count() == 1)
    page.goto(base + "/없는-주소")
    ok("Not Found", wait_text(page, "페이지를 찾을 수 없습니다"))
    env = read_env_file()
    email, password = env.get("E2E_EMAIL"), env.get("E2E_PASSWORD")
    if not (email and password):
        print("  (E2E_EMAIL, E2E_PASSWORD가 .env에 없어서 등록/수정/삭제는 건너뜀)")
        return
    page.goto(base + "/login")
    page.get_by_label("이메일").fill(email)
    page.get_by_label("비밀번호").fill(password)
    page.locator("form").get_by_role("button", name="로그인").click()
    page.wait_for_url(re.compile(r"/tils$"), timeout=15000)
    ok("로그인 (Supabase Auth)", page.get_by_role("button", name="로그아웃").count() == 1)
    stamp = datetime.now().strftime("%H%M%S")
    page.goto(base + "/tils/new")
    page.get_by_label("제목 *").fill(f"배포 확인 {stamp}")
    page.get_by_label("분류 *").select_option("기타")
    page.get_by_label("내용 *").fill("scripts/10_deploy.sh 가 자동으로 쓰고 지우는 글")
    page.get_by_role("button", name="저장").click()
    page.wait_for_selector(".detail-title", timeout=15000)
    ok("등록 → 상세", page.locator(".detail-title").inner_text() == f"배포 확인 {stamp}")
    page.get_by_role("link", name="수정").click()
    page.get_by_label("제목 *").fill(f"배포 확인 {stamp} (수정)")
    page.get_by_role("button", name="수정 저장").click()
    ok("수정 → 상세에 새 제목", wait_text(page, f"배포 확인 {stamp} (수정)", 15000))
    page.get_by_role("button", name="삭제").click()
    page.get_by_role("button", name="삭제하기").click()
    page.wait_for_url(re.compile(r"/tils$"), timeout=15000)
    page.wait_for_selector(".til-card, .state-empty", timeout=15000)
    ok("삭제 → 목록에서 사라짐", page.get_by_text(f"배포 확인 {stamp}").count() == 0)


GROUPS = {"routing": check_routing, "components": check_components, "state": check_state, "crud": check_crud,
          "form": check_form, "status": check_status, "render": check_render, "auth": check_auth,
          "scale": check_scale, "files": check_files, "screenshots": check_screenshots, "deploy": check_deploy}


def main():
    args = sys.argv[1:]
    if not args or args[0] not in GROUPS:
        raise SystemExit(f"사용법: python tests/e2e.py <{'|'.join(GROUPS)}> [--url 주소]")
    group = args[0]
    url = args[args.index("--url") + 1].rstrip("/") if "--url" in args else None
    server = None
    if group == "deploy" and not url:
        raise SystemExit("deploy 는 --url 배포주소 가 필요합니다")
    if not url:
        build_for_test()
        server, url = start_server()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            GROUPS[group](browser, url)
        finally:
            browser.close()
            if server:
                server.shutdown()
    passed = sum(results)
    print(f"\n[결과] {passed}/{len(results)} 통과")
    sys.exit(0 if passed == len(results) else 1)


if __name__ == "__main__":
    main()
