# 4. 상태 관리 + 로딩/에러/빈 상태

- 실행 시각: 2026-12-12 19:49:03 KST
- 스크립트: `scripts/04_state.sh`


## 커스텀 훅 (데이터 조회 흐름을 훅으로 분리)

```text
$ grep -n -E '^export function|useEffect\(|\], *\[|\}, \[' src/hooks/useTils.js src/hooks/useTil.js src/hooks/useForm.js src/hooks/useDebounce.js
src/hooks/useTils.js:9:export function useTils({ category = '', search = '', sort = 'newest', userId = '', limit = PAGE_SIZE } = {}) {
src/hooks/useTils.js:14:  useEffect(() => {
src/hooks/useTils.js:36:  }, [category, search, sort, userId, limit, reloadKey]);
src/hooks/useTils.js:51:  }, [category, search, sort, userId, limit, state.items.length]);
src/hooks/useTil.js:6:export function useTil(id) {
src/hooks/useTil.js:10:  useEffect(() => {
src/hooks/useTil.js:28:  }, [id, reloadKey]); // id가 바뀌면(다른 글로 이동) 다시 불러온다
src/hooks/useForm.js:6:export function useForm({ initialValues, validate, onSubmit, name = 'form' }) {
src/hooks/useForm.js:33:  }, []);
src/hooks/useDebounce.js:5:export function useDebounce(value, delay) {
src/hooks/useDebounce.js:7:  useEffect(() => {
src/hooks/useDebounce.js:10:  }, [value, delay]);
```


## 규칙 검사

```text
$ python3 tests/static_check.py state
[4. 상태 관리]
✅ 커스텀 훅 5개  (useDebounce, useDocumentTitle, useForm, useTil, useTils)
✅ 데이터 조회 흐름을 훅으로: useTils(), useTil(id)
✅ useEffect 의존성 배열에 조건(분류, 검색, 정렬)
✅ 늦게 온 옛 응답 무시 (ignore + cleanup)
✅ 폼 입력 상태 controlled input (value + onChange)
✅ 로딩/에러 상태 이름 통일: 'loading' | 'success' | 'error'
✅ 전역 상태 Context 2개 (로그인, 알림)  (AuthContext.jsx, ToastContext.jsx)

[결과] 7/7 통과
```


## 순수 함수 단위 테스트 (검사, 글자 모양, 오류 문구)

```text
$ npm run -s test:unit 2>&1 | grep -E '^# (tests|pass|fail)|^not ok'
# tests 14
# pass 14
# fail 0
```


## 브라우저: 상태 변화 로그 ([state] …)

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py state

[상태 관리: 입력 상태(controlled), 목록/상세 상태, 로딩/에러 상태, 커스텀 훅]
✅ controlled input: 입력값 = 상태값 (화면에 그대로)
✅ [state] form.title 로그가 글자마다 남음 (u→us→…→useState)  (8)
✅ 같은 상태로 미리보기와 글자 수가 함께 바뀜
✅ useTils 커스텀 훅: loading → success, 개수 로그  (['[state] list.status = "loading"', '[state] list.status = "success"', '[state] list.items = "5개 / 전체 5개"'])
✅ useTil(id) 커스텀 훅: detail.status loading → success
✅ 로딩 상태: 응답 전 스피너 '불러오는 중…'
✅ 에러 상태: 실패하면 스피너 → 에러 화면

[결과] 7/7 통과
```


## 브라우저: 모든 화면에서 같은 로딩/에러/빈 상태

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py status

[로딩/에러/빈 상태: 모든 핵심 화면에서 같은 컴포넌트(StatusView)]
✅ 홈 로딩: 스피너 + '불러오는 중…'
✅ 홈 에러: '요청에 실패했습니다. 다시 시도하세요.' + 다시 시도 버튼
✅ 홈 다시 시도 → 새 요청 → 성공 화면
✅ 목록 로딩: 스피너 + '불러오는 중…'
✅ 목록 에러: '요청에 실패했습니다. 다시 시도하세요.' + 다시 시도 버튼
✅ 목록 다시 시도 → 새 요청 → 성공 화면
✅ 상세 로딩: 스피너 + '불러오는 중…'
✅ 상세 에러: '요청에 실패했습니다. 다시 시도하세요.' + 다시 시도 버튼
✅ 상세 다시 시도 → 새 요청 → 성공 화면
✅ 홈 빈 상태: '표시할 데이터가 없습니다.'
✅ 목록 빈 상태: '표시할 데이터가 없습니다.'
✅ 내 정보 빈 상태 (내 글 0개)
✅ 인터넷 끊김: 같은 에러 화면 + 이유
✅   조회(GET)는 supabase-js가 자동 재시도 후 에러 (요청 4번, 약 7초)  (요청 4번, 7.4초)
✅ 세 화면 에러 UI가 똑같은 구조  ({'/': 'state state-error|4', '/tils': 'state state-error|4', '/tils/1': 'state state-error|4'})

[결과] 15/15 통과
```


## 결과

- 확인 통과: 29개, 실패: 0개
