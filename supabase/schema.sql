-- schema.sql — Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run
-- 1) tils 표 만들기  2) API 접근 권한(GRANT)  3) 보안 규칙(RLS)  4) 예시 데이터 6개 (올인원 과정 README 핵심 질문과 답)
-- 여러 번 실행해도 안전하다 (이미 있으면 건너뜀)

-- 1. 표(테이블): TIL 한 개 = 한 줄
create table if not exists public.tils (
  id          bigint generated always as identity primary key,   -- 글 번호 (자동 증가)
  title       text not null check (char_length(title) between 1 and 100),
  content     text not null check (char_length(content) between 1 and 5000),
  category    text not null default '기타',
  learned_on  date not null default current_date,                 -- 배운 날짜
  user_id     uuid references auth.users (id) on delete cascade default auth.uid(), -- 쓴 사람 (로그인한 사람으로 자동)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);

create index if not exists tils_learned_on_idx on public.tils (learned_on desc, id desc);
create index if not exists tils_user_id_idx on public.tils (user_id);

-- 2. GRANT: 앱(Data API)이 이 표에 닿을 수 있게 허락하기
-- 2026년부터 새 Supabase 프로젝트는 새 표를 API에 자동으로 열어 주지 않는다.
-- 이 줄이 없으면 RLS 규칙이 있어도 "permission denied for table tils"(42501)로 막힌다.
-- 로그인 안 한 사람(anon)은 읽기만, 로그인한 사람(authenticated)은 읽기·쓰기·수정·삭제 → 세부 규칙은 아래 RLS
grant select on table public.tils to anon;
grant select, insert, update, delete on table public.tils to authenticated;

-- 3. RLS(Row Level Security, 줄 단위 보안): 키가 공개되어도 규칙대로만 읽고 쓸 수 있다
alter table public.tils enable row level security;

drop policy if exists "누구나 읽기" on public.tils;
create policy "누구나 읽기" on public.tils
  for select using (true);

drop policy if exists "로그인한 사람이 내 이름으로 쓰기" on public.tils;
create policy "로그인한 사람이 내 이름으로 쓰기" on public.tils
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "내 글만 수정" on public.tils;
create policy "내 글만 수정" on public.tils
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "내 글만 삭제" on public.tils;
create policy "내 글만 삭제" on public.tils
  for delete to authenticated using (auth.uid() = user_id);

