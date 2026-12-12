# 커밋과 브랜치 기록

- 실행 시각: 2026-12-12 19:56:52 KST
- 스크립트: `scripts/12_git.sh`


## 브랜치 그래프 (기능 브랜치 → main 병합)

```text
$ git log --graph --oneline --all -n 60
* 8b398a9 Fix: 보안 검사가 README의 설명 글(service_role)을 키로 오인 → 진짜 키 모양만 찾기
* a499171 Fix: 원격 확인에서 206 응답과 GRANT 401 거부를 정상으로, run_all 이어서 실행
* 928817f Docs: 직접 실행 화면 10장, 배포 주소, 오류 16-5·16-6
* fa8b15b Fix: 오류 이유에 HTTP 상태 번호 반영 (키가 틀리면 환경 변수 안내)
* cc3e09c Fix: 새 Supabase 프로젝트에서 표 접근이 막힘 → schema.sql에 GRANT 추가
* ca11cf3 Docs: README, SETUP에서 굵게(**) 표시 제거
* e016d57 Docs: README 22장과 환경 세팅 안내
* 5ac58af Feat: 분류에 올인원교육, 창업특강, 독서 추가
* 45c2f86 Fix: 라우팅 테스트가 홈 카드 3장을 목록으로 잘못 셈 → 주소와 5장을 기다림
* 2af9606 Chore: Vercel 새로고침 대비 rewrites
* a1e3000 Perf: 빌드 파일을 라이브러리별로 나누기
*   2f3e71f Merge: test/e2e
|\  
| * da66c8b Chore: 실습 스크립트와 자동 기록 (scripts/)
| * a25e029 Test: 진짜 Supabase 원격 CRUD와 RLS 확인
| * e556af6 Test: 정적 검사와 가짜 Supabase 브라우저 테스트
|/  
*   8139e55 Merge: feature/crud-form
|\  
| * d3e5528 Test: 폼 검사, 글자 모양 단위 테스트
| * b4d91c4 Feat: 상세 화면에 수정/삭제 (내 글만, 삭제 확인)
| * a56de6e Feat: TIL 등록/수정 폼 (필수값 검사, 제출 중, 미리보기)
|/  
*   e56e735 Merge: feature/auth
|\  
| * 24a9fb5 Feat: 로그인/회원가입, 보호 라우트, 내 정보 화면
| * 107b16b Feat: 로그인 전역 상태(AuthContext)와 알림(ToastContext)
|/  
*   1c6b4dc Merge: feature/routing
|\  
| * f58f742 Feat: 상세 화면 /tils/:id
| * a0a35a7 Feat: 공통 레이아웃과 라우팅, 홈/목록/Not Found 화면
|/  
*   72e832c Merge: feature/supabase-data
|\  
| * d0f1e92 Feat: 조회 커스텀 훅 useTils, useTil, useDebounce
| * de734c1 Feat: TIL CRUD 요청 함수 (tilApi)와 오류 이유 변환
| * 04be2d9 Feat: Supabase 연결과 환경 변수 안내 화면, 표(schema.sql)
|/  
*   72091e6 Merge: feature/ui-components
|\  
| * ea593ac Feat: 로딩/에러/빈 상태 컴포넌트와 StatusView
| * d74e9c8 Feat: 기본 UI 컴포넌트 (Button, Input, Select, Textarea, Card, Tabs)
|/  
* 50756e7 Init: Vite + React 19 프로젝트 시작
```


## 커밋 접두어별 개수

```text
$ git log --format=%s | sed -E 's/:.*//' | sort | uniq -c | sort -rn
     12 Feat
      6 Merge
      5 Fix
      3 Test
      3 Docs
      2 Chore
      1 Perf
      1 Init
```


## 커밋마다 바뀐 파일 수 (한 커밋 = 한 목적)

