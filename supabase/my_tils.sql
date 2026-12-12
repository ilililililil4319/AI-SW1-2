-- my_tils.sql — 이미 만든 프로젝트에서 "예시 데이터"를 내가 배운 것으로 바꿀 때 (SQL Editor에서 Run)
-- 처음 만드는 프로젝트라면 schema.sql 하나면 된다 (같은 8개가 들어 있다).
-- 예시 TIL 6개(주인 없음)를 지우고, 내가 올인원 과정 AI-SW1-1, AI-SW1-2에서 배운 것 8개로 바꾼다.
-- 내가 쓴 글(독서 요약 등)은 지우지 않는다. 새 글의 주인 = 처음 가입한 계정(테스트 계정) → 앱에서 수정·삭제 가능
delete from public.tils where user_id is null;

insert into public.tils (title, content, category, learned_on, user_id)
select title, content, category, learned_on::date, (select id from auth.users order by created_at limit 1)
from (values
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
) as t(title, content, category, learned_on);

-- 확인: 지금 표에 있는 글
select id, learned_on, category, title, user_id is not null as has_owner from public.tils order by learned_on desc, id desc;
