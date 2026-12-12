# 1. 프로젝트 기본 구성

- 실행 시각: 2026-12-12 19:48:51 KST
- 스크립트: `scripts/01_structure.sh`


## 폴더 구조 (src/)

```text
$ find src -type f | sort
src/App.jsx
src/components/layout/Footer.jsx
src/components/layout/Header.jsx
src/components/layout/Layout.jsx
src/components/layout/ProtectedRoute.jsx
src/components/til/CategoryBadge.jsx
src/components/til/FilterBar.jsx
src/components/til/TilCard.jsx
src/components/til/TilForm.jsx
src/components/til/TilList.jsx
src/components/ui/Button.jsx
src/components/ui/Card.jsx
src/components/ui/ConfirmButton.jsx
src/components/ui/EmptyState.jsx
src/components/ui/ErrorState.jsx
src/components/ui/Field.jsx
src/components/ui/Input.jsx
src/components/ui/Loading.jsx
src/components/ui/Select.jsx
src/components/ui/StatusView.jsx
src/components/ui/Tabs.jsx
src/components/ui/Textarea.jsx
src/components/ui/Toast.jsx
src/context/AuthContext.jsx
src/context/ToastContext.jsx
src/hooks/useDebounce.js
src/hooks/useDocumentTitle.js
src/hooks/useForm.js
src/hooks/useTil.js
src/hooks/useTils.js
src/lib/constants.js
src/lib/debug.js
src/lib/errors.js
src/lib/format.js
src/lib/supabase.js
src/lib/tilApi.js
src/lib/validate.js
src/main.jsx
src/pages/ConfigErrorPage.jsx
src/pages/HomePage.jsx
src/pages/LoginPage.jsx
src/pages/NotFoundPage.jsx
src/pages/ProfilePage.jsx
src/pages/TilDetailPage.jsx
src/pages/TilEditPage.jsx
src/pages/TilListPage.jsx
src/pages/TilNewPage.jsx
src/styles/global.css
```


## 역할별 파일 수

```text
$ for d in pages components hooks lib context styles; do printf '%-12s %s개\n' "$d" "$(find src/$d -type f | wc -l)"; done
pages        9개
components   22개
hooks        5개
lib          7개
context      2개
styles       1개
```


## 공통 레이아웃: 모든 주소가 Layout(헤더+네비+푸터) 안에

```text
$ grep -n -E 'Route element=\{<Layout|<Header|<Outlet|<Footer' src/App.jsx src/components/layout/Layout.jsx
src/App.jsx:17:      <Route element={<Layout />}>
src/components/layout/Layout.jsx:1:// Layout — 공통 틀: 헤더 + (주소에 맞는 페이지가 들어갈 자리 <Outlet />) + 푸터
src/components/layout/Layout.jsx:9:      <Header />
src/components/layout/Layout.jsx:11:        <Outlet />
src/components/layout/Layout.jsx:13:      <Footer />
```


## 규칙 검사

```text
$ python3 tests/static_check.py structure
[1. 프로젝트 기본 구성]
✅ React 프로젝트 (package.json의 react)  (react 19.3.1)
✅ 라우터, Supabase 라이브러리
✅ 버전 고정 (^ ~ latest 없음)
✅ src/pages/ (라우트 단위 화면) 9개  (HomePage.jsx, TilListPage.jsx, LoginPage.jsx, TilDetailPage.jsx, NotFoundPage.jsx, ProfilePage.jsx, TilEditPage.jsx, TilNewPage.jsx, ConfigErrorPage.jsx)
✅ src/components/ (재사용 컴포넌트) 22개  (TilList.jsx, FilterBar.jsx, CategoryBadge.jsx, TilCard.jsx, TilForm.jsx, Field.jsx, StatusView.jsx, Button.jsx, Input.jsx, Textarea.jsx, Toast.jsx, Select.jsx)
✅ src/hooks/ (커스텀 훅) 5개  (useDocumentTitle.js, useTils.js, useTil.js, useForm.js, useDebounce.js)
✅ src/lib/ (유틸, Supabase 요청) 7개  (constants.js, supabase.js, format.js, tilApi.js, errors.js, validate.js, debug.js)
✅ 공통 레이아웃(헤더/네비/푸터)이 모든 페이지를 감쌈
✅ 핵심 데이터 1종류 (tils 표 하나만 사용)

[결과] 9/9 통과
```


## 빌드 (React → 브라우저용 파일)

가짜 Supabase 주소로 빌드한다 (구조 확인용). 진짜 값으로 빌드하는 건 08_deploy.

```text
$ VITE_SUPABASE_URL=https://example.supabase.co VITE_SUPABASE_ANON_KEY=build-check npx vite build --outDir .e2e-dist/structure-check --emptyOutDir 2>&1 | grep -E 'modules|dist/|built'
✓ 129 modules transformed.
.e2e-dist/structure-check/index.html                     0.73 kB │ gzip:  0.43 kB
.e2e-dist/structure-check/assets/index-BIJ-gEuu.css      8.17 kB │ gzip:  2.46 kB
.e2e-dist/structure-check/assets/index-DrjYsWVZ.js      29.23 kB │ gzip:  9.98 kB
.e2e-dist/structure-check/assets/supabase-DJTg3Uij.js  222.61 kB │ gzip: 58.83 kB
.e2e-dist/structure-check/assets/react-Cj4Sg07o.js     267.85 kB │ gzip: 84.83 kB
✓ built in 2.57s
```

- ✅ index.html 이 만들어짐

## 결과

- 확인 통과: 10개, 실패: 0개
