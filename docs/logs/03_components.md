# 3. 컴포넌트 설계

- 실행 시각: 2026-12-12 19:49:01 KST
- 스크립트: `scripts/03_components.sh`


## 재사용 컴포넌트와 props (자동으로 읽어서 표로)

```text
$ python3 tests/static_check.py components
[3. 컴포넌트 설계]
   - components/ui/Button.jsx: props variant, loading, disabled, children, type
   - components/ui/Card.jsx: props as: Tag, className, children
   - components/ui/ConfirmButton.jsx: props label, question, confirmLabel, onConfirm, loading
   - components/ui/EmptyState.jsx: props message, children
   - components/ui/ErrorState.jsx: props error, onRetry, title
   - components/ui/Field.jsx: props id, label, error, hint, children
   - components/ui/Input.jsx: props label, error, hint
   - components/ui/Loading.jsx: props message
   - components/ui/Select.jsx: props label, error, hint, options, placeholder
   - components/ui/StatusView.jsx: props status, error, onRetry, isEmpty, emptyMessage, emptyAction, loadingMessage, children
   - components/ui/Tabs.jsx: props items, value, onChange, label
   - components/ui/Textarea.jsx: props label, error, hint, rows
   - components/ui/Toast.jsx: props toasts, onClose
   - components/til/CategoryBadge.jsx: props category
   - components/til/FilterBar.jsx: props search, category, sort, onChange
   - components/til/TilCard.jsx: props til
   - components/til/TilForm.jsx: props initialValues, onSubmit, submitLabel, onCancel
   - components/til/TilList.jsx: props items
✅ 재사용 컴포넌트 18개가 prop을 1개 이상 받음 (8개 이상)
✅ 페이지에는 input/select/textarea/button을 직접 쓰지 않음 (UI는 components/)  (없음)
✅ 페이지는 Supabase를 직접 부르지 않음 (lib/tilApi.js, context를 거침)  (없음)
✅ 로딩/에러/빈 상태: 데이터를 불러오는 5개 화면 모두 StatusView 하나로  ({'HomePage.jsx': True, 'ProfilePage.jsx': True, 'TilDetailPage.jsx': True, 'TilEditPage.jsx': True, 'TilListPage.jsx': True})
✅ 페이지가 스피너를 따로 만들지 않음  (없음)

[결과] 5/5 통과
```


## 같은 컴포넌트를 여러 페이지가 씀 (사용 횟수)

```text
$ for c in Button Input Select Card StatusView TilList TilForm EmptyState; do printf '%-12s %s개 파일\n' $c $(grep -rl "import $c " src/pages src/components | wc -l); done
Button       7개 파일
Input        3개 파일
Select       2개 파일
Card         5개 파일
StatusView   5개 파일
TilList      3개 파일
TilForm      2개 파일
EmptyState   2개 파일
```


## 브라우저: props에 따라 다르게 보이는지

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py components

[컴포넌트: 같은 컴포넌트가 props에 따라 다르게 보임]
✅ Button: variant prop → primary(저장) / ghost(취소)  (['btn btn-primary', 'btn btn-ghost'])
✅ Input/Select/Textarea: label prop → 라벨 4개
✅ Input: error prop → 빨간 테두리 + 문구
✅ Input: hint prop → 글자 수 표시
✅ CategoryBadge: category prop → 분류마다 다른 색  ({'독서': 'badge badge-2', 'Git': 'badge badge-5', '창업특강': 'badge badge-1', '올인원교육': 'badge badge-0', 'React': 'badge badge-3'})
✅ TilCard: til prop → 제목, 날짜, 요약
✅ EmptyState: message prop → '조건에 맞는 TIL이 없습니다.'
✅ EmptyState: 기본 문구 '표시할 데이터가 없습니다.' + 버튼(children)

[결과] 8/8 통과
```


## 결과

- 확인 통과: 13개, 실패: 0개
