"""static_check.py — 파일을 열어 미션 규칙을 검사한다 (브라우저 없이, 빠름).

사용법: python3 tests/static_check.py <그룹>
그룹: structure, routing, components, state, crud, security
결과: 항목마다 ✅/❌, 마지막에 [결과] 통과/전체
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
results = []


def ok(desc, cond, detail=""):
    results.append(bool(cond))
    print(f"{'✅' if cond else '❌'} {desc}" + (f"  ({detail})" if detail != "" else ""))


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def files(folder, pattern="*.jsx"):
    return sorted((SRC / folder).rglob(pattern))


def structure():
    print("[1. 프로젝트 기본 구성]")
    pkg = json.loads(read("package.json"))
    react = pkg["dependencies"]["react"]
    ok("React 프로젝트 (package.json의 react)", int(react.split(".")[0]) >= 18, f"react {react}")
    ok("라우터, Supabase 라이브러리", "react-router-dom" in pkg["dependencies"] and "@supabase/supabase-js" in pkg["dependencies"])
    ok("버전 고정 (^ ~ latest 없음)", all(re.fullmatch(r"\d+\.\d+\.\d+", v) for d in ("dependencies", "devDependencies") for v in pkg[d].values()))
    for folder, role in [("pages", "라우트 단위 화면"), ("components", "재사용 컴포넌트"), ("hooks", "커스텀 훅"), ("lib", "유틸, Supabase 요청")]:
        found = [p.name for p in (SRC / folder).rglob("*.*")]
        ok(f"src/{folder}/ ({role}) {len(found)}개", len(found) > 0, ", ".join(found[:12]))
    layout = read("src/App.jsx")
    ok("공통 레이아웃(헤더/네비/푸터)이 모든 페이지를 감쌈", "<Route element={<Layout />}>" in layout and "Header" in read("src/components/layout/Layout.jsx"))
    ok("핵심 데이터 1종류 (tils 표 하나만 사용)", set(re.findall(r"from\('(\w+)'\)|TABLE = '(\w+)'", read("src/lib/tilApi.js"))[0]) - {""} == {"tils"})


def routing():
    print("[2. 라우팅]")
    app = read("src/App.jsx")
    paths = re.findall(r'<Route path="([^"]+)"', app)
    ok(f"라우트 {len(paths)}개 (5개 이상)", len([p for p in paths if p != "*"]) >= 5, ", ".join(paths))
    ok("목록 /tils, 상세 /tils/:id", "/tils" in paths and "/tils/:id" in paths)
    ok("Not Found (path=\"*\")", "*" in paths)
    ok("보호 라우트로 감싼 주소 3개", len(re.findall(r'<Route path="(/tils/new|/tils/:id/edit|/profile)"', app.split("<ProtectedRoute />")[1])) == 3)
    header = read("src/components/layout/Header.jsx")
    links = re.findall(r'to="([^"]+)"', header)
    ok("네비게이션 링크 (NavLink)", len(links) >= 4 and "NavLink" in header, ", ".join(links))
    ok("Vercel 새로고침 대비 vercel.json rewrites", json.loads(read("vercel.json"))["rewrites"][0]["destination"] == "/index.html")


def components():
    print("[3. 컴포넌트 설계]")
    reusable = files("components/ui") + files("components/til")
    rows = []
    for path in reusable:
        text = path.read_text(encoding="utf-8")
        m = re.search(r"function \w+\(\{([^}]*)\}", text)
        props = [p.strip().split("=")[0].strip() for p in (m.group(1).split(",") if m else []) if p.strip() and not p.strip().startswith("...")]
        rows.append((path.stem, props))
        print(f"   - {path.relative_to(SRC)}: props {', '.join(props) if props else '(없음)'}")
    with_props = [n for n, p in rows if p]
    ok(f"재사용 컴포넌트 {len(with_props)}개가 prop을 1개 이상 받음 (8개 이상)", len(with_props) >= 8)
    pages = files("pages")
    raw = [p.name for p in pages if re.search(r"<(input|select|textarea|button)\b", p.read_text(encoding="utf-8"))]
    ok("페이지에는 input/select/textarea/button을 직접 쓰지 않음 (UI는 components/)", not raw, raw or "없음")
    direct = [p.name for p in pages if "lib/supabase" in p.read_text(encoding="utf-8")]
    ok("페이지는 Supabase를 직접 부르지 않음 (lib/tilApi.js, context를 거침)", not direct, direct or "없음")
    uses = {p.name: "StatusView" in p.read_text(encoding="utf-8") for p in pages if p.name in ("HomePage.jsx", "TilListPage.jsx", "TilDetailPage.jsx", "TilEditPage.jsx", "ProfilePage.jsx")}
    ok("로딩/에러/빈 상태: 데이터를 불러오는 5개 화면 모두 StatusView 하나로", all(uses.values()), uses)
    own_spinner = [p.name for p in pages if "spinner" in p.read_text(encoding="utf-8")]
    ok("페이지가 스피너를 따로 만들지 않음", not own_spinner, own_spinner or "없음")


def state():
    print("[4. 상태 관리]")
    hooks = {p.stem: p.read_text(encoding="utf-8") for p in files("hooks", "*.js")}
    ok(f"커스텀 훅 {len(hooks)}개", len(hooks) >= 2, ", ".join(hooks))
    ok("데이터 조회 흐름을 훅으로: useTils(), useTil(id)", "export function useTils" in hooks["useTils"] and "export function useTil(" in hooks["useTil"])
    ok("useEffect 의존성 배열에 조건(분류, 검색, 정렬)", "[category, search, sort, userId, limit, reloadKey]" in hooks["useTils"])
    ok("늦게 온 옛 응답 무시 (ignore + cleanup)", "ignore = true" in hooks["useTils"] and "ignore = true" in hooks["useTil"])
    form = hooks["useForm"]
    ok("폼 입력 상태 controlled input (value + onChange)", "setValues" in form and "value: values[name]" in read("src/components/til/TilForm.jsx"))
    ok("로딩/에러 상태 이름 통일: 'loading' | 'success' | 'error'", all(s in hooks["useTils"] for s in ("'loading'", "'success'", "'error'")))
    contexts = [p.name for p in (SRC / "context").glob("*.jsx")]
    ok("전역 상태 Context 2개 (로그인, 알림)", len(contexts) == 2, ", ".join(contexts))


def crud():
    print("[5. CRUD 함수]")
    api = read("src/lib/tilApi.js")
    for name, verb in [("fetchTils", "select"), ("fetchTil", "select"), ("createTil", "insert"), ("updateTil", "update"), ("deleteTil", "delete")]:
        ok(f"{name} → supabase .{verb}()", f"export async function {name}" in api and f".{verb}(" in api)
    schema = read("supabase/schema.sql")
    ok("schema.sql: RLS 켜기 + 규칙 4개(읽기, 쓰기, 수정, 삭제)", "enable row level security" in schema and schema.count("create policy") == 4)
    ok("schema.sql: API 접근 GRANT (anon 읽기, authenticated 읽기·쓰기)", "grant select on table public.tils to anon" in schema and "to authenticated;" in schema)


def security():
    print("[보안: 환경 변수와 키]")
    ignore = read(".gitignore").splitlines()
    ok(".gitignore 에 .env", ".env" in ignore)
    tracked = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.split()
    ok("Git에 올라간 파일에 .env 없음 (.env.example만)", not [f for f in tracked if f.startswith(".env") and f != ".env.example"], [f for f in tracked if f.startswith(".env")])
    # 진짜 키 모양만 찾는다: JWT(eyJ….….), 새 키(sb_publishable_…, sb_secret_… 20자 이상).
    # README의 설명 글(`service_role`, `sb_publishable_…` 같은 이름)은 키가 아니므로 걸리지 않게
    pattern = re.compile(r"eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|sb_(publishable|secret)_[A-Za-z0-9_-]{20,}")
    leaks = [f for f in tracked if Path(ROOT / f).is_file() and f.endswith((".js", ".jsx", ".json", ".md", ".sql", ".html", ".sh", ".py", ".example")) and pattern.search((ROOT / f).read_text(encoding="utf-8", errors="ignore"))]
    ok("올라간 파일에 진짜 키 모양(eyJ….…., sb_publishable_…, sb_secret_…) 없음", not leaks, leaks or "없음")
    code = [f for f in tracked if f.startswith("src/") and "service_role" in (ROOT / f).read_text(encoding="utf-8", errors="ignore")]
    ok("앱 코드(src/)에 관리자 키(service_role) 사용 없음", not code, code or "없음")
    sb = read("src/lib/supabase.js")
    ok("키는 코드가 아니라 import.meta.env 에서", "import.meta.env.VITE_SUPABASE_URL" in sb and "import.meta.env.VITE_SUPABASE_ANON_KEY" in sb)
    ok("환경 변수가 빠지면 안내 화면 (ConfigErrorPage)", "missingEnv" in read("src/main.jsx"))


GROUPS = {"structure": structure, "routing": routing, "components": components, "state": state, "crud": crud, "security": security}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in GROUPS:
        raise SystemExit(f"사용법: python3 tests/static_check.py <{'|'.join(GROUPS)}>")
    GROUPS[sys.argv[1]]()
    print(f"\n[결과] {sum(results)}/{len(results)} 통과")
    sys.exit(0 if all(results) else 1)