-- 4. 예시 데이터 6개: 올인원 과정 README "핵심 질문과 답" (주인 없음 → 누구나 읽기만). 표가 비어 있을 때만
insert into public.tils (title, content, category, learned_on)
select title, content, category, learned_on::date from (values
  ($$E1-1 핵심 질문: 터미널, 권한, Docker, Git$$,
   $$[E1-1] 내 컴퓨터에 개발용 '작업실' 꾸미기

Q. 절대 경로와 상대 경로는?
→ 절대 경로는 /부터 시작해 어디서 실행해도 같은 곳, 상대 경로는 지금 위치 기준(./, ../)이라 실행 위치에 따라 달라진다.

Q. 권한 r/w/x와 755, 644는?
→ r=4, w=2, x=1을 더해 소유자·그룹·기타 순서로 쓴다. 755 = rwxr-xr-x(실행 파일, 폴더), 644 = rw-r--r--(일반 파일).

Q. 커스텀 이미지는 어떻게 만드나?
→ Dockerfile에 FROM nginx:1.27-alpine으로 바탕을 정하고 COPY, ENV, LABEL, HEALTHCHECK로 내 내용을 더한 뒤 docker build -t my-web:1.0 .

Q. 포트 매핑은 왜 필요한가?
→ 컨테이너는 격리된 자기만의 네트워크라서, -p 8080:80(호스트:컨테이너)으로 문을 이어 줘야 브라우저에서 들어갈 수 있다.

Q. 볼륨과 바인드 마운트의 차이는?
→ 볼륨은 Docker가 관리해 컨테이너를 지워도 데이터가 남고, 바인드 마운트는 내가 고른 폴더를 연결해 수정이 바로 반영된다.

Q. Git과 GitHub의 차이는?
→ Git은 내 컴퓨터의 변경 이력 관리 도구, GitHub는 그 저장소를 인터넷에 올려 공유·협업하는 곳.

[이 과제를 왜 했을까]
개발은 코드보다 환경 세팅에서 먼저 막힌다. "내 컴퓨터에서만 된다"를 없애는 세 도구(터미널, Docker, Git)를 처음에 손에 익히는 과제.$$,
   'Docker', '2026-11-09'),
  ($$E1-2 핵심 질문 ①: Python 기초와 클래스$$,
   $$[E1-2] 터미널 퀴즈 게임

Q. 변수는 왜 쓰나?
→ 값에 이름표를 붙인 상자. 같은 값을 여러 곳에서 쓰고 바꿀 때 이름으로 부른다(correct += 1).

Q. int, str, bool, list, dict의 차이는?
→ 정수 / 글자 / 참·거짓 / 순서 있는 목록 / 이름표(key)로 찾는 묶음. 퀴즈 1개는 dict, 선택지는 list, 정답 번호는 int.

Q. for와 while의 선택 기준은?
→ for는 횟수가 정해진 반복(문제 목록 돌기), while은 조건이 맞을 때까지(올바른 입력이 올 때까지 다시 묻기).

Q. 함수의 매개변수와 반환값은?
→ read_number(prompt, minimum, maximum)처럼 필요한 값을 받아 검증된 숫자를 돌려준다.

Q. 클래스는 왜 쓰나? __init__과 self는?
→ 데이터(속성)와 기능(메서드)을 묶는 설계도. __init__은 객체가 만들어질 때 속성을 채우고, self는 '지금 그 객체 자신'.
퀴즈(Quiz), 게임 흐름(QuizGame), 저장(StateStorage)으로 책임을 나눠, 저장 방식을 바꿔도 StateStorage만 고치면 된다.$$,
   'Python', '2026-11-09'),
  ($$E1-2 핵심 질문 ②: 파일 저장, 예외 처리, Git 브랜치$$,
   $$[E1-2] 터미널 퀴즈 게임

Q. 파일을 열고 읽고 쓰는 과정은?
→ with open(경로, 모드, encoding="utf-8") as f: 로 열고 json.load / json.dump로 읽고 쓴다. with가 끝나면 자동으로 닫힌다.

Q. JSON은 왜 쓰나?
→ {"키": 값} 모양의 글자 파일. 사람이 읽을 수 있고 Python dict/list와 1:1로 바뀐다.

Q. try/except로 오류 처리는?
→ int("abc")의 ValueError, 깨진 파일의 JSONDecodeError, Ctrl+C의 KeyboardInterrupt를 잡아 안내 후 계속하거나 저장하고 안전하게 끝낸다. 깨진 파일은 .bak으로 백업.

Q. init, add, commit, push, pull, checkout, clone은?
→ 저장소 만들기 / 담기 / 이력 저장 / 원격에 올리기 / 받아 합치기 / 브랜치 이동 / 통째로 복제.

Q. 브랜치 생성과 병합은?
→ git checkout -b feature/play-quiz로 갈래를 만들어 작업하고, main으로 돌아와 git merge --no-ff로 합친다.

[이 과제를 왜 했을까]
작은 게임 안에 실제 서비스의 뼈대(입력 → 처리 → 저장 → 버전 관리)가 다 들어 있다. 혼자 해도 브랜치를 쓰는 건 main을 항상 돌아가는 상태로 두는 협업 습관 연습.$$,
   'Git', '2026-11-10'),
  ($$E1-3 핵심 질문: MAC 연산과 AI의 계산$$,
   $$[E1-3] Mini NPU 시뮬레이터

Q. MAC 연산은 무엇이고 왜 중요한가?
→ 같은 위치끼리 곱하고(Multiply) 계속 더하는(Accumulate) 계산. AI는 이걸 수억 번 반복하므로 MAC 속도가 AI 속도를 정한다. 그래서 전용 칩(NPU)이 생겼다.

Q. 패턴과 필터로 유사도를 구하는 원리는?
→ 겹쳐서 같은 칸끼리 곱하면 둘 다 1인 칸만 남는다. 다 더한 값 = 겹치는 칸 수, 클수록 비슷하다. 십자가×십자가 = 5, 십자가×X = 1.

Q. 라벨을 정규화하는 이유는?
→ 파일 안 라벨이 +, cross, x처럼 제각각이라 Cross, X 두 가지로 통일해야 같은 뜻을 같은 값으로 비교할 수 있다.

Q. epsilon 비교가 필요한 이유는?
→ 0.1을 반복해 더하면 0.8999999999999999처럼 아주 작은 오차가 생긴다. 차이가 1e-9보다 작으면 '같다'로 봐서 가짜 승패를 막는다.

Q. 크기별 시간과 O(N²)의 근거는?
→ N×N은 칸이 N²개, 칸마다 곱셈 1 + 덧셈 1. N이 2배면 칸은 4배. 측정에서도 N 2배마다 평균 약 3.7배.

Q. 실패 원인을 나눠 진단하는 법은?
→ ① 데이터(키, 라벨, 크기) ② 로직(답을 아는 예시로 검증) ③ 수치 비교(차이가 오차 수준인지). FAIL 3건은 수학적 동점이라 억지로 고치지 않고 정직하게 기록했다.$$,
   'AI', '2026-11-14'),
  ($$AI-SW1-1 핵심 질문: HTML, CSS, JS로 만든 포트폴리오$$,
   $$[AI-SW1-1] 나를 소개하는 웹페이지

Q. 시맨틱 태그를 왜 쓰나?
→ div는 '상자'라는 뜻뿐이지만 header, nav, main, section, article, footer는 역할을 알려 줘서 화면 낭독기, 검색엔진, 다른 개발자가 구조를 바로 안다.

Q. Flexbox와 Grid는 언제?
→ Flexbox는 한 줄 정렬(네비: 로고 왼쪽, 메뉴 오른쪽), Grid는 행과 열 배치(프로젝트 카드 바둑판).

Q. querySelector와 addEventListener의 흐름은?
→ 요소를 찾아 변수에 담고 → '눌리면 이 함수' 약속을 걸고 → 함수가 상태를 바꾸면 → render가 classList, textContent로 화면을 고친다.

Q. 화살표 함수, 구조분해, map/filter는?
→ repos.filter(({ fork }) => !fork)로 포크를 빼고 shown.map(toCard)로 카드 HTML을 만든다. 짧고 읽기 쉬운 데이터 변환.

Q. fetch와 async/await로 로딩/성공/실패는?
→ loading(스피너) → 성공이면 success(카드) → try/catch 실패면 error(이유 + 다시 시도), 비면 "표시할 프로젝트가 없습니다". 상태만 바꾸고 화면은 render 하나가 그린다.

Q. 이벤트 → 상태 → DOM은?
→ 다크 모드 버튼 click → store.setState({ theme: 'dark' }) → renderTheme이 html data-theme 변경 → CSS 변수로 전체 색 변경. React의 useState를 직접 만든 셈.

[업무·창업에 쓸 곳]
fetch로 데이터를 불러와 현황판 자동 표시, 폼으로 문의·신청 받기, GitHub Pages로 아이디어를 바로 공개(MVP).$$,
   'JavaScript', '2026-12-10'),
  ($$AI-SW1-2 핵심 질문: React와 Supabase로 만든 TIL 노트$$,
   $$[AI-SW1-2] 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트

Q. 컴포넌트는 왜 필요하고 어떤 기준으로 나눴나?
→ 같은 모양을 다시 쓰고 고칠 곳을 한 군데로 모으려고. ui(어디서나: Button, StatusView) / til(TIL 전용: TilCard, TilForm) / pages(주소 하나 = 화면 하나, 조립만).

Q. props와 state, 상태는 어디에?
→ props는 부모가 주는 읽기 전용 값, state는 스스로 바꾸는 값. 필터는 TilListPage(주소 ?category=)에 두고 FilterBar에는 props로 내려 주고 onChange로 알림을 받는다. 로그인 사용자는 Context.

Q. useEffect는 언제 실행되고 데이터 요청과 어떤 관계?
→ 화면을 그린 뒤, 의존성 배열 값이 바뀔 때마다. useTils는 [category, search, sort]라 분류를 바꾸면 자동으로 다시 요청. 늦게 온 옛 응답은 ignore로 버린다.

Q. 로딩/성공/실패/빈 상태는?
→ 훅이 status를 loading → success | error로 바꾸고, 다섯 화면이 StatusView 하나로 스피너 / "요청에 실패했습니다. 다시 시도하세요." / "표시할 데이터가 없습니다."를 같은 모양으로 보여 준다.

Q. 한 기능에서 라우팅 → 컴포넌트 → 상태 → 이벤트 → 렌더링은?
→ 등록: /tils/new → TilForm이 입력을 state로 → submit → 검사 후 버튼 잠금 → createTil로 Supabase 저장 → 알림 + 상세 화면으로 이동.

[직접 겪은 것]
새 Supabase 프로젝트는 표에 GRANT를 해야 열린다(그다음 RLS). Vercel 키 칸에 주소를 잘못 넣어 배포에서만 오류 → 같은 코드면 다른 것은 환경 변수뿐.$$,
   'React', '2026-12-12')
) as seed(title, content, category, learned_on)
where not exists (select 1 from public.tils);