```text
$ git log --no-merges --format='%h %s' --shortstat -n 40 | paste - - - | sed -E 's/ +/ /g' | cut -c1-120
8b398a9 Fix: 보안 검사가 README의 설명 글(service_role)을 키로 오인 → 진짜 키 모양만 찾기		 1 file changed, 7 insertions(+), 3 deletions(-)
a499171 Fix: 원격 확인에서 206 응답과 GRANT 401 거부를 정상으로, run_all 이어서 실행		 2 files changed, 16 insertions(+), 4 deletions(-)
928817f Docs: 직접 실행 화면 10장, 배포 주소, 오류 16-5·16-6		 12 files changed, 28 insertions(+), 5 deletions(-)
fa8b15b Fix: 오류 이유에 HTTP 상태 번호 반영 (키가 틀리면 환경 변수 안내)		 3 files changed, 22 insertions(+), 10 deletions(-)
cc3e09c Fix: 새 Supabase 프로젝트에서 표 접근이 막힘 → schema.sql에 GRANT 추가		 4 files changed, 23 insertions(+), 3 deletions(-)
ca11cf3 Docs: README, SETUP에서 굵게(**) 표시 제거		 2 files changed, 69 insertions(+), 69 deletions(-)
e016d57 Docs: README 22장과 환경 세팅 안내		 4 files changed, 953 insertions(+)
5ac58af Feat: 분류에 올인원교육, 창업특강, 독서 추가		 4 files changed, 8 insertions(+), 4 deletions(-)
45c2f86 Fix: 라우팅 테스트가 홈 카드 3장을 목록으로 잘못 셈 → 주소와 5장을 기다림		 1 file changed, 2 insertions(+), 1 deletion(-)
2af9606 Chore: Vercel 새로고침 대비 rewrites		 1 file changed, 3 insertions(+)
a1e3000 Perf: 빌드 파일을 라이브러리별로 나누기		 1 file changed, 11 insertions(+)
da66c8b Chore: 실습 스크립트와 자동 기록 (scripts/)		 16 files changed, 473 insertions(+)
a25e029 Test: 진짜 Supabase 원격 CRUD와 RLS 확인		 1 file changed, 122 insertions(+)
e556af6 Test: 정적 검사와 가짜 Supabase 브라우저 테스트		 2 files changed, 934 insertions(+)
d3e5528 Test: 폼 검사, 글자 모양 단위 테스트		 2 files changed, 84 insertions(+)
b4d91c4 Feat: 상세 화면에 수정/삭제 (내 글만, 삭제 확인)		 1 file changed, 36 insertions(+), 2 deletions(-)
a56de6e Feat: TIL 등록/수정 폼 (필수값 검사, 제출 중, 미리보기)		 5 files changed, 152 insertions(+)
24a9fb5 Feat: 로그인/회원가입, 보호 라우트, 내 정보 화면		 7 files changed, 291 insertions(+), 1 deletion(-)
107b16b Feat: 로그인 전역 상태(AuthContext)와 알림(ToastContext)		 3 files changed, 105 insertions(+), 2 deletions(-)
f58f742 Feat: 상세 화면 /tils/:id		 2 files changed, 40 insertions(+)
a0a35a7 Feat: 공통 레이아웃과 라우팅, 홈/목록/Not Found 화면		 12 files changed, 259 insertions(+), 9 deletions(-)
d0f1e92 Feat: 조회 커스텀 훅 useTils, useTil, useDebounce		 4 files changed, 113 insertions(+)
de734c1 Feat: TIL CRUD 요청 함수 (tilApi)와 오류 이유 변환		 3 files changed, 122 insertions(+)
04be2d9 Feat: Supabase 연결과 환경 변수 안내 화면, 표(schema.sql)		 5 files changed, 142 insertions(+), 5 deletions(-)
ea593ac Feat: 로딩/에러/빈 상태 컴포넌트와 StatusView		 6 files changed, 93 insertions(+)
d74e9c8 Feat: 기본 UI 컴포넌트 (Button, Input, Select, Textarea, Card, Tabs)		 8 files changed, 125 insertions(+)
50756e7 Init: Vite + React 19 프로젝트 시작		 10 files changed, 2225 insertions(+)
```


## 작성자 (내 이름, 이메일 하나)

```text
$ git log --format='%an <%ae>' | sort | uniq -c
     33 ilililililil4319 <jlhk722@naver.com>
```

- ✅ 작성자 이메일이 하나로 통일
- ✅ 병합 커밋 있음 (브랜치 사용)

## 결과

- 확인 통과: 2개, 실패: 0개
