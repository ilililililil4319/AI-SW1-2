-- schema.sql — Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run
-- 1) tils 표 만들기  2) API 접근 권한(GRANT)  3) 보안 규칙(RLS)  4) 예시 데이터 8개 (올인원 과정 AI-SW1-1, AI-SW1-2에서 배운 것)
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

-- 4. 예시 데이터 8개: 올인원 과정 AI-SW1-1, AI-SW1-2에서 배운 것 (주인 없음 → 누구나 읽기만). 표가 비어 있을 때만
insert into public.tils (title, content, category, learned_on)
select title, content, category, learned_on::date from (values
  ($$시맨틱 태그로 페이지 뼈대 만들기$$,
   $$AI-SW1-1 자기소개 페이지.
div만 쓰지 않고 header, nav, main, section, footer로 나누면 사람도 검색엔진도 구조를 바로 안다.
섹션마다 id를 주면 메뉴 링크(#about)로 스크롤 이동까지 된다.$$,
   '올인원교육', '2026-12-08'),
  ($$Flexbox와 Grid, 미디어쿼리로 반응형$$,
   $$한 줄 정렬은 Flexbox, 카드 바둑판은 Grid(repeat(auto-fill, minmax(…)))가 편하다.
@media (max-width: 768px)로 휴대폰에서는 메뉴를 햄버거 버튼으로 바꿨다.
색·간격은 :root 변수에 모아 두면 다크 모드도 변수만 바꾸면 된다.$$,
   'JavaScript', '2026-12-08'),
  ($$fetch로 GitHub API 불러오기와 에러 처리$$,
   $$fetch는 응답을 기다리는 비동기 함수라 async/await로 쓴다.
response.ok가 false면 직접 에러로 던져야 한다(404도 fetch는 성공으로 본다).
로딩 → 성공 / 실패 / 빈 목록 네 가지 화면을 모두 만들어야 사용자가 헤매지 않는다.
API는 시간당 60번 제한이 있어 교육장 와이파이에서 403이 나기도 했다.$$,
   'JavaScript', '2026-12-09'),
  ($$상태(state)가 바뀌면 화면을 다시 그린다$$,
   $$AI-SW1-1에서는 store.setState()로 상태를 바꾸고 subscribe로 render를 직접 불렀다.
이벤트 → 상태 변경 → 렌더링 흐름을 ?debug=1 Console 로그로 확인했다.
AI-SW1-2의 React는 이 일을 useState가 자동으로 해 준다는 것을 비교하며 이해했다.$$,
   '올인원교육', '2026-12-10'),
  ($$컴포넌트는 레고 블록, props와 state$$,
   $$AI-SW1-2 React 과제.
화면을 Button, Card, StatusView 같은 부품으로 나누고 페이지는 조립만 한다.
props는 부모가 주는 읽기 전용 값, state는 컴포넌트가 스스로 바꾸는 값.
같이 봐야 하는 값(필터)은 부모로 끌어올리고 자식에게 props로 내려 준다.$$,
   'React', '2026-12-08'),
  ($$useEffect 의존성 배열과 데이터 요청$$,
   $$useEffect는 화면을 그린 뒤 실행되고, [category, search]처럼 적은 값이 바뀔 때마다 다시 실행된다.
그래서 분류를 바꾸면 Supabase에 자동으로 다시 요청한다.
늦게 온 옛 응답이 새 결과를 덮어쓰지 않게 cleanup에서 ignore = true.$$,
   'React', '2026-12-09'),
  ($$Supabase는 GRANT 다음에 RLS$$,
   $$표와 RLS 규칙을 만들었는데도 "권한이 없습니다"가 나왔다.
2026년부터 새 Supabase 프로젝트는 새 표를 API에 자동으로 열어 주지 않아서 GRANT가 필요했다.
문(GRANT)을 열어야 그다음 경비원(RLS: 읽기는 누구나, 수정·삭제는 내 글만)이 일한다.$$,
   '올인원교육', '2026-12-12'),
  ($$Vercel 배포와 환경 변수$$,
   $$GitHub 저장소를 연결하면 push할 때마다 자동으로 빌드·배포된다.
.env는 Git에 올리지 않으므로 Vercel에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY를 따로 등록하고 Redeploy.
키 칸에 주소를 잘못 넣어 배포 주소에서만 오류가 났다 → 같은 코드면 다른 것은 환경 변수뿐.
VITE_ 값은 원래 공개용이라 Sensitive가 아니라 Config로 저장한다.$$,
   'React', '2026-12-12')
) as seed(title, content, category, learned_on)
where not exists (select 1 from public.tils);
