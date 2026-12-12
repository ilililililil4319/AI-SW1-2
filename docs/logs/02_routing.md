# 2. 라우팅 (React Router)

- 실행 시각: 2026-12-12 19:48:55 KST
- 스크립트: `scripts/02_routing.sh`


## 주소와 페이지 짝 (src/App.jsx)

```text
$ grep -n -E '<Route' src/App.jsx
16:    <Routes>
17:      <Route element={<Layout />}>
18:        <Route path="/" element={<HomePage />} />
19:        <Route path="/login" element={<LoginPage />} />
20:        <Route path="/tils" element={<TilListPage />} />
21:        <Route path="/tils/:id" element={<TilDetailPage />} />
23:        <Route element={<ProtectedRoute />}>
24:          <Route path="/tils/new" element={<TilNewPage />} />
25:          <Route path="/tils/:id/edit" element={<TilEditPage />} />
26:          <Route path="/profile" element={<ProfilePage />} />
28:        <Route path="*" element={<NotFoundPage />} />
```


## 규칙 검사

```text
$ python3 tests/static_check.py routing
[2. 라우팅]
✅ 라우트 8개 (5개 이상)  (/, /login, /tils, /tils/:id, /tils/new, /tils/:id/edit, /profile, *)
✅ 목록 /tils, 상세 /tils/:id
✅ Not Found (path="*")
✅ 보호 라우트로 감싼 주소 3개
✅ 네비게이션 링크 (NavLink)  (/, /tils, /tils/new, /profile, /login)
✅ Vercel 새로고침 대비 vercel.json rewrites

[결과] 6/6 통과
```


## 브라우저로 주소마다 열어 보기

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py routing

[라우팅: 주소 7개 + Not Found, 네비게이션 링크]
✅ / 홈: 제목과 최근 TIL 3개
✅ 헤더 링크: 홈, TIL 목록, 새 TIL, 로그인  ({'📘 Haha의 TIL': '/', 'TIL 목록': '/tils', '새 TIL': '/tils/new', '로그인': '/login'})
✅ 네비 클릭 → /tils (새로고침 없이 이동)
✅ 지금 메뉴에 active 표시
✅ 카드 클릭 → /tils/:id 상세  (/tils/5)
✅ 상세 주소에서 새로고침해도 열림 (SPA 주소 되돌리기)
✅ 뒤로 가기 → 목록
✅ /login → 로그인 폼  (/login)
✅ /tils/new → 로그인 화면  (/login)
✅ /profile → 로그인 화면  (/login)
✅ /없는-주소 → Not Found 페이지
✅ /tils/1/abc/def → Not Found 페이지
✅ /tils/999 (없는 글) → Not Found + 이유
✅ /tils/abc (숫자 아님) → Not Found, 서버 요청 안 함
✅ Not Found의 '홈으로' 링크
✅ 로그인하면 /tils/new, /tils/:id/edit, /profile 들어감
✅ 브라우저 오류 0개  ([])

[결과] 17/17 통과
```


## 결과

- 확인 통과: 23개, 실패: 0개
