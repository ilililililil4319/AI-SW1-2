# 5. CRUD (Supabase)

- 실행 시각: 2026-12-12 19:53:39 KST
- 스크립트: `scripts/05_crud.sh`


## CRUD 함수 (src/lib/tilApi.js)

```text
$ grep -n -E 'export async function|\.(select|insert|update|delete|eq|ilike|order|range)\(' src/lib/tilApi.js
15:export async function fetchTils({ category = '', search = '', sort = 'newest', userId = '', offset = 0, limit = PAGE_SIZE } = {}) {
18:    let query = supabase.from(TABLE).select(COLUMNS, { count: 'exact' });
19:    if (category) query = query.eq('category', category);
21:    if (keyword) query = query.ilike('title', `%${keyword}%`);
22:    if (userId) query = query.eq('user_id', userId);
24:      .order('learned_on', { ascending })
25:      .order('id', { ascending })
26:      .range(offset, offset + limit - 1);
37:export async function fetchTil(id) {
40:    const { data, error, status } = await supabase.from(TABLE).select(COLUMNS).eq('id', id).maybeSingle();
50:export async function createTil(values) {
52:    const { data, error, status } = await supabase.from(TABLE).insert(values).select(COLUMNS).single();
61:export async function updateTil(id, values) {
65:      .update({ ...values, updated_at: new Date().toISOString() })
66:      .eq('id', id)
67:      .select(COLUMNS);
77:export async function deleteTil(id) {
79:    const { data, error, status } = await supabase.from(TABLE).delete().eq('id', id).select('id');
```

```text
$ python3 tests/static_check.py crud
[5. CRUD 함수]
✅ fetchTils → supabase .select()
✅ fetchTil → supabase .select()
✅ createTil → supabase .insert()
✅ updateTil → supabase .update()
✅ deleteTil → supabase .delete()
✅ schema.sql: RLS 켜기 + 규칙 4개(읽기, 쓰기, 수정, 삭제)
✅ schema.sql: API 접근 GRANT (anon 읽기, authenticated 읽기·쓰기)

[결과] 7/7 통과
```


## 진짜 Supabase에 직접 요청 (조회, 보안 규칙, 로그인 후 등록/수정/삭제)

```text
$ python3 tests/supabase_check.py
Supabase 주소: https://<프로젝트>.supabase.co
키: sb_pub…(가림)  (anon/publishable 키 = 브라우저에 공개되는 키, 보안은 RLS 규칙이 맡는다)

[1] 목록 조회 (로그인 없이) GET /rest/v1/tils
    (일부만 달라고 했으므로 206 Partial Content도 정상)
HTTP 206, 전체 6개 중 앞 5개:
  - #6    2026-12-08  [기타] .env 는 올리지 않는다
  - #3    2026-12-07  [React] useEffect 의존성 배열
  - #5    2026-12-06  [독서] 배운 것은 그날 정리한다
  - #2    2026-12-05  [React] props와 state의 차이
  - #1    2026-12-04  [React] 컴포넌트는 레고 블록
✅ 원격 DB에서 목록을 받아 옴 (HTTP 200/206, 1개 이상)  (HTTP 206, 전체 6개)

[2] 상세 조회 GET /rest/v1/tils?id=eq.<번호>
✅ #6 한 개만 받아 옴  (.env 는 올리지 않는다)
✅ 없는 번호 → 빈 배열 (앱은 '찾는 TIL이 없습니다')

[3] 보안 규칙(RLS): 로그인 없이 쓰기
HTTP 401: {"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT INSERT ON public.tils TO anon;", "message": "permission denied for table tils"}
✅ 로그인 없이 등록 → 거부 (401, code 42501)
HTTP 401: {"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT DELETE ON public.tils TO anon;", "message": "permission denied for table tils"}
✅ 로그인 없이 삭제 → 막힘 (GRANT가 없어 401, 또는 RLS로 0줄)  (HTTP 401, 지운 줄 0)
✅ 삭제 시도 뒤에도 글은 그대로

[4] 로그인 POST /auth/v1/token (ha…@example.com)
✅ 로그인 성공 → access_token 받음 (값은 가림)  (HTTP 200)

[5] 등록 → 조회 → 수정 → 삭제 (로그인한 사람의 토큰으로)
✅ 등록(POST) → 201, user_id = 나 (DB가 auth.uid()로 채움)  (#7 원격 CRUD 확인 2026-12-12 19:53:41)
✅ 조회(GET) → 방금 쓴 글
✅ 수정(PATCH) → 제목 바뀜  (원격 CRUD 확인 2026-12-12 19:53:41 (수정))
✅ 남의 글(예시 데이터) 수정 → 0줄 (RLS: 내 글만)  (#1)
✅ 삭제(DELETE) → 1줄 지워짐
✅ 삭제 후 조회 → 없음

[결과] 13/13 통과
```


## 브라우저: 등록 → 목록 → 상세 → 수정 → 삭제 (가짜 Supabase로 반복 가능하게)

진짜 DB를 매번 바꾸지 않으려고 같은 규칙(RLS 포함)을 흉내 낸 가짜 Supabase를 쓴다. 진짜 배포 주소 흐름은 08_deploy.

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py crud

[CRUD: 로그인 → 등록 → 목록 → 상세 → 수정 → 삭제 (가짜 Supabase, RLS 규칙 포함)]
✅ 등록(Create): 저장 → 상세로 이동  (/tils/6)
✅ 등록: POST 요청 1번, DB에 6개
✅ 등록: 작성자 = 로그인한 사람 (user_id)
✅ 등록: 저장 성공 알림
✅ 상세(Read): 줄바꿈 유지, 분류, 날짜
✅ 목록(Read): 새 글이 맨 위
✅ 내 글이면 수정, 삭제 버튼이 보임
✅ 수정 화면: 기존 값이 폼에 채워짐
✅ 수정(Update): 저장 → 상세에 새 제목, 알림
✅ 수정: PATCH 요청, DB 값 바뀜
✅ 삭제: 한 번 더 묻기 '정말 삭제할까요?'
✅ 삭제(Delete): 목록으로 이동, 목록에서 사라짐
✅ 삭제: DELETE 요청, DB 5개, 알림
✅ 삭제 뒤 뒤로 가기 → 수정 화면이 아니고, 지운 글은 '찾는 TIL이 없습니다'  (/tils/6)

[CRUD 권한: 남의 글, 로그인 안 함]
✅ 남의 글: 수정/삭제 버튼 없음
✅ 남의 글 수정 주소로 직접 가도 막음
✅ 로그인 안 함: 상세는 보이고 버튼 대신 안내
✅ 로그인 없이 직접 POST → 401 (RLS 규칙)  (401)

[결과] 18/18 통과
```


## 결과

- 확인 통과: 38개, 실패: 0개
