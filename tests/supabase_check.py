"""supabase_check.py — 진짜 Supabase에 직접 요청해서 원격 CRUD와 보안 규칙(RLS)을 확인한다.

사용법: python3 tests/supabase_check.py
  .env 의 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 를 읽는다 (화면·로그에는 가려서 보여 줌).
  E2E_EMAIL, E2E_PASSWORD 가 있으면 로그인해서 등록 → 조회 → 수정 → 삭제까지 한다 (테스트 글은 지움).
결과: 항목마다 ✅/❌, 마지막에 [결과] 통과/전체
"""

import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
results = []


def ok(desc, cond, detail=""):
    results.append(bool(cond))
    print(f"{'✅' if cond else '❌'} {desc}" + (f"  ({detail})" if detail != "" else ""))


def load_env():
    env = {}
    path = ROOT / ".env"
    if not path.exists():
        raise SystemExit("[중단] .env 파일이 없습니다. cp .env.example .env 후 Supabase 값을 채우세요. (docs/SETUP.md 4단계)")
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            env[key.strip()] = value.strip().strip('"').strip("'")
    for key in ("VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"):
        if not env.get(key) or "여기에" in env[key] or "프로젝트주소" in env[key]:
            raise SystemExit(f"[중단] .env 의 {key} 값이 비었거나 예시 그대로입니다.")
    return env


ENV = load_env()
URL = ENV["VITE_SUPABASE_URL"].rstrip("/")
KEY = ENV["VITE_SUPABASE_ANON_KEY"]


def hide(text):
    """로그에 남기기 전에 주소의 프로젝트 이름과 키를 가린다"""
    project = URL.split("//")[1].split(".")[0]
    return str(text).replace(KEY, KEY[:6] + "…(가림)").replace(project, "<프로젝트>")


