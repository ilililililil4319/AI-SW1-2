-- schema.sql — Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run
-- 1) tils 표 만들기  2) API 접근 권한(GRANT)  3) 보안 규칙(RLS)  4) 예시 데이터 6개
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

-- 4. 예시 데이터 (주인 없음 → 누구나 읽기만 가능). 표가 비어 있을 때만 넣는다
insert into public.tils (title, content, category, learned_on, user_id)
select * from (values
  ('컴포넌트는 레고 블록', '화면을 Button, Card 같은 작은 조각으로 나누면 여러 곳에서 다시 쓸 수 있다.' || chr(10) || '페이지는 조각을 조립만 한다.', 'React', date '2026-12-04', null::uuid),
  ('props와 state의 차이', 'props는 부모가 주는 값(읽기 전용), state는 컴포넌트가 스스로 바꾸는 값.' || chr(10) || 'state가 바뀌면 다시 그린다.', 'React', date '2026-12-05', null::uuid),
  ('useEffect 의존성 배열', '[] 이면 처음 한 번, [id] 이면 id가 바뀔 때마다 실행된다. 데이터 요청은 여기서.', 'React', date '2026-12-07', null::uuid),
  ('git switch -c', '새 브랜치를 만들고 바로 이동한다. checkout -b 와 같은 일.', 'Git', date '2026-11-17', null::uuid),
  ('배운 것은 그날 정리한다', '올인원교육, 창업특강, 책에서 배운 것을 하루가 지나기 전에 세 줄로 남긴다.' || chr(10) || '다시 볼 때 내 말로 적은 것이 가장 오래 남는다.', '독서', date '2026-12-06', null::uuid),
  ('.env 는 올리지 않는다', 'API 키는 .env 에 두고 .gitignore 에 .env 를 넣는다. 배포할 때는 Vercel 환경 변수에 따로 등록.', '기타', date '2026-12-08', null::uuid)
) as seed(title, content, category, learned_on, user_id)
where not exists (select 1 from public.tils);
