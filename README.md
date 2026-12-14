# AI-SW1-2 · Haha의 TIL 노트

### 버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기

> TIL = Today I Learned, "오늘 배운 것". 하루 동안 새로 알게 된 것을 짧게 적어 두는 학습 기록 습관이에요.
>
> SPA = Single Page Application, "한 장짜리 웹 앱". 링크를 눌러도 페이지를 통째로 다시 받지 않고, 바뀌는 부분만 바꿔 그려서 화면이 깜빡이지 않아요.

React로 만든 SPA "Haha의 TIL 노트"입니다. 오늘 배운 것(TIL, Today I Learned)을 Supabase에 등록·조회·수정·삭제하고, Vercel로 배포했습니다.

- 🔗 배포 사이트: https://ai-sw-1-2.vercel.app
- ✅ 배포 동작 확인: 배포 주소에서 조회, 등록, 수정, 삭제 9/9 통과 → [docs/logs/08_deploy.md](docs/logs/08_deploy.md), 화면은 [12-8장](#12-8-배포-vercel)
- 🗄 백엔드 선택 이유와 연동하며 겪은 어려움 (Supabase vs Firebase): [1-1장](#1-1-백엔드-선택-supabase-vs-firebase-연동하며-겪은-어려움)
- 🏅 AI 사전평가(네이토): 100% (16/16), 보완 과정은 [18-1장](#18-1-ai-사전평가네이토-결과)
- 📦 GitHub 저장소: https://github.com/ilililililil4319/AI-SW1-2
- 📄 미션: 코디세이 AI/SW 기초 · 웹 기초와 프론트엔드 "버튼 누르면 화면이 스르륵 바뀌는 요즘 웹사이트 만들기"
- 🤖 실행 로그: [docs/logs/](docs/logs/)
- 📸 스크린샷: [docs/screenshots/](docs/screenshots/)
- 🛠 환경 세팅: [docs/SETUP.md](docs/SETUP.md)

![TIL 목록 화면](docs/screenshots/auto/list.png)

## 목차

1. [프로젝트 소개](#1-프로젝트-소개)
2. [핵심 질문](#2-핵심-질문)
3. [프로젝트 개요 및 산출물 구성](#3-프로젝트-개요-및-산출물-구성)
4. [폴더 구조 (파일 구조)](#4-폴더-구조-파일-구조)
5. [용어 설명 (초보자를 위한 참고)](#5-용어-설명-초보자를-위한-참고)
6. [기술 스택 및 실행 환경](#6-기술-스택-및-실행-환경)
7. [사용 자료·이미지 및 출처](#7-사용-자료이미지-및-출처)
8. [검증 방법 및 핵심 개념 요약](#8-검증-방법-및-핵심-개념-요약)
9. [전체 작업 순서 (STEP)](#9-전체-작업-순서-step)
10. [작업 흐름도](#10-작업-흐름도)
11. [구조도](#11-구조도)
12. [핵심 실습 결과](#12-핵심-실습-결과)
13. [보너스 과제](#13-보너스-과제)
14. [로컬 실행 방법](#14-로컬-실행-방법)
15. [환경 변수 및 설정](#15-환경-변수-및-설정)
16. [실습 중 발생한 오류와 해결](#16-실습-중-발생한-오류와-해결)
17. [AI(Claude) 사용 로그 요약](#17-aiclaude-사용-로그-요약)
18. [기능요구사항 대비 결과](#18-기능요구사항-대비-결과)
19. [결론 및 한계점](#19-결론-및-한계점)
20. [보안 유의사항](#20-보안-유의사항)
21. [출처 및 라이선스 유의사항](#21-출처-및-라이선스-유의사항)
22. [기타](#22-기타)

---

## 1. 프로젝트 소개

미션 목표: React로 SPA 하나를 끝까지 만들고, "사용자 이벤트 → 상태 변화 → 렌더링 변화"가 어떻게 이어지는지 결과물로 확인한다. 데이터는 Supabase(원격 DB)에 저장하고, 로딩/에러/빈 상태를 모든 화면에서 같은 방식으로 보여 준다.

| 구분 | 내용 |
| --- | --- |
| 핵심 도구 | React 19, React Router 7, Vite 7,<br>Supabase(DB, 로그인), Vercel(배포) |
| 언어, 스타일 | JavaScript(JSX), 순수 CSS 한 파일<br>(미션: TypeScript, UI 라이브러리는 선택) |
| 핵심 가치 | 페이지는 조립만, 화면 부품은 components/,<br>데이터 흐름은 hooks/ 로 나눠<br>"어디서 무엇이 바뀌는지" 한눈에 |

#### 서비스 주제: TIL(오늘 배운 것) 기록

| 항목 | 내용 |
| --- | --- |
| 핵심 데이터 | TIL 한 개 = 제목, 내용, 분류, 배운 날짜<br>(Supabase `tils` 표 하나) |
| 고른 이유 | 요즘 올인원교육, 창업특강, 독서 등<br>배울 기회가 많아 배운 것을 정리해 둘 곳이<br>필요했다. 데이터 1종류라 CRUD에 집중하기 좋다 |
| 누가 쓰나 | 읽기는 누구나, 쓰기·수정·삭제는<br>로그인한 사람이 내 글만 |

#### 기능 목록

| 주소 (라우트) | 화면 | 하는 일 |
| --- | --- | --- |
| `/` | 홈 | 소개, 최근 TIL 3개, 전체 개수 |
| `/login` | 로그인 | 로그인 / 회원가입 탭 |
| `/tils` | 목록 | 검색, 분류, 정렬, 더 보기(12개씩) |
| `/tils/:id` | 상세 | 내용 보기, 내 글이면 수정·삭제 |
| `/tils/new` 🔒 | 등록 | 폼 + 실시간 미리보기 |
| `/tils/:id/edit` 🔒 | 수정 | 기존 값이 채워진 폼 |
| `/profile` 🔒 | 내 정보 | 이메일, 분류별 개수, 내 TIL |
| `*` | Not Found | 없는 주소, 없는 글 |

🔒 = 로그인해야 들어갈 수 있는 화면 (보너스: 보호 라우트)

### 1-1. 백엔드 선택: Supabase vs Firebase, 연동하며 겪은 어려움

미션은 Supabase 또는 Firebase 중 하나를 고르게 했습니다. 고른 기준과, 실제로 연동하면서 막힌 사례입니다.

선택 기준

| 기준 | Supabase (선택) | Firebase |
| --- | --- | --- |
| 데이터 모양 | 표(PostgreSQL): 줄 = TIL 하나 | 문서(JSON) 묶음 |
| 이 과제에 맞나 | 데이터 1종류, 목록·필터·정렬·<br>개수 세기를 SQL로 바로 | 조건이 늘면 색인을<br>따로 만들어야 함 |
| 권한 | RLS 규칙을 SQL로:<br>"읽기는 누구나, 수정은 내 글만" | 보안 규칙을 별도 문법으로 |
| 설명하기 | Table Editor가 엑셀처럼 보여<br>시연에서 바로 보여 주기 쉬움 | 문서 트리라 한눈에 보기 어려움 |
| 계정 | 새로 가입 (GitHub 로그인) | 무료 계정이 이미 있었음 |

결론: Firebase 계정이 있었지만, 표로 보이고 SQL과 RLS로 목록 조회와 "내 글만" 권한을 한 파일([supabase/schema.sql](supabase/schema.sql))에 적을 수 있는 Supabase를 골랐다.

연동하며 겪은 어려움 (자세한 4단계는 16장)

| 사례 | 증상 | 원인 → 해결 |
| --- | --- | --- |
| 표 접근<br>권한 (16-5) | 표와 RLS를 만들었는데<br>홈이 "권한이 없습니다" | 2026년부터 새 프로젝트는<br>표를 API에 자동으로<br>열지 않음(42501)<br>→ `schema.sql`에 GRANT |
| 배포 환경<br>변수 (16-6) | 내 PC는 되는데 배포 주소만<br>"알 수 없는 오류" | Vercel 키 칸에 주소를 넣음<br>→ 다시 넣고 Redeploy,<br>오류 문구에 상태 번호 반영 |
| 남의 글 수정 | 수정 요청이 오류 없이<br>0줄만 바뀜 | RLS가 조용히 막음<br>→ 0줄이면 "권한이 없습니다"로 알림<br>(`tilApi.js`) |
| 인터넷 끊김<br>(16-2) | 에러 화면이 7초 뒤에 나옴 | supabase-js가 조회를 3번 재시도<br>→ 기능으로 유지, 기록 |
| 키 이름 | 대시보드는 `PUBLISHABLE_KEY`,<br>코드는 `ANON_KEY` | 값은 같은 공개 키<br>→ `.env` 이름은 그대로, 값만 복사 |
| 가입 확인<br>메일 | 평가자가 가입 후<br>바로 못 씀 | Authentication에서<br>Confirm email 끄기 |
| 원격 확인<br>기준 | 목록 조회가 200이 아니라 206 | 일부만 달라고 하면<br>206이 정상<br>→ 검사 기준 수정 |


## 2. 핵심 질문

### 2-1. 스스로 질문하고 설명하기

미션의 "스스로 설명할 수 있어야 한다" 5개와 한 줄 답입니다.

#### Q1. React에서 컴포넌트가 왜 필요하고, 어떤 기준으로 쪼갰나?
→ 같은 모양을 여러 곳에서 다시 쓰고, 고칠 곳을 한 군데로 모으려고. 기준은 세 층: ① `components/ui/` = 어느 서비스에나 쓰는 부품(Button, Input, StatusView), ② `components/til/` = TIL에만 쓰는 부품(TilCard, TilForm), ③ `pages/` = 주소 하나당 화면 하나, 부품을 조립만 한다.

#### Q2. props와 state의 차이, 상태를 어디에 두었나?
→ props는 부모가 주는 읽기 전용 값, state는 컴포넌트가 스스로 바꾸는 값. 여러 컴포넌트가 같이 봐야 하는 값은 위로 끌어올렸다: 필터 값은 `TilListPage`(주소 `?category=`)에 두고 `FilterBar`에는 props로 내려 준다(하향), `FilterBar`는 `onChange`로 알리기만 한다(상향). 로그인 사용자처럼 앱 전체가 보는 값은 Context(`AuthContext`).

#### Q3. useEffect가 언제 실행되고, 의존성과 데이터 요청은 어떤 관계인가?
→ 화면을 그린 뒤에 실행되고, 의존성 배열 안 값이 바뀔 때마다 다시 실행된다. `useTils`는 `[category, search, sort, …]`가 의존성이라 분류를 바꾸면 자동으로 다시 요청한다. 정리 함수(`return () => { ignore = true }`)로 늦게 도착한 옛 응답이 새 결과를 덮어쓰지 않게 했다. 정리 함수는 의존성이 바뀌어 effect가 다시 실행되기 직전과 화면을 떠날 때 실행된다.

| 훅 | 입력 | 돌려주는 것 | 책임 |
| --- | --- | --- | --- |
| `useTils` | 분류, 검색어,<br>정렬, 작성자,<br>개수 | status, items,<br>total, reload,<br>loadMore | 목록 조회,<br>조건이 바뀌면<br>다시 요청, 더 보기 |
| `useTil` | 주소의 `id` | status, til, reload | 상세 한 개 조회,<br>없는 글이면 notfound |
| `useForm` | 처음 값,<br>검사 함수,<br>저장 함수 | values, errors,<br>submitting,<br>submitError | 입력 상태, 검사,<br>제출 중 잠금,<br>실패 문구 |
| `useDebounce` | 값, 기다릴 시간 | 멈춘 뒤의 값 | 검색어를 다 친 뒤<br>한 번만 요청 |

#### Q4. 비동기 흐름에서 로딩/성공/실패/빈 상태를 UI로 어떻게 표현했나?
→ 훅이 `status`를 `'loading' → 'success' | 'error'`로 바꾸고, 페이지는 `<StatusView>` 하나에 넘긴다. StatusView가 스피너 / "요청에 실패했습니다. 다시 시도하세요." + 이유 + 다시 시도 / "표시할 데이터가 없습니다." / 진짜 내용 중 하나를 그린다. 홈, 목록, 상세, 수정, 내 정보 5개 화면이 같은 컴포넌트를 쓴다.

#### Q5. "하나의 기능"에서 라우팅 → 컴포넌트 → 상태 → 이벤트 → 렌더링은 어떻게 이어지나?
→ "TIL 등록" 예: 주소 `/tils/new` → `TilNewPage` → `TilForm`이 입력값을 state로 관리 → `submit` 이벤트 → `useForm`이 검사 후 `submitting: true`(버튼 잠금) → `createTil()`로 Supabase 저장 → 성공하면 `showToast()`(알림 상태) + `navigate('/tils/새번호')` → 상세 화면이 그려진다.

### 2-2. 동료평가 시 참고사항

기능 하나하나보다 "이 과제를 왜 하는가"를 묻는 질문과 짧은 답입니다. 답은 결론 → 이유 → 증거 순서입니다.

#### Q6. 이 과제를 왜 냈을까?
- 결론: AI-SW1-1에서 손으로 만든 "이벤트 → 상태 → 화면" 흐름을, 실무 도구인 React로 다시 만들고 진짜 서버(원격 DB)와 배포까지 한 바퀴 돌려 보게 하려고.
- 이유: 화면만 있는 웹은 새로고침하면 데이터가 사라진다. 실제 서비스는 데이터를 서버에 저장하고(CRUD), 기다리는 동안과 실패했을 때도 화면이 무엇을 보여 줄지(로딩/에러/빈 상태) 정해야 한다. React는 화면 다시 그리기를 대신 해 주므로, 남는 일은 "상태를 어디에 두고 언제 바꿀지" 설계하는 것이다.
- 증거: 컴포넌트 18개와 커스텀 훅 5개([src/](src/)), 진짜 Supabase 원격 CRUD 13/13([05_crud.md](docs/logs/05_crud.md)), 배포 주소에서 등록·수정·삭제 9/9([08_deploy.md](docs/logs/08_deploy.md)), 배포 주소 https://ai-sw-1-2.vercel.app

#### Q7. 앞으로 나의 업무(창업, 업무자동화 등)에 어떻게 활용할 것인가?
- 결론: 반복 업무를 줄이는 사내 도구와, 창업 아이디어를 실제로 써 볼 수 있는 첫 서비스(MVP)를 서버 없이 빠르게 만드는 데 쓴다.
- 이유

| 이번에 배운 것 | 업무·창업에서 쓰는 곳 |
| --- | --- |
| Supabase로 등록·조회·<br>수정·삭제(CRUD) | 엑셀로 주고받던 신청서, 재고, 고객 목록을<br>여러 사람이 같이 쓰는 웹 화면으로 |
| 로그인 + RLS(내 글만) | 직원마다 자기 업무만 고치는 사내 도구,<br>고객마다 자기 주문만 보는 화면 |
| 폼 검사와 실패 안내 | 잘못된 입력을 저장 전에 막아<br>데이터 정리 시간을 줄이기 |
| Vercel 자동 배포 | push 한 번으로 고객에게 새 기능 공개,<br>아이디어 반응을 바로 확인 |
| 이 TIL 노트 자체 | 올인원교육, 창업특강, 독서에서 배운 것을<br>매일 기록하는 내 학습 도구로 계속 사용 |

- 증거: 실제로 쓰고 있는 TIL 8개(핵심 질문 6, 독서 2, [12-8](#12-8-배포-vercel) 사진), 로그인과 보호 라우트([09_bonus.md](docs/logs/09_bonus.md))

#### Q8. 왜 Supabase와 Vercel을 골랐나? (평가자가 자주 묻는 질문)
- 결론: 서버 코드를 직접 짜지 않고도 DB, 로그인, 배포를 갖출 수 있어서. 미션의 핵심인 "화면 설계와 데이터 흐름"에 집중하려고.
- 이유: Supabase는 데이터가 엑셀 같은 표로 보여 설명하기 쉽고, 권한을 DB 규칙(RLS)으로 지킨다. Firebase 계정도 있었지만 문서(JSON) 방식이라 표가 더 이해하기 쉬웠다. Vercel은 GitHub에 push하면 자동으로 빌드·배포되고 Vite를 알아서 인식한다.
- 증거: [supabase/schema.sql](supabase/schema.sql)(표, GRANT, RLS), [vercel.json](vercel.json)(새로고침 대비), 19-1장 설계 결정 표

#### Q9. 다음에 더 한다면?
- 결론: 글 검색을 내용까지 넓히고, 마크다운(제목, 목록, 코드)을 보기 좋게 그려 주고, 하루 한 번 TIL 쓰기 알림을 붙인다.
- 이유: 쓰다 보니 제목만으로는 예전 글을 찾기 어렵고, 코드가 들어간 글은 줄글로만 보여 읽기 불편했다. 알림은 "매일 기록"이라는 원래 목적을 돕는다.
- 증거: 19장 한계(내용은 글자만, 검색은 제목만), 19-2장 대처 표(전체 텍스트 검색 인덱스)

#### Q10. 왜 TIL 노트를 만들었나?
- 결론: 요즘 올인원교육, 창업특강, 멘토링, 독서처럼 배울 기회가 많아서, 좋은 내용을 그때그때 정리해 두고 다음에 필요할 때 꺼내 쓰려고.
- 이유: 들을 때는 다 기억날 것 같아도 시간이 지나면 잊는다. 분류와 검색으로 다시 찾을 수 있게 기록해 두면 창업 준비나 업무에서 바로 꺼내 쓸 수 있다. 지금은 초기 세팅 단계라 글이 8개뿐이지만, 앞으로 창업특강, 멘토링 등에서 좋은 내용이 있을 때마다 실제로 쓸 예정이다.
- 증거: 분류 10개(올인원교육, 창업특강, 독서 등, 멘토링은 우선 기타로 기록), 제목 검색과 분류 필터, 배포 주소 https://ai-sw-1-2.vercel.app

## 3. 프로젝트 개요 및 산출물 구성

| 최종 결과물 (미션 2장) | 저장소 위치 |
| --- | --- |
| 1. 라우팅이 있는 SPA<br>(7개 + Not Found) | [src/App.jsx](src/App.jsx), [src/pages/](src/pages/) |
| 2. 핵심 데이터 CRUD,<br>목록·상세 페이지 | [src/lib/tilApi.js](src/lib/tilApi.js),<br>[supabase/schema.sql](supabase/schema.sql) |
| 3. React 폼 (검사, 에러,<br>제출 중) | [src/components/til/TilForm.jsx](src/components/til/TilForm.jsx),<br>[src/hooks/useForm.js](src/hooks/useForm.js) |
| 4. 상태 관리 UI<br>(로딩/에러/빈 상태) | [src/components/ui/StatusView.jsx](src/components/ui/StatusView.jsx),<br>[src/hooks/](src/hooks/) |
| 5. 배포 (Vercel),<br>README | [vercel.json](vercel.json), 이 문서 |
| 증거 (자동 검사, 로그) | [tests/](tests/), [scripts/](scripts/),<br>[docs/logs/](docs/logs/) |

## 4. 폴더 구조 (파일 구조)

```text
AI-SW1-2/
├── index.html                # 빈 상자 <div id="root"> 하나 + main.jsx 연결
├── package.json              # 라이브러리 목록 (버전 고정), npm 명령
├── vite.config.js            # Vite 설정 (React 변환, 빌드 파일 나누기)
├── vercel.json               # 배포: 모든 주소를 index.html로 (새로고침 404 방지)
├── .env.example              # 환경 변수 견본 (진짜 .env는 Git에 올리지 않음)
├── supabase/
│   └── schema.sql            # tils 표 + 보안 규칙(RLS) + 예시 데이터
├── src/
│   ├── main.jsx              # 시작점: Router → Toast → Auth → App
│   ├── App.jsx               # 주소(라우트) ↔ 페이지 짝
│   ├── pages/                # 라우트 단위 화면 (조립만)
│   │   ├── HomePage.jsx  TilListPage.jsx  TilDetailPage.jsx
│   │   ├── TilNewPage.jsx  TilEditPage.jsx  LoginPage.jsx
│   │   ├── ProfilePage.jsx  NotFoundPage.jsx  ConfigErrorPage.jsx
│   ├── components/
│   │   ├── ui/               # 어디서나 쓰는 부품 13개
│   │   │   ├── Button  Field  Input  Textarea  Select  Card  Tabs
│   │   │   └── Loading  ErrorState  EmptyState  StatusView  ConfirmButton  Toast
│   │   ├── til/              # TIL 전용 부품 5개
│   │   │   └── CategoryBadge  TilCard  TilList  FilterBar  TilForm
│   │   └── layout/           # 공통 틀: Layout  Header  Footer  ProtectedRoute
│   ├── hooks/                # 커스텀 훅: useTils  useTil  useForm  useDebounce  useDocumentTitle
│   ├── context/              # 전역 상태: AuthContext(로그인)  ToastContext(알림)
│   ├── lib/                  # 화면과 상관없는 코드
│   │   ├── supabase.js       # Supabase 연결 하나 (환경 변수에서 주소, 키)
│   │   ├── tilApi.js         # CRUD 요청 함수 5개
│   │   ├── errors.js         # 오류 → 사람이 읽는 이유 (인터넷/권한/없음)
│   │   ├── validate.js       # 폼 검사 규칙 (순수 함수)
│   │   ├── format.js  constants.js  debug.js
│   └── styles/global.css     # 변수 → 레이아웃 → 부품 → 화면 → 반응형
├── tests/
│   ├── unit/                 # node --test: 검사 규칙, 글자 모양 (14개)
│   ├── static_check.py       # 파일 규칙 검사 (폴더, 라우트, props, 보안)
│   ├── e2e.py                # 진짜 브라우저 + 가짜 Supabase로 클릭·입력 검사
│   └── supabase_check.py     # 진짜 Supabase에 직접 CRUD, RLS 확인
├── scripts/
│   ├── lib.sh                # 공통 함수: 명령+출력 자동 기록, 마스킹, [중단]
│   ├── setup_test.sh         # npm ci + 테스트 도구(playwright) 설치
│   ├── 00_env.sh ~ 12_git.sh # 요구사항 순서대로 실습
│   └── run_all.sh            # 전부 실행 → "완료!"
└── docs/
    ├── SETUP.md              # 환경 세팅 (Node, Supabase, Vercel)
    ├── logs/                 # 스크립트 출력 (내 PC 실행분)
    └── screenshots/          # 직접 캡처 + auto/(자동 캡처)
```

## 5. 용어 설명 (초보자를 위한 참고)

이 과제에서 처음 나온 용어·명령만 모았습니다. 터미널, Git, Python, Docker, HTML/CSS/JS 기초는 앞 과제 README에 있습니다.
([E1-1](https://github.com/ilililililil4319/E1-1) · [E1-2](https://github.com/ilililililil4319/E1-2) · [E1-3](https://github.com/ilililililil4319/E1-3) · [AI-SW1-1](https://github.com/ilililililil4319/AI-SW1-1))

보는 법: `[ ]` 안은 읽는 법, 붉은 $`\color{red}{\vee}`$ = 띄어쓰기 한 칸, 예) `npm run dev` → `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `dev`

### 5-1. React 기본

| 용어<br>[읽는 법] | 뜻 |
| --- | --- |
| `React`<br>`[리액트]` | 화면을 부품(컴포넌트)으로 나눠 만드는<br>라이브러리. 상태가 바뀌면 알아서 다시 그린다 |
| `SPA`<br>`[에스피에이]` | Single Page Application. HTML은 한 장,<br>주소가 바뀌면 JS가 내용만 갈아 끼운다 |
| `컴포넌트`<br>`[컴포넌트]` | 화면 조각을 돌려주는 함수.<br>이름은 대문자로 시작 (`Button`) |
| `JSX`<br>`[제이에스엑스]` | JS 안에 HTML처럼 쓰는 문법.<br>`class` 대신 `className` |
| `props`<br>`[프롭스]` | 부모가 자식에게 주는 값 (읽기 전용).<br>`<Button variant="danger">` |
| `state`<br>`[스테이트]` | 컴포넌트가 기억하고 스스로 바꾸는 값.<br>바뀌면 그 컴포넌트를 다시 그린다 |
| `렌더링`<br>`[렌더링]` | 상태를 보고 화면을 그리는 일 |
| `훅 (hook)`<br>`[훅]` | `use`로 시작하는 React 기능 함수.<br>컴포넌트 맨 위에서만 부른다 |
| `useState`<br>`[유즈 스테이트]` | 상태 하나 만들기.<br>`const [값, 바꾸는함수] = useState(처음값)` |
| `useEffect`<br>`[유즈 이펙트]` | 그린 뒤에 할 일 (데이터 요청, 타이머) |
| `의존성 배열`<br>`[의존성 배열]` | useEffect 두 번째 칸 `[id]`.<br>이 값이 바뀔 때만 다시 실행 |
| `커스텀 훅`<br>`[커스텀 훅]` | 내가 만든 훅. 여러 훅을 묶어 재사용<br>(`useTils`, `useForm`) |
| `controlled input`<br>`[컨트롤드 인풋]` | 입력칸 값을 state로 관리<br>(`value` + `onChange`) |
| `key`<br>`[키]` | 목록을 그릴 때 항목마다 붙이는 이름표.<br>React가 무엇이 바뀌었는지 알아챈다 |
| `Context`<br>`[컨텍스트]` | props를 여러 층 내려 주지 않고<br>앱 전체가 같은 값을 보는 통로 (전역 상태) |
| `useMemo`<br>`[유즈 메모]` | 계산 결과를 기억. 재료가 같으면 다시 계산 안 함 |
| `useCallback`<br>`[유즈 콜백]` | 함수를 기억. 매번 새 함수가 생기지 않게 |
| `React.memo`<br>`[리액트 메모]` | props가 같으면 그 컴포넌트를 다시 그리지 않음 |
| `StrictMode`<br>`[스트릭트 모드]` | 개발 중 실수를 찾으려고 effect를<br>일부러 두 번 실행해 보는 검사 모드 |

### 5-2. 라우팅 (React Router)

| 용어<br>[읽는 법] | 뜻 |
| --- | --- |
| `라우팅`<br>`[라우팅]` | 주소(`/tils/3`)에 맞는 화면을 고르는 일 |
| `BrowserRouter`<br>`[브라우저 라우터]` | 주소창을 지켜보는 가장 바깥 상자 |
| `<Route` $`\color{red}{\vee}`$ `path="/tils/:id">`<br>`[라우트 패스]` | 주소와 페이지 짝. `:id`는 바뀌는 자리 |
| `useParams`<br>`[유즈 파람스]` | 주소의 `:id` 값 꺼내기 |
| `useNavigate`<br>`[유즈 내비게이트]` | 코드로 이동 (저장 후 상세로) |
| `useSearchParams`<br>`[유즈 서치 파람스]` | 주소 `?category=React` 읽기, 쓰기 |
| `Link`, `NavLink`<br>`[링크, 내브링크]` | 새로고침 없이 이동하는 링크.<br>NavLink는 지금 주소면 `active` 표시 |
| `Outlet`<br>`[아웃렛]` | 공통 틀 안에 자식 페이지가 들어갈 자리 |
| `Navigate`<br>`[내비게이트]` | 그리는 순간 다른 주소로 보내기<br>(로그인 안 했으면 `/login`으로) |
| `Not Found (404)`<br>`[낫 파운드]` | 없는 주소. `path="*"`가 받는다 |

### 5-3. Supabase (백엔드)

| 용어<br>[읽는 법] | 뜻 |
| --- | --- |
| `Supabase`<br>`[수파베이스]` | DB, 로그인, API를 한 번에 주는 서비스.<br>서버를 직접 만들지 않아도 된다 |
| `PostgreSQL`<br>`[포스트그레스큐엘]` | Supabase 안의 DB. 엑셀 같은 표에 저장 |
| `테이블 (표)`<br>`[테이블]` | 줄(row) = TIL 하나, 칸(column) = 제목, 날짜 … |
| `CRUD`<br>`[크루드]` | Create 등록, Read 조회,<br>Update 수정, Delete 삭제 |
| `SQL`<br>`[에스큐엘]` | DB에 내리는 명령 글자.<br>`create table`, `select` |
| `GRANT`<br>`[그랜트]` | 어떤 역할(anon, authenticated)이<br>표에 닿을 수 있는지 허락하는 SQL.<br>RLS보다 먼저 검사한다 |
| `RLS`<br>`[알엘에스]` | Row Level Security. 줄마다 누가<br>읽고 쓸 수 있는지 정하는 DB 규칙 |
| `auth.uid()`<br>`[오스 유아이디]` | 지금 로그인한 사람의 번호 (DB 안에서) |
| `anon key`<br>`[어논 키]` | 브라우저용 공개 키. 공개돼도 RLS가 막는다<br>(새 이름: publishable key) |
| `service_role key`<br>`[서비스 롤 키]` | RLS를 무시하는 관리자 키.<br>절대 프론트엔드에 넣지 않는다 |
| `세션 / 토큰`<br>`[세션 / 토큰]` | 로그인했다는 증표. 브라우저에 저장되어<br>새로고침해도 로그인 유지 |
| `REST API`<br>`[레스트 에이피아이]` | 주소 + GET/POST/PATCH/DELETE로<br>데이터를 주고받는 약속 |

### 5-4. 빌드와 배포

| 용어<br>[읽는 법] | 뜻 |
| --- | --- |
| `Node.js`<br>`[노드 제이에스]` | 브라우저 밖에서 JS를 실행하는 프로그램.<br>React 앱을 만들고 빌드할 때 필요 |
| `nvm`<br>`[엔브이엠]` | Node 버전 관리 도구 (원하는 버전 설치) |
| `npm`<br>`[엔피엠]` | Node 라이브러리 설치·실행 도구 |
| `package.json`<br>`[패키지 제이슨]` | 이 앱이 쓰는 라이브러리와 명령 목록 |
| `package-lock.json`<br>`[패키지 락 제이슨]` | 실제로 설치한 정확한 버전 기록 |
| `node_modules`<br>`[노드 모듈스]` | 설치된 라이브러리 폴더. Git에 안 올림 |
| `Vite`<br>`[비트]` | 개발 서버 + 빌드 도구. 저장하면 바로 반영 |
| `빌드`<br>`[빌드]` | JSX를 브라우저가 읽는 JS로 바꿔<br>`dist/`에 모으는 일 |
| `.env`<br>`[닷 엔브]` | 비밀 값(주소, 키)을 적는 파일. Git 제외 |
| `VITE_` 접두어<br>`[비트 언더바]` | 이 이름으로 시작해야 브라우저 코드에서<br>`import.meta.env`로 읽을 수 있다 |
| `Vercel`<br>`[버셀]` | GitHub 저장소를 연결하면 자동으로<br>빌드해서 웹사이트로 띄워 주는 서비스 |
| `rewrites`<br>`[리라이츠]` | 없는 주소도 `index.html`을 주라는 설정<br>(SPA 새로고침 404 방지) |

### 5-5. 이번 과제에서 새로 쓴 명령

| 명령<br>[읽는 법] | 뜻 |
| --- | --- |
| `nvm` $`\color{red}{\vee}`$ `install` $`\color{red}{\vee}`$ `22`<br>`[엔브이엠 인스톨 이십이]` | Node.js 22 (LTS) 설치 |
| `npm` $`\color{red}{\vee}`$ `ci`<br>`[엔피엠 씨아이]` | lock 파일 그대로 정확히 설치<br>(clone 받은 뒤) |
| `npm` $`\color{red}{\vee}`$ `install`<br>`[엔피엠 인스톨]` | 라이브러리 설치 (lock 파일 갱신 가능) |
| `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `dev`<br>`[엔피엠 런 데브]` | 개발 서버 http://localhost:5173 |
| `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `build`<br>`[엔피엠 런 빌드]` | 배포용 파일을 `dist/`에 만들기 |
| `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `preview`<br>`[엔피엠 런 프리뷰]` | 빌드 결과를 내 PC에서 미리 보기 (4173) |
| `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `test:unit`<br>`[엔피엠 런 테스트 콜론 유닛]` | 단위 테스트 (`node --test`) |
| `cp` $`\color{red}{\vee}`$ `.env.example` $`\color{red}{\vee}`$ `.env`<br>`[씨피 닷 엔브 닷 이그잼플 닷 엔브]` | 견본을 복사해 내 환경 변수 파일 만들기 |
| `git` $`\color{red}{\vee}`$ `check-ignore` $`\color{red}{\vee}`$ `-v` $`\color{red}{\vee}`$ `.env`<br>`[깃 체크 이그노어 대시 브이]` | `.env`가 어떤 규칙으로 제외되는지 확인 |
| `npm` $`\color{red}{\vee}`$ `ls` $`\color{red}{\vee}`$ `--depth=0`<br>`[엔피엠 엘에스 대시대시 뎁스]` | 설치된 라이브러리와 버전 목록 |

### 5-6. 헷갈리기 쉬운 명령·개념

| 비교 | 차이 |
| --- | --- |
| `props`<br>`state` | 부모가 줌, 읽기만<br>내가 가짐, 바꾸면 다시 그림 |
| `useEffect(fn,` $`\color{red}{\vee}`$ `[])`<br>`useEffect(fn,` $`\color{red}{\vee}`$ `[id])`<br>`useEffect(fn)` | 처음 한 번만<br>id가 바뀔 때마다<br>그릴 때마다 (거의 안 씀) |
| `npm` $`\color{red}{\vee}`$ `install`<br>`npm` $`\color{red}{\vee}`$ `ci` | 버전 범위 안에서 설치, lock 갱신<br>lock 그대로, 깨끗하게 (clone 후, 테스트) |
| `npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `dev`<br>`npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `build`<br>`npm` $`\color{red}{\vee}`$ `run` $`\color{red}{\vee}`$ `preview` | 개발용 (저장하면 바로 반영)<br>배포 파일 만들기<br>만든 배포 파일 미리 보기 |
| `<a` $`\color{red}{\vee}`$ `href>`<br>`<Link` $`\color{red}{\vee}`$ `to>` | 페이지 전체 새로고침 (상태 사라짐)<br>JS가 내용만 바꿈 (SPA) |
| `navigate(주소)`<br>`navigate(주소,` $`\color{red}{\vee}`$ `{` $`\color{red}{\vee}`$ `replace:` $`\color{red}{\vee}`$ `true` $`\color{red}{\vee}`$ `})` | 방문 기록에 쌓음 (뒤로 가기 가능)<br>지금 기록을 바꿈 (삭제 뒤, 로그인 뒤) |
| `.env`<br>`.env.example` | 진짜 값, Git 제외<br>이름만 있는 견본, Git에 올림 |
| `anon` $`\color{red}{\vee}`$ `key`<br>`service_role` $`\color{red}{\vee}`$ `key` | 브라우저용, RLS를 따름<br>관리자용, RLS 무시 (서버에만) |
| `useMemo`<br>`useCallback`<br>`React.memo` | 계산 값을 기억<br>함수를 기억<br>컴포넌트 다시 그리기를 건너뜀 |
| `401`<br>`404`<br>`500` | 로그인(권한) 문제<br>없는 주소, 없는 데이터<br>서버 쪽 오류 |
| `GitHub` $`\color{red}{\vee}`$ `Pages`<br>`Vercel` | 파일 그대로 올림 (AI-SW1-1)<br>빌드 후 올림 + 환경 변수 + rewrites |
| `controlled`<br>`uncontrolled` | 값이 state에 (React가 주인)<br>값이 DOM에 (ref로 꺼냄) |

## 6. 기술 스택 및 실행 환경

| 도구 | 버전 (내 PC, [00_env.md](docs/logs/00_env.md)) |
| --- | --- |
| 운영체제 | Windows + WSL2 Ubuntu 26.04.1 LTS<br>(커널 6.18.58.1-microsoft-standard-WSL2) |
| Node.js / npm | v22.24.0 / 10.9.9 (nvm으로 22 LTS) |
| React, React DOM | 19.3.1 (미션: 18 이상) |
| React Router | 7.18.7 (`react-router-dom`) |
| Supabase JS | 2.120.0 (`@supabase/supabase-js`) |
| Vite | 7.3.8 (+ `@vitejs/plugin-react` 5.2.0) |
| Git | 2.53.0 |
| Python, playwright | 3.14.4, 1.65.3 (테스트 전용),<br>Chromium 159 |
| 백엔드 | Supabase (PostgreSQL, Auth),<br>리전 Northeast Asia (Seoul) |
| 배포 | Vercel (Hobby, 무료) |
| 편집기 | VS Code (WSL 연결) |

모든 라이브러리는 `^` 없이 정확한 버전으로 고정했습니다 (`package.json` + `package-lock.json`).

## 7. 사용 자료·이미지 및 출처

| 자료 | 쓰임 | 버전 고정 이유 |
| --- | --- | --- |
| React, React Router,<br>supabase-js, Vite | 앱 코드 | 다른 PC, Vercel에서도<br>같은 결과 (`npm ci`) |
| Supabase 무료 프로젝트 | DB, 로그인 | 표 구조는 `schema.sql`로<br>누구나 다시 만들 수 있게 |
| playwright (Python) | 브라우저 테스트 | 1.65.3 고정, 브라우저도<br>그 버전에 맞는 Chromium |
| 아이콘 | 파비콘 SVG 직접 작성,<br>화면 아이콘은 이모지 | 외부 이미지 없음 |

## 8. 검증 방법 및 핵심 개념 요약

#### 검증 원칙

1. 요구사항 하나 = 스크립트 하나(`scripts/NN_*.sh`). 명령과 출력이 `docs/logs/NN_*.md`에 자동 기록된다.
2. 가짜 Supabase(`tests/e2e.py`의 `FakeSupabase`)로 로딩·에러·빈 상태, 500·끊김·권한 오류를 원할 때 만든다. 진짜와 같은 규칙(RLS: 내 글만)을 흉내 낸다.
3. 진짜 Supabase(`tests/supabase_check.py`)와 진짜 배포 주소(`08_deploy.sh`)로 원격 CRUD를 따로 확인한다.
4. `?debug=1`을 붙이면 Console에 `[state] 이름 = 값` 로그가 남아 "이벤트 → 상태"를 눈으로 본다.

| 핵심 질문 | 확인 결과 | 증거 |
| --- | --- | --- |
| Q1 컴포넌트 기준 | 재사용 18개, 페이지에 input/button 직접<br>사용 0개 | [03](docs/logs/03_components.md) |
| Q2 props / state | 필터는 페이지(주소)에, FilterBar는 props | [07](docs/logs/07_render.md) |
| Q3 useEffect | 분류 변경 → `category=eq.Git`로 재요청,<br>검색 5글자 → 요청 1번 | [07](docs/logs/07_render.md) |
| Q4 로딩/에러/빈 | 홈, 목록, 상세 모두 같은 구조 | [04](docs/logs/04_state.md) |
| Q5 한 기능의 흐름 | 등록 → POST → 알림 → 상세 | [05](docs/logs/05_crud.md) |

## 9. 전체 작업 순서 (STEP)

| STEP | 작업 | 증빙 |
| --- | --- | --- |
| 1 | Vite + React 프로젝트, 버전 고정 | `Init: Vite + React 19 …`<br>[00_env.md](docs/logs/00_env.md) |
| 2 | 브랜치 `feature/ui-components`:<br>부품 13개, StatusView | [03_components.md](docs/logs/03_components.md) |
| 3 | 브랜치 `feature/supabase-data`:<br>연결, CRUD 함수, 조회 훅 | [05_crud.md](docs/logs/05_crud.md) |
| 4 | 브랜치 `feature/routing`:<br>레이아웃, 라우트, 목록, 상세 | [02_routing.md](docs/logs/02_routing.md) |
| 5 | 브랜치 `feature/auth`:<br>로그인, 보호 라우트, 알림 | [09_bonus.md](docs/logs/09_bonus.md) |
| 6 | 브랜치 `feature/crud-form`:<br>등록·수정 폼, 수정·삭제 | [06_form.md](docs/logs/06_form.md) |
| 7 | 브랜치 `test/e2e`:<br>자동 검사, 실습 스크립트 | [12_git.md](docs/logs/12_git.md) |
| 8 | Supabase 표 만들기 (SQL Editor) | 📸 supabase-sql.png |
| 9 | Vercel 배포, 환경 변수 등록 | [08_deploy.md](docs/logs/08_deploy.md)<br>📸 vercel-env.png |
| 10 | 대량 데이터 측정, 자동 캡처, README | [10_scale.md](docs/logs/10_scale.md)<br>[11_screenshots.md](docs/logs/11_screenshots.md) |

## 10. 작업 흐름도

```mermaid
%%{init: {'flowchart': {'htmlLabels': false, 'padding': 24}}}%%
flowchart TB
    subgraph R1["① 부품과 데이터 (feature/ui, supabase-data)"]
        direction LR
        A["Vite React<br/>버전 고정"] --> B["UI 부품<br/>StatusView"] --> C["Supabase 연결<br/>CRUD 함수와 훅"]
    end
    subgraph R2["② 화면과 기능 (routing, auth, crud-form)"]
        direction LR
        D["레이아웃<br/>라우트 7개"] --> E["로그인과<br/>보호 라우트"] --> F["등록 수정<br/>폼과 삭제"]
    end
    subgraph R3["③ 검증과 배포 (test/e2e, main)"]
        direction LR
        G["가짜 Supabase<br/>브라우저 테스트"] --> H["Supabase 표<br/>Vercel 배포"] --> I["성능 측정<br/>README"]
    end
    R1 --> R2 --> R3
```

## 11. 구조도

컴포넌트 나무 (바깥 → 안쪽). Provider가 감싼 안쪽은 어디서나 `useAuth()`, `useToast()`로 같은 값을 꺼낸다.

```mermaid
%%{init: {'flowchart': {'htmlLabels': false, 'padding': 24}}}%%
flowchart TB
    M["main.jsx<br/>BrowserRouter"] --> T["ToastProvider<br/>알림 상태"]
    T --> AU["AuthProvider<br/>로그인 상태"]
    AU --> APP["App.jsx<br/>Routes"]
    APP --> L["Layout<br/>Header, Footer"]
    L --> P1["공개 화면<br/>홈, 목록, 상세"]
    L --> PR["ProtectedRoute<br/>로그인 검사"]
    PR --> P2["보호 화면<br/>등록, 수정, 내 정보"]
```

데이터 흐름 (한 방향): 이벤트 → 상태 → 렌더링. 데이터는 훅을 거쳐서만 들어온다.

```mermaid
%%{init: {'flowchart': {'htmlLabels': false, 'padding': 24}}}%%
flowchart TB
    subgraph G1["① 가는 길: 이벤트 → 요청"]
        direction LR
        U["사용자<br/>클릭, 입력"] -->|"이벤트"| PG["페이지<br/>조건 state"] -->|"의존성 변경"| HK["커스텀 훅<br/>useTils"] -->|"요청"| SB["tilApi.js<br/>Supabase, RLS"]
    end
    subgraph G2["② 오는 길: 응답 → 상태 → 렌더링"]
        direction LR
        R["데이터<br/>또는 오류"] -->|"setState"| ST["status<br/>items, error"] -->|"props"| C["StatusView<br/>TilList"] -->|"렌더링"| D["화면"]
    end
    G1 --> G2
```

#### 설계 노트

| 결정 | 이유 |
| --- | --- |
| 페이지는 조립만, 부품은<br>components/, 요청은 lib/ | 화면을 바꿔도 요청 코드는 그대로,<br>백엔드를 바꿔도 `tilApi.js`만 고친다 |
| 로딩/에러/빈 상태는<br>`StatusView` 하나 | 5개 화면이 같은 모양, 같은 문구.<br>문구를 바꾸면 한 곳만 고친다 |
| 필터 값은 주소(`?category=`)에 | 새로고침, 뒤로 가기, 링크 공유에도<br>필터가 유지된다 |
| 목록은 서버에서 12개씩 | 10만 건이어도 첫 화면 시간이 같다 (19-2) |
| 권한은 DB 규칙(RLS)이 최종 판단 | 화면에서 버튼을 숨겨도 주소로 직접<br>들어올 수 있어서. DB가 막으면 안전 |
| 오류는 `errors.js`가<br>종류(인터넷/권한/없음)로 | 사용자에게 "무엇을 하면 되는지"를<br>알려 줄 수 있다 |

## 12. 핵심 실습 결과

이 장의 결과는 두 가지 방식으로 남겼습니다.

| 표시 | 무엇인가 | 숫자가 다를 수 있는 이유 |
| --- | --- | --- |
| 🤖 자동 실행<br>로그 | 스크립트가 브라우저를<br>조종해 남긴 출력<br>(`docs/logs/`) | 가짜 Supabase(예시 데이터,<br>테스트용 계정)를 쓰고,<br>측정 시간은 매번<br>조금 다르다 |
| 📸 직접 실행<br>화면 | 내가 `npm run dev`,<br>배포 주소에서<br>직접 누르며 캡처 | 진짜 Supabase의<br>내 데이터가 보인다 |

### 12-1. 프로젝트 기본 구성

🤖 [01_structure.md](docs/logs/01_structure.md) — `pages/`, `components/`, `hooks/`, `lib/` 역할 분리, 공통 레이아웃, 빌드 성공.

```text
✅ React 프로젝트 (package.json의 react)  (react 19.3.1)
✅ 버전 고정 (^ ~ latest 없음)
✅ 공통 레이아웃(헤더/네비/푸터)이 모든 페이지를 감쌈
✅ 핵심 데이터 1종류 (tils 표 하나만 사용)
```

📸 Node 설치(`node -v`, `npm -v`): ![Node](docs/screenshots/node-version.png)

📸 개발 서버 `npm run dev`에서 TIL 목록 (진짜 Supabase 데이터 8개): ![개발 서버](docs/screenshots/npm-run-dev.png)

### 12-2. 라우팅

🤖 [02_routing.md](docs/logs/02_routing.md) — 주소 7개 + Not Found, 네비 클릭 이동, 새로고침, 뒤로 가기, 보호 라우트.

```text
✅ 카드 클릭 → /tils/:id 상세  (/tils/5)
✅ 상세 주소에서 새로고침해도 열림 (SPA 주소 되돌리기)
✅ /없는-주소 → Not Found 페이지
✅ /tils/999 (없는 글) → Not Found + 이유
✅ /tils/abc (숫자 아님) → Not Found, 서버 요청 안 함
```

| Not Found | 로그인 화면 (보호 라우트) |
| --- | --- |
| ![404](docs/screenshots/auto/not-found.png) | ![로그인](docs/screenshots/auto/login.png) |

### 12-3. 컴포넌트 설계

🤖 [03_components.md](docs/logs/03_components.md) — 재사용 컴포넌트 18개와 props 목록을 코드에서 자동으로 읽어 기록.

```text
- components/ui/Button.jsx: props variant, loading, disabled, children, type
- components/ui/StatusView.jsx: props status, error, onRetry, isEmpty, …
- components/til/TilForm.jsx: props initialValues, onSubmit, submitLabel, onCancel
✅ 재사용 컴포넌트 18개가 prop을 1개 이상 받음 (8개 이상)
✅ 페이지에는 input/select/textarea/button을 직접 쓰지 않음
✅ 로딩/에러/빈 상태: 데이터를 불러오는 5개 화면 모두 StatusView 하나로
```

### 12-4. 상태 관리, 로딩/에러/빈 상태

🤖 [04_state.md](docs/logs/04_state.md) — 커스텀 훅, controlled input, `[state]` 로그, 모든 화면의 같은 상태 UI.

| 로딩 | 에러 | 빈 상태 |
| --- | --- | --- |
| ![로딩](docs/screenshots/auto/state-loading.png) | ![에러](docs/screenshots/auto/state-error.png) | ![빈 상태](docs/screenshots/auto/state-empty.png) |

📸 `?debug=1` + F12 Console의 `[state]` 로그: ![상태 로그](docs/screenshots/devtools-state.png)

### 12-5. CRUD (Supabase)

🤖 [05_crud.md](docs/logs/05_crud.md) — ① 진짜 Supabase에 직접: 조회, 로그인 없이 쓰기 거부(RLS), 로그인 후 등록 → 조회 → 수정 → 삭제 ② 브라우저 흐름.

```text
[1] 목록 조회 (로그인 없이) GET /rest/v1/tils
HTTP 206, 전체 6개 중 앞 5개:          ← 일부만 달라고 해서 206(정상)
✅ 원격 DB에서 목록을 받아 옴 (HTTP 200/206, 1개 이상)
[3] 보안 규칙(RLS): 로그인 없이 쓰기
HTTP 401: {"code": "42501", … "message": "permission denied for table tils"}
✅ 로그인 없이 등록 → 거부 (401, code 42501)
✅ 로그인 없이 삭제 → 막힘 (GRANT가 없어 401, 또는 RLS로 0줄)
[5] 등록 → 조회 → 수정 → 삭제 (로그인한 사람의 토큰으로)
✅ 등록(POST) → 201, user_id = 나 (DB가 auth.uid()로 채움)
✅ 수정(PATCH) → 제목 바뀜
✅ 남의 글(예시 데이터) 수정 → 0줄 (RLS: 내 글만)
✅ 삭제(DELETE) → 1줄 지워짐
[결과] 13/13 통과
✅ 등록(Create): 저장 → 상세로 이동
✅ 수정(Update): 저장 → 상세에 새 제목, 알림
✅ 삭제(Delete): 목록으로 이동, 목록에서 사라짐
✅ 남의 글: 수정/삭제 버튼 없음
✅ 로그인 없이 직접 POST → 401 (RLS 규칙)
```

📸 SQL Editor에서 `schema.sql` 실행: ![SQL](docs/screenshots/supabase-sql.png)

📸 Supabase Table Editor의 tils 표 (8 records, RLS 규칙 4개): ![표](docs/screenshots/supabase-table.png)

📸 이메일 인증 끄기 (평가자가 바로 가입): ![Auth](docs/screenshots/supabase-auth.png)

### 12-6. 폼 UX

🤖 [06_form.md](docs/logs/06_form.md) — 빈 칸, 경계값(100/101자), 미래 날짜, 제출 중 잠금, 500·끊김·권한 실패.

| 에러 문구 (입력칸 바로 아래) | 제출 중 | 저장 실패 |
| --- | --- | --- |
| ![에러](docs/screenshots/auto/form-errors.png) | ![제출 중](docs/screenshots/auto/form-submitting.png) | ![실패](docs/screenshots/auto/form-failed.png) |

### 12-7. 이벤트 → 상태 → 렌더링 (4군데)

🤖 [07_render.md](docs/logs/07_render.md)

| # | 이벤트 | 바뀌는 상태 | 다시 그려지는 곳 |
| --- | --- | --- | --- |
| ① | 분류 고르기, 검색 입력 | 주소 `?category=`,<br>`useTils`의 items | 목록 카드, 개수 |
| ② | 폼 입력 | `useForm`의 values | 미리보기, 글자 수 |
| ③ | 저장 성공 | `ToastContext`의 toasts | 오른쪽 아래 알림 |
| ④ | 로그아웃 | `AuthContext`의 user | 헤더 메뉴 |

```text
✅ ① 필터 변경 → 목록 변경: 8장 → 1장
✅    서버에 category=eq.Git 조건으로 다시 요청
✅    검색어 5글자 입력 → 요청은 1번 (useDebounce 300ms)
✅ ② 입력값 변경 → 미리보기 변경 (제목, 분류, 내용)
✅ ③ 저장 성공 → 알림 표시 '저장했습니다.'
```

| 필터 → 목록 | 입력 → 미리보기 | 저장 → 알림 |
| --- | --- | --- |
| ![필터](docs/screenshots/auto/list-filter.png) | ![미리보기](docs/screenshots/auto/form-preview.png) | ![알림](docs/screenshots/auto/toast.png) |

### 12-8. 배포 (Vercel)

🤖 [08_deploy.md](docs/logs/08_deploy.md) — `.env`가 Git에서 빠졌는지, 진짜 값으로 빌드, 배포 주소에서 조회 → 등록 → 수정 → 삭제.

배포 주소 `https://ai-sw-1-2.vercel.app`에서 실제로 확인한 것 (2026-12-12 20:58, 노트북에서 실행)

| 확인한 것 | 방법 | 결과 |
| --- | --- | --- |
| 사이트가 열리고<br>환경 변수가 들어갔나 | 브라우저로 홈 열기 | ✅ 설정 오류 화면 없음 |
| 목록, 상세 조회 | `/tils` → 카드 클릭 | ✅ 진짜 DB 카드 8장,<br>`/tils/14` 상세 |
| 새로고침해도 열리나 | 상세 주소에서 새로고침,<br>`curl /tils/1` | ✅ HTTP 200<br>(`vercel.json` rewrites) |
| 로그인 | Supabase Auth 이메일 로그인 | ✅ 로그아웃 버튼 보임 |
| 등록 → 수정 → 삭제 | 테스트 글을 쓰고, 제목 바꾸고,<br>지우기 | ✅ 상세 이동, 새 제목,<br>목록에서 사라짐 |
| 자동 배포 | GitHub에 push | ✅ push마다 새 배포,<br>모두 Ready (7~13초) |

```text
$ curl … https://ai-sw-1-2.vercel.app/tils/1
HTTP 200  /tils/1 (새로고침 = rewrites)
✅ 홈 열림 + 환경 변수 정상 (설정 오류 화면 아님)
✅ 목록 조회: 진짜 DB에서 카드가 보임  (8장)
✅ 상세 조회: /tils/:id  (/tils/14)
✅ 상세 주소 새로고침 (vercel.json rewrites)
✅ 로그인 (Supabase Auth)
✅ 등록 → 상세
✅ 수정 → 상세에 새 제목
✅ 삭제 → 목록에서 사라짐
[결과] 9/9 통과
```

📸 Vercel 환경 변수 (값은 가려짐): ![Vercel 환경 변수](docs/screenshots/vercel-env.png)

📸 배포 완료: ![배포](docs/screenshots/deploy.png)

📸 Vercel 배포 기록: GitHub에 push할 때마다 자동으로 빌드·배포 (모두 Ready, 7~13초): ![Vercel 배포 기록](docs/screenshots/vercel-deployments.png)

📸 배포 주소의 TIL 목록 (핵심 질문 6, 독서 2): ![배포 사이트](docs/screenshots/deploy-site.png)

## 13. 보너스 과제

| 과제 | 수행 내용 | 확인 결과 |
| --- | --- | --- |
| ✅ 1. 전역<br>상태 | `AuthContext`(로그인<br>사용자), `ToastContext`(알림) | 헤더, 상세, 내 정보가<br>같은 user를 봄 [09](docs/logs/09_bonus.md) |
| ✅ 2. 성능<br>최적화 | `React.memo(TilCard)`,<br>`useMemo`(분류별 개수,<br>Context 값),<br>`useCallback`(필터 함수) | 검색어 입력 중 카드 DOM<br>변경 0번 [09](docs/logs/09_bonus.md) |
| ✅ 3. 인증 | Supabase Auth 이메일<br>로그인, `ProtectedRoute`,<br>RLS "내 글만" | 로그인 안 하면<br>`/login`으로, 로그인 후<br>원래 주소로 [09](docs/logs/09_bonus.md) |

## 14. 로컬 실행 방법

처음 한 번은 [docs/SETUP.md](docs/SETUP.md)(Node 설치, Supabase 표, `.env`)를 따라 합니다.

```bash
cd ~/codyssey
git clone git@github.com:ilililililil4319/AI-SW1-2.git
cd AI-SW1-2
npm ci                    # 라이브러리 설치 (버전 고정)
cp .env.example .env      # 그리고 .env 에 Supabase 주소와 키 입력
npm run dev               # http://localhost:5173
```

실습 스크립트 (증거 로그 만들기):

```bash
bash scripts/setup_test.sh   # 처음 한 번: 테스트 도구
bash scripts/run_all.sh      # 00~12 → "완료!"
```

개인 PC 의존성 주의: Node 20.19 이상(Vite 7 조건), `.env`(사람마다 다른 Supabase 프로젝트), WSL은 `~/codyssey`(Ubuntu 폴더)에 clone.

## 15. 환경 변수 및 설정

| 이름 | 어디에 | 값 / 뜻 |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env`, Vercel | Supabase 프로젝트 주소<br>`https://○○○.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `.env`, Vercel | 공개 키 (anon 또는<br>publishable). RLS가 지킨다 |
| `DEPLOY_URL` (선택) | `.env` | 배포 주소. `08_deploy.sh`가 검사 |
| `E2E_EMAIL`, `E2E_PASSWORD`<br>(선택) | `.env` | 테스트 계정. 배포 주소에서<br>등록/수정/삭제를 자동 확인 |

| 설정 | 값 |
| --- | --- |
| 개발 서버 포트 | 5173 (`vite.config.js`) |
| 목록 한 번에 | 12개 (`src/lib/constants.js` `PAGE_SIZE`) |
| 검색 대기 | 300 ms (`SEARCH_DELAY`) |
| 제목 / 내용 길이 | 100자 / 5,000자 (`LIMITS`, DB `check`도 같음) |
| 분류 | 올인원교육, 창업특강, 독서, React,<br>JavaScript, Git, Python, Docker, AI, 기타<br>(`CATEGORIES`) |
| Supabase 로그인 | Email 로그인, Confirm email 끔<br>(평가자가 바로 가입해서 써 보도록) |

환경 변수가 빠지면: 앱이 흰 화면 대신 "환경 변수 설정이 빠졌습니다 + 없는 이름"을 보여 준다 (`ConfigErrorPage`).

## 16. 실습 중 발생한 오류와 해결

### 16-1. 에러 문구가 나타나며 저장 버튼이 밀려 클릭이 빗나감

| 단계 | 내용 |
| --- | --- |
| 문제 | 제목에 공백만 넣고 바로 "저장"을 눌렀는데<br>에러가 제목 1개만 나오고 제출 검사가 안 됐다 ❌ |
| 원인 가설 | 버튼을 누르는 순간(mousedown) 제목 칸이<br>포커스를 잃어(blur) 에러 문구가 생기고,<br>그만큼 버튼이 아래로 밀려 click이 빈 곳에 떨어졌다 |
| 확인 | 에러 한 줄 높이만큼 버튼 위치가 바뀌는 것을 확인 |
| 해결 | 입력칸 아래 줄(`.field-foot`)을 항상 같은 높이로<br>잡아 두었다 → 에러가 생겨도 레이아웃이 안 움직임 ✅ |

### 16-2. 인터넷이 끊겼는데 에러 화면이 7초 뒤에야 나옴

| 단계 | 내용 |
| --- | --- |
| 문제 | 연결 끊김 테스트에서 5초 안에<br>"인터넷 연결" 문구가 안 나왔다 ❌ |
| 원인 가설 | supabase-js가 조회(GET) 실패를<br>스스로 다시 시도하는 것 같다 |
| 확인 | 요청이 4번(처음 + 재시도 3번) 갔고,<br>라이브러리 코드에 `DEFAULT_MAX_RETRIES = 3`,<br>대기 1초 → 2초 → 4초 |
| 해결 | 고장이 아니라 잠깐 끊김에 강한 기능이라 유지.<br>테스트 기다림을 20초로, 로그에 "요청 4번, 약 7초"를<br>기록. 저장(POST)은 재시도 없이 바로 에러 ✅ |

### 16-3. 삭제 후 뒤로 가기를 누르면 수정 화면이 나옴

| 단계 | 내용 |
| --- | --- |
| 문제 | 등록 → 수정 → 삭제 후 뒤로 가기 →<br>지운 글의 `/edit` 화면 ❌ |
| 원인 가설 | 수정 저장 뒤 `navigate('/tils/6')`가 방문 기록에<br>상세를 쌓아서, 뒤로 가면 수정 화면이 나온다 |
| 확인 | 기록 순서: 상세 → 수정 → 상세 → 목록(삭제) |
| 해결 | 수정 저장, 삭제 뒤 이동은 `{ replace: true }`로<br>지금 기록을 바꿈 → 지운 글은 "찾는 TIL이 없습니다" ✅ |

### 16-4. 라우팅 테스트가 가끔 실패 (홈 카드를 목록으로 셈)

| 단계 | 내용 |
| --- | --- |
| 문제 | 클라우드에서 스크립트를 두 번 돌릴 때<br>한 번 "네비 클릭 → /tils" ❌ |
| 원인 가설 | 클릭 직후 "카드가 있는지"만 기다렸는데,<br>홈 화면에도 카드 3장이 있어 이동 전에 통과 |
| 확인 | 실패한 순간의 카드 수가 5가 아니라 3 |
| 해결 | 주소가 `/tils`가 될 때 + 카드 5장이 될 때까지 기다림.<br>3번 연속 17/17 ✅ (커밋 `Fix: 라우팅 테스트…`) |

### 16-5. 표를 만들었는데 목록이 "권한이 없습니다" (새 프로젝트의 GRANT)

| 단계 | 내용 |
| --- | --- |
| 문제 | `schema.sql`로 표와 RLS 규칙을 만들고<br>`npm run dev`로 열었더니 홈이<br>"요청에 실패했습니다. 권한이 없습니다." ❌ |
| 원인 가설 | 읽기 규칙("누구나 읽기")이 있는데도 막힘<br>→ RLS보다 앞 단계에서 막히는 것 같다 |
| 화면 | ![권한 오류](docs/screenshots/trouble-grant.png) |
| 확인 | Supabase 변경 공지: 2026년부터 새 프로젝트는<br>새 표를 Data API에 자동으로 열지 않고,<br>GRANT가 없으면 `42501 permission denied`.<br>Postgres는 RLS보다 GRANT를 먼저 본다 |
| 해결 | `schema.sql`에 GRANT 두 줄 추가<br>(anon = 읽기만, authenticated = 읽기·쓰기·수정·삭제)<br>→ 세부 권한은 그대로 RLS가 판단 ✅ |

### 16-6. 배포 주소에서만 "알 수 없는 오류" (환경 변수 값이 바뀜)

| 단계 | 내용 |
| --- | --- |
| 문제 | 내 PC(`npm run dev`)는 되는데<br>Vercel 주소에서는 "요청에 실패했습니다.<br>알 수 없는 오류" ❌ |
| 원인 가설 | 같은 코드라면 다른 것은 환경 변수 값뿐 |
| 확인 | F12 Network에 `tils` 요청이 0개<br>→ 요청을 만들기도 전에 실패.<br>Vercel의 `VITE_SUPABASE_ANON_KEY` 값이<br>`…supabase.co`로 끝남 = 키 칸에 주소를 넣음 |
| 해결 | 두 변수를 지우고 다시 만듦<br>(종류는 Config: `VITE_` 값은 원래 공개용이라<br>Sensitive로는 저장되지 않음) → Redeploy ✅ |
| 덧붙인 개선 | 오류 이유를 고를 때 HTTP 상태 번호도 쓰게 고침<br>(키가 틀리면 "키가 맞지 않습니다. 환경 변수<br>(VITE_SUPABASE_ANON_KEY)를 확인해 주세요.") |

## 17. AI(Claude) 사용 로그 요약

| 사용 작업 | 이유 | 검증 방법 |
| --- | --- | --- |
| 코드 초안<br>(컴포넌트, 훅, CRUD) | 구조를 빨리 잡고<br>주석으로 공부하려고 | 브라우저 테스트,<br>코드를 열어<br>내 말로 설명 |
| 가짜 Supabase,<br>테스트, 스크립트 | 요구사항마다<br>증거를 자동으로 | 내 PC에서<br>실행한 로그만 제출 |
| README,<br>학습 자료 | 기록 형식 통일 | 로그의<br>실제 숫자로 채움 |
| 오류 원인 분석<br>(16장) | 원인 가설 세우기 | 요청 횟수, 기록 순서로<br>직접 확인 |

- 서비스 주제(TIL), 백엔드(Supabase), 배포(Vercel), 보너스 범위(로그인 + 보호 라우트)는 내가 골랐다.
- 코드 초안은 Claude가 썼다. 커밋은 내 이름으로 Claude가 올렸고, Supabase·Vercel 설정, 실행 로그와 캡처는 내가 직접 했다.

## 18. 기능요구사항 대비 결과

자체 체크리스트입니다. 시연 끝에 이 표를 같이 봅니다.

| 요구사항 | 구현 위치 | 결과 |
| --- | --- | --- |
| 1. React 프로젝트 | Vite + React 19 | ✅ [01](docs/logs/01_structure.md) |
| 1. pages, components,<br>hooks/lib 분리 | `src/` | ✅ [01](docs/logs/01_structure.md) |
| 1. 공통 레이아웃<br>(헤더/네비) | `components/layout/` | ✅ [01](docs/logs/01_structure.md) |
| 1. 데이터 1종류 CRUD | `tils` 표 | ✅ [05](docs/logs/05_crud.md) |
| 2. 라우트 5개 이상 | 7개 + `*` | ✅ [02](docs/logs/02_routing.md) |
| 2. 목록 `/tils`,<br>상세 `/tils/:id` | `TilListPage`,<br>`TilDetailPage` | ✅ [02](docs/logs/02_routing.md) |
| 2. Not Found | `NotFoundPage` | ✅ [02](docs/logs/02_routing.md) |
| 2. 네비게이션 링크 | `Header` (NavLink) | ✅ [02](docs/logs/02_routing.md) |
| 3. 재사용 컴포넌트 8개 이상<br>(prop 1개 이상) | `components/ui`, `til`<br>18개 | ✅ [03](docs/logs/03_components.md) |
| 3. 페이지 / UI 분리 | `pages/` ↔ `components/` | ✅ [03](docs/logs/03_components.md) |
| 3. 로딩/에러/빈 상태<br>재사용 컴포넌트로 통일 | `StatusView` | ✅ [04](docs/logs/04_state.md) |
| 4. 폼 입력 상태<br>(controlled) | `useForm` | ✅ [04](docs/logs/04_state.md) |
| 4. 목록/상세, 로딩/에러 상태 | `useTils`, `useTil` | ✅ [04](docs/logs/04_state.md) |
| 4. 커스텀 훅 1개 이상 | 5개 | ✅ [04](docs/logs/04_state.md) |
| 5. Supabase 원격 CRUD | `tilApi.js` | ✅ [05](docs/logs/05_crud.md) |
| 5. 목록, 상세(파라미터),<br>등록/수정 후 이동, 삭제 후 이동 | 페이지 5개 | ✅ [05](docs/logs/05_crud.md) |
| 6. 필수값 검사 | `validate.js` | ✅ [06](docs/logs/06_form.md) |
| 6. 에러 문구 입력칸 근처,<br>제출 중 표시 | `Field`, `Button loading` | ✅ [06](docs/logs/06_form.md) |
| 6. 요청 실패를 화면에 | `form-banner`, `ErrorState` | ✅ [06](docs/logs/06_form.md) |
| 7. 이벤트 → 상태 → 렌더링<br>3군데 이상 | 4군데 (12-7) | ✅ [07](docs/logs/07_render.md) |
| 8. 배포 URL에서 조회,<br>등록/수정/삭제 | Vercel | ✅ [08](docs/logs/08_deploy.md) |
| 8. 환경 변수 누락 없음 | Vercel Environment<br>Variables | ✅ [08](docs/logs/08_deploy.md) |
| 제약: `.env`는 Git 제외,<br>키를 코드에 안 씀 | `.gitignore`,<br>`import.meta.env` | ✅ [08](docs/logs/08_deploy.md) |
| README: 실행 방법,<br>기술 스택 | 14장, 6장 | ✅ |

### 18-1. AI 사전평가(네이토) 결과

제출 전에 코디세이 학습 AI(네이토)로 사전평가를 받았습니다. 2026-12-14, 3번 시도해 최종 100%(16/16)입니다.

| 회차 | 시각 | 결과 | FAIL 항목과 보완 |
| --- | --- | --- | --- |
| 1차 | 16:21 | 94% (15/16) | #5 배포: README에 배포 주소만 보이고<br>증빙이 아래쪽에 있었음<br>→ 맨 위에 "배포 동작 확인 9/9" 줄,<br>12-8장에 확인 표 추가 |
| 2차 | 16:28 | 94% (15/16) | #16 백엔드 선택: 선택 이유와<br>연동 난점이 한곳에 없었음<br>→ 1-1장(선택 기준 표, 어려움 7건),<br>`supabase.js` 주석 추가 |
| 3차 | 16:32 | 100% (16/16) | 없음 |

항목별 결과 (3차)

| # | 평가 내용 | 네이토가 든 근거 |
| --- | --- | --- |
| ✅ 1 | 라우트 5개 이상 + Not Found | 02 로그: 라우트 8개 |
| ✅ 2 | 목록, 상세, 등록, 수정, 삭제 | 08 로그: 배포 주소 CRUD |
| ✅ 3 | 로딩/에러/빈 상태 UI | `StatusView.jsx` |
| ✅ 4 | 필수값 검사, 제출 중 표시 | 06 로그: 에러 3개, 버튼 잠금 |
| ✅ 5 | 배포 URL에서 동작 | 08 로그: 등록, 수정, 삭제 |
| ✅ 6 | 데이터 흐름을 커스텀 훅으로 | `useTils.js` |
| ✅ 7 | pages, components, hooks 구조 | 폴더와 파일 머리 주석 |
| ✅ 8 | 재사용 컴포넌트 8개 이상 | 03 로그: 18개 |
| ✅ 9 | 같은 상태 UI를 여러 화면에서 | 03 로그: 5개 화면 StatusView |
| ✅ 10 | 훅으로 분리한 이유 | `useTils.js` 주석 |
| ✅ 11 | props와 state의 차이 | `FilterBar.jsx` 상태 끌어올리기 |
| ✅ 12 | useEffect 의존성과 요청 | `useTils.js` 의존성 배열 |
| ✅ 13 | 비동기 loading/success/error | `StatusView.jsx` 분기 |
| ✅ 14 | 이벤트 → 상태 → 렌더링 3곳 | `TilForm`, `TilListPage`,<br>`LoginPage` |
| ✅ 15 | 라우팅부터 렌더링까지 흐름 | `TilListPage.jsx` 주석 |
| ✅ 16 | 백엔드 선택 이유, 연동 난점 | 1-1장 |

종합 평가(3차): 라우팅, CRUD, 상태 UI, 폼 검증, 배포 증거와 설계 설명까지 모두 충족. 페이지, 컴포넌트, 훅 분리도 분명함. 다음에는 화면별 검증 캡처를 더 세분화하면 좋겠다는 제안을 받았다.

배운 점: 사전평가 AI는 매번 보는 곳이 달라서, 평가 기준에 해당하는 내용은 README 맨 위 링크, 앞쪽 장의 표, 관련 코드 주석처럼 여러 곳에 글자로 남겨 두어야 한다(사진은 읽지 못함).

## 19. 결론 및 한계점

결론: 화면을 "페이지(조립) / 부품(모양) / 훅(데이터 흐름) / lib(요청)"으로 나누니, 같은 로딩·에러·빈 상태를 5개 화면이 한 컴포넌트로 공유하고, 분류를 바꾸면 useEffect가 알아서 다시 요청하는 흐름이 코드에서 그대로 보였다. AI-SW1-1에서 손으로 만든 `store.setState → render`를 React가 `useState`와 다시 그리기로 대신 해 준다는 것을 확인한 것이 가장 큰 배움이다.

### 19-1. 설계 결정과 다른 선택지

| 결정 | 다른 선택지와 안 고른 이유 |
| --- | --- |
| Supabase | Firebase: 문서(JSON) 방식이라 "표"로<br>보이는 Supabase가 초보에게 이해하기 쉬움 |
| Vercel | Netlify: 비슷하지만 Vercel이 Vite를<br>자동 인식, 미션 예시 1번 |
| 순수 CSS 한 파일 | Tailwind, MUI: 미션 핵심이 "구조와 흐름",<br>배울 것이 늘어난다 |
| JavaScript | TypeScript: 가산점 없음(미션), 대신<br>`validate.js` 단위 테스트로 실수를 잡음 |
| 상태 관리: useState +<br>Context + 커스텀 훅 | Redux, Zustand: 데이터 1종류라 과하다 |
| 데이터 요청: 직접 만든<br>`useTils` 훅 | React Query: 캐시, 재시도가 다 있지만<br>미션은 useEffect 흐름을 이해하는 것 |
| 필터를 주소에 저장 | state에만: 새로고침하면 필터가 사라짐 |
| 서버에서 12개씩 (range) | 전부 받아 화면에서 자르기: 1만 건이면<br>느려짐 (19-2 B안) |
| 삭제 확인을 화면 안에서<br>(`ConfirmButton`) | `window.confirm`: 모양을 못 바꾸고<br>자동 테스트를 멈추게 한다 |

### 19-2. 대량 데이터 성능 분석 (1,000 / 10,000 / 100,000건)

TIL이 아주 많아지면 어디가 느려지는지 실제로 측정했습니다 (가짜 Supabase에 1천·1만·10만 개를 넣음). 🤖 [10_scale.md](docs/logs/10_scale.md)

| 건수 | A안 (지금)<br>첫 화면 12개 | A안<br>더 보기 +12 | B안: 나누지 않고<br>전부 그리기 |
| --- | --- | --- | --- |
| 1,000 | 143 ms | 79 ms | 178 ms |
| 10,000 | 136 ms | 82 ms | 619 ms |
| 100,000 | 156 ms | 106 ms | 12,886 ms<br>(약 13초) |

#### 분석

- A안은 서버가 `range(0, 11)`로 12개만 잘라 보내고 화면도 12장만 그려서, 건수가 100배 늘어도 첫 화면 143 → 156 ms로 거의 같다.
- B안은 받는 양(JSON)과 그리는 카드 수가 건수에 비례해 느려진다. 1천 → 10만(100배)에서 178 ms → 12.9초(약 72배).
- 진짜 Supabase도 기본 설정이 한 번에 최대 1,000줄이라, 나누지 않으면 1,001번째부터는 아예 안 보인다.

#### 한계와 대처

| 한계 | 대처 |
| --- | --- |
| "더 보기"를 수백 번 누르면<br>카드가 쌓여 다시 느려짐 | 화면에 보이는 카드만 그리는<br>가상 스크롤 (react-window) |
| 제목 검색이 `ilike '%단어%'`라<br>데이터가 많으면 느려짐 | 전체 텍스트 검색 인덱스 (pg_trgm) |
| 전체 개수 세기(`count=exact`)가<br>큰 표에서 무거움 | `count=planned`(추정값)로 바꾸기 |
| 페이지 번호(offset)가 커지면<br>DB가 앞 줄을 다 건너뜀 | 마지막 날짜·번호 다음부터 받는<br>커서 방식 |

### 19-3. 그 밖의 동작 기준 (지난 평가 보완 포인트)

| 질문 | 답 |
| --- | --- |
| 언제 저장하나? | "저장"을 누르고 검사를 통과한 순간 Supabase에.<br>내 PC(브라우저)에는 로그인 세션만 저장 |
| 저장 중 새로고침하면? | 요청이 도착했으면 저장, 아니면 저장 안 됨.<br>버튼 잠금으로 두 번 저장은 막는다 |
| 응답이 안 오면? | 조회는 supabase-js가 3번 다시 시도(약 7초)<br>후 에러 화면 + 다시 시도 버튼 |
| 로그인이 풀리면? | 저장 시 "권한이 없습니다" 이유를 보여 주고,<br>보호 화면은 `/login`으로 |
| 남의 글을 주소로<br>직접 수정하려 하면? | 화면이 "내가 쓴 글만 수정할 수 있습니다",<br>요청을 보내도 DB(RLS)가 0줄만 바꾼다 |
| 데이터를 되돌리려면? | Supabase → Table Editor에서 직접 수정,<br>표 전체는 `schema.sql`을 다시 실행 |

### 19-4. 요구가 바뀌면 고칠 곳

| 바뀌는 요구 | 고칠 파일 |
| --- | --- |
| 분류 추가, 글자 수 제한 | `src/lib/constants.js`<br>(+ DB `check`는 `schema.sql`) |
| TIL에 "참고 링크" 칸 추가 | `schema.sql` 칸 추가, `tilApi.js` `COLUMNS`,<br>`validate.js`, `TilForm.jsx`, `TilDetailPage.jsx` |
| 한 번에 보여 줄 개수 | `constants.js` `PAGE_SIZE` |
| 에러 문구 | `lib/errors.js` (모든 화면에 반영) |
| Firebase로 바꾸기 | `lib/supabase.js`, `lib/tilApi.js`,<br>`context/AuthContext.jsx` (화면은 그대로) |
| 색, 간격 | `src/styles/global.css` `:root` |

파일별 책임 예시: `tilApi.js`는 데이터를 가져오기만 하고 화면을 모른다 / `useTils`는 언제 가져올지(의존성)와 상태만 / `TilListPage`는 조립만 / `StatusView`는 상태를 보고 무엇을 그릴지만 정한다.

### 19-5. 이 과제가 실제 분야와 이어지는 곳

| 이번에 만든 것 | 실무에서 부르는 이름 |
| --- | --- |
| `useTils` (loading/success/error) | React Query, SWR의 `useQuery` |
| `useForm` (values, errors, submitting) | React Hook Form, Formik |
| `AuthContext` | 인증 상태 관리<br>(Redux, Zustand도 같은 역할) |
| `FakeSupabase` (가짜 응답) | MSW(Mock Service Worker), 테스트 더블 |
| RLS (DB가 권한 판단) | 백엔드의 인가(Authorization) |
| Vercel 자동 배포 | CI/CD (push하면 자동 빌드·배포) |

### 19-6. AI-SW1-1(순수 JS)과 비교

| 하는 일 | AI-SW1-1 (손으로) | AI-SW1-2 (React) |
| --- | --- | --- |
| 상태 만들기 | `store.setState({ … })` | `useState`, `useForm` |
| 화면 다시 그리기 | `subscribe(render)`,<br>`innerHTML` 직접 | 상태가 바뀌면<br>React가 자동 |
| 목록 그리기 | `map(toCard).join('')`<br>+ `escapeHtml` | `items.map(til =>`<br>`<TilCard key=…>)`,<br>자동으로 안전 |
| 데이터 요청 시점 | 페이지 열 때 한 번 | `useEffect` 의존성이<br>바뀔 때마다 |
| 페이지 이동 | 한 페이지, 앵커 스크롤 | React Router 7개 주소 |
| 배포 | GitHub Pages<br>(파일 그대로) | Vercel (빌드 +<br>환경 변수 + rewrites) |

한계: 내용은 글자만(마크다운, 이미지 없음), 검색은 제목만, 이메일 인증을 꺼 두어 아무 이메일로나 가입할 수 있다(평가용 편의, 실제 서비스면 켠다).

## 20. 보안 유의사항

- 키 관리: Supabase 주소와 키는 `.env`(Git 제외)와 Vercel Environment Variables에만 둔다. `tests/static_check.py security`가 올라간 파일에 키 모양(`eyJ…`, `sb_publishable_…`, `service_role`)이 없는지 검사한다.
- anon(publishable) 키는 공개된다: 빌드 파일에 들어가 누구나 볼 수 있다. 그래서 보안은 RLS 규칙이 맡는다: 읽기는 누구나, 쓰기·수정·삭제는 로그인한 사람이 `auth.uid() = user_id`인 내 글만. `service_role` 키는 쓰지 않는다.
- XSS: React는 `{til.content}`를 글자로만 넣는다(`dangerouslySetInnerHTML` 안 씀).
- 로그 마스킹: `scripts/lib.sh`가 사용자 이름, 컴퓨터 이름, 홈 경로, Supabase 프로젝트 이름, 키를 가린다. 테스트 계정 비밀번호는 명령줄에 쓰지 않고 `.env`에서 직접 읽는다.
- `.gitignore`: `node_modules/`, `dist/`, `.env`, `.env.local`, `.venv/` 제외.
- 개인정보: 실명 대신 닉네임(Haha). 화면 캡처의 이메일은 가린다.

## 21. 출처 및 라이선스 유의사항

| 자료 | 출처 |
| --- | --- |
| React | react.dev (MIT) |
| React Router | reactrouter.com (MIT) |
| Supabase, supabase-js | supabase.com/docs (Apache 2.0, MIT) |
| Vite | vite.dev (MIT) |
| Vercel | vercel.com/docs |
| playwright | playwright.dev (Apache 2.0, 테스트 전용) |
| 미션 문서 | 코디세이 AI/SW 기초 미션 |

## 22. 기타

### 22-1. 커밋 규칙 (메시지와 커밋 단위)

| 규칙 | 내용 |
| --- | --- |
| 한 커밋 = 한 목적 | 기능 하나 (예: 상세 화면만) |
| 동작하는 상태로만 | 모든 커밋에서 `vite build` 성공을 확인<br>(부르는 파일이 그 커밋에 있는지) |
| 크기 기준 | 파일 1~5개, 200줄 안팎<br>(첫 커밋, 테스트는 예외) |
| 브랜치 | 기능마다 `feature/이름` → `main`에<br>`--no-ff` 병합 (그래프에 흔적) |

| 접두어 | 언제 | 실제 예 |
| --- | --- | --- |
| `Init` | 시작 | `Init: Vite + React 19 프로젝트 시작` |
| `Feat` | 기능 추가 | `Feat: 상세 화면 /tils/:id` |
| `Fix` | 버그 수정 | `Fix: 라우팅 테스트가 홈 카드 3장을`<br>`목록으로 잘못 셈` |
| `Perf` | 성능 | `Perf: 빌드 파일을 라이브러리별로 나누기` |
| `Test` | 검사 코드 | `Test: 진짜 Supabase 원격 CRUD와 RLS 확인` |
| `Chore` | 스크립트, 설정 | `Chore: Vercel 새로고침 대비 rewrites` |
| `Docs` | 문서, 로그 | `Docs: README와 환경 세팅 안내` |
| `Merge` | 브랜치 병합 | `Merge: feature/auth` |

브랜치 그래프와 접두어별 개수: 🤖 [12_git.md](docs/logs/12_git.md)

### 22-2. 참고 링크

- 환경 세팅: [docs/SETUP.md](docs/SETUP.md)
- 앞 과제: [E1-1](https://github.com/ilililililil4319/E1-1), [E1-2](https://github.com/ilililililil4319/E1-2), [E1-3](https://github.com/ilililililil4319/E1-3), [AI-SW1-1](https://github.com/ilililililil4319/AI-SW1-1)
- React 공식 문서(한국어): https://ko.react.dev/
- Supabase React 시작하기: https://supabase.com/docs/guides/getting-started/quickstarts/reactjs
- Supabase 변경 공지 (새 표는 GRANT 필요, 16-5장): https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