def call(method, path, body=None, token=None, prefer=None):
    headers = {"apikey": KEY, "Authorization": f"Bearer {token or KEY}", "Content-Type": "application/json"}
    if prefer:
        headers["Prefer"] = prefer
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(URL + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read().decode()
            return response.status, (json.loads(raw) if raw else None), dict(response.headers)
    except urllib.error.HTTPError as error:
        raw = error.read().decode()
        return error.code, (json.loads(raw) if raw else None), dict(error.headers)


print(f"Supabase 주소: {hide(URL)}")
print(f"키: {hide(KEY)}  (anon/publishable 키 = 브라우저에 공개되는 키, 보안은 RLS 규칙이 맡는다)")

print("\n[1] 목록 조회 (로그인 없이) GET /rest/v1/tils")
print("    (일부만 달라고 했으므로 206 Partial Content도 정상)")
status, rows, headers = call("GET", "/rest/v1/tils?select=id,title,category,learned_on&order=learned_on.desc,id.desc&limit=5", prefer="count=exact")
total = headers.get("Content-Range", headers.get("content-range", "?/?")).split("/")[-1]
print(f"HTTP {status}, 전체 {total}개 중 앞 5개:")
for row in rows or []:
    print(f"  - #{row['id']:<4} {row['learned_on']}  [{row['category']}] {row['title']}")
ok("원격 DB에서 목록을 받아 옴 (HTTP 200/206, 1개 이상)", status in (200, 206) and isinstance(rows, list) and len(rows) > 0, f"HTTP {status}, 전체 {total}개")

print("\n[2] 상세 조회 GET /rest/v1/tils?id=eq.<번호>")
if rows:
    first = rows[0]["id"]
    status, detail, _ = call("GET", f"/rest/v1/tils?select=*&id=eq.{first}")
    ok(f"#{first} 한 개만 받아 옴", status == 200 and len(detail) == 1 and detail[0]["id"] == first, detail[0]["title"] if detail else "")
status, missing, _ = call("GET", "/rest/v1/tils?select=id&id=eq.999999999")
ok("없는 번호 → 빈 배열 (앱은 '찾는 TIL이 없습니다')", status == 200 and missing == [])

print("\n[3] 보안 규칙(RLS): 로그인 없이 쓰기")
status, body, _ = call("POST", "/rest/v1/tils", {"title": "몰래 쓰기", "content": "막혀야 함", "category": "기타"}, prefer="return=representation")
print(f"HTTP {status}: {hide(json.dumps(body, ensure_ascii=False))}")
ok("로그인 없이 등록 → 거부 (401, code 42501)", status in (401, 403) and (body or {}).get("code") == "42501")
status, body, _ = call("DELETE", f"/rest/v1/tils?id=eq.{rows[0]['id'] if rows else 0}", prefer="return=representation")
deleted = body if isinstance(body, list) else []
blocked = status in (401, 403) or (status == 200 and deleted == [])
print(f"HTTP {status}: {hide(json.dumps(body, ensure_ascii=False))}")
ok("로그인 없이 삭제 → 막힘 (GRANT가 없어 401, 또는 RLS로 0줄)", blocked, f"HTTP {status}, 지운 줄 {len(deleted)}")
status, still, _ = call("GET", f"/rest/v1/tils?select=id&id=eq.{rows[0]['id'] if rows else 0}")
ok("삭제 시도 뒤에도 글은 그대로", status == 200 and len(still or []) == 1)

email, password = ENV.get("E2E_EMAIL"), ENV.get("E2E_PASSWORD")
if not (email and password):
    print("\n[중단] .env 에 E2E_EMAIL, E2E_PASSWORD 가 없습니다 (앞에 # 이 있으면 지우세요).")
    print("       앱에서 회원가입한 테스트 계정을 적어야 로그인 후 등록/수정/삭제를 확인합니다.")
    results.append(False)
else:
    print(f"\n[4] 로그인 POST /auth/v1/token ({email.split('@')[0][:2]}…@{email.split('@')[-1]})")
    status, session, _ = call("POST", "/auth/v1/token?grant_type=password", {"email": email, "password": password})
    token = (session or {}).get("access_token")
    ok("로그인 성공 → access_token 받음 (값은 가림)", status == 200 and token, f"HTTP {status}")
    if token:
        me = session["user"]["id"]
        stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print("\n[5] 등록 → 조회 → 수정 → 삭제 (로그인한 사람의 토큰으로)")
        status, created, _ = call("POST", "/rest/v1/tils", {"title": f"원격 CRUD 확인 {stamp}", "content": "supabase_check.py가 쓰고 지우는 글", "category": "기타"}, token, "return=representation")
        new = created[0] if status == 201 and created else {}
        ok("등록(POST) → 201, user_id = 나 (DB가 auth.uid()로 채움)", status == 201 and new.get("user_id") == me, f"#{new.get('id')} {new.get('title')}")
        status, got, _ = call("GET", f"/rest/v1/tils?select=id,title&id=eq.{new.get('id')}")
        ok("조회(GET) → 방금 쓴 글", status == 200 and got and got[0]["title"] == new.get("title"))
        status, updated, _ = call("PATCH", f"/rest/v1/tils?id=eq.{new.get('id')}", {"title": f"원격 CRUD 확인 {stamp} (수정)", "updated_at": datetime.now(timezone.utc).isoformat()}, token, "return=representation")
        ok("수정(PATCH) → 제목 바뀜", status == 200 and updated and updated[0]["title"].endswith("(수정)"), updated[0]["title"] if updated else status)
        seed = next((r for r in call("GET", "/rest/v1/tils?select=id,user_id&user_id=is.null&limit=1")[1] or []), None)
        if seed:
            status, other, _ = call("PATCH", f"/rest/v1/tils?id=eq.{seed['id']}", {"title": "남의 글 바꾸기"}, token, "return=representation")
            ok("남의 글(예시 데이터) 수정 → 0줄 (RLS: 내 글만)", status == 200 and other == [], f"#{seed['id']}")
        status, deleted, _ = call("DELETE", f"/rest/v1/tils?id=eq.{new.get('id')}", token=token, prefer="return=representation")
        ok("삭제(DELETE) → 1줄 지워짐", status == 200 and len(deleted or []) == 1)
        status, gone, _ = call("GET", f"/rest/v1/tils?select=id&id=eq.{new.get('id')}")
        ok("삭제 후 조회 → 없음", status == 200 and gone == [])

print(f"\n[결과] {sum(results)}/{len(results)} 통과")
sys.exit(0 if all(results) else 1)
