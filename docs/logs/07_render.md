# 7. 이벤트와 렌더링

- 실행 시각: 2026-12-12 19:53:50 KST
- 스크립트: `scripts/07_render.sh`


## 코드: 이벤트 → 상태

```text
$ grep -n -E 'handleFilterChange|setParams|onChange=|logState' src/pages/TilListPage.jsx src/components/til/FilterBar.jsx
src/pages/TilListPage.jsx:9:import { logState } from '../lib/debug.js';
src/pages/TilListPage.jsx:20:  const [params, setParams] = useSearchParams();
src/pages/TilListPage.jsx:27:  const handleFilterChange = useCallback(
src/pages/TilListPage.jsx:29:      logState(`filter.${name}`, value);
src/pages/TilListPage.jsx:30:      setParams(
src/pages/TilListPage.jsx:40:    [setParams],
src/pages/TilListPage.jsx:52:      <FilterBar search={search} category={category} sort={sort} onChange={handleFilterChange} />
src/components/til/FilterBar.jsx:11:      <Input label="제목 검색" name="search" type="search" placeholder="예) useEffect" value={search} onChange={handle} />
src/components/til/FilterBar.jsx:12:      <Select label="분류" name="category" value={category} onChange={handle} options={CATEGORIES} placeholder="전체" />
src/components/til/FilterBar.jsx:13:      <Select label="정렬" name="sort" value={sort} onChange={handle} options={SORTS} />
```

```text
$ grep -n -E 'preview|values\.' src/components/til/TilForm.jsx
32:        <Input label="제목 *" placeholder="예) useEffect 의존성 배열" maxLength={LIMITS.titleMax + 20} hint={`${values.title.trim().length} / ${LIMITS.titleMax}자`} {...field('title')} />
37:        <Textarea label="내용 *" placeholder="오늘 배운 것을 내 말로 적어 보세요." hint={`${values.content.trim().length} / ${LIMITS.contentMax}자`} {...field('content')} />
50:      <aside className="preview" aria-label="미리보기">
51:        <p className="preview-label">미리보기</p>
52:        <Card className="preview-card">
54:            {values.category ? <CategoryBadge category={values.category} /> : <span className="muted">분류 없음</span>}
55:            <span>{formatDate(values.learned_on)}</span>
57:          <h3 className="preview-title">{values.title.trim() || '제목을 입력하면 여기에 보여요'}</h3>
58:          <p className="preview-content">{values.content || '내용을 입력하면 여기에 보여요'}</p>
```

```text
$ grep -n -E 'showToast|setToasts|setTimeout' src/context/ToastContext.jsx src/pages/TilNewPage.jsx
src/context/ToastContext.jsx:2:// 저장 성공 → showToast() → toasts 상태 변경 → 화면 오른쪽 아래에 알림이 그려진다.
src/context/ToastContext.jsx:11:  const [toasts, setToasts] = useState([]);
src/context/ToastContext.jsx:14:    setToasts((prev) => prev.filter((toast) => toast.id !== id));
src/context/ToastContext.jsx:17:  const showToast = useCallback(
src/context/ToastContext.jsx:20:      setToasts((prev) => [...prev, { id, message, type }]);
src/context/ToastContext.jsx:22:      setTimeout(() => removeToast(id), 3000); // 3초 뒤 자동으로 사라짐
src/context/ToastContext.jsx:27:  const value = useMemo(() => ({ showToast }), [showToast]);
src/pages/TilNewPage.jsx:12:  const { showToast } = useToast();
src/pages/TilNewPage.jsx:16:    showToast('저장했습니다.');
```


## 브라우저: ① 필터 → 목록 ② 입력 → 미리보기 ③ 저장 → 알림 ④ 로그아웃 → 메뉴

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py render

[이벤트 → 상태 변경 → 렌더링 변화 (3군데 이상)]
✅ ① 필터 변경 → 목록 변경: 8장 → 1장
✅    [state] filter.category = "Git" 로그
✅    주소에도 저장 (?category=Git)
✅    서버에 category=eq.Git 조건으로 다시 요청
✅    새로고침해도 필터 유지
✅    검색어 5글자 입력 → 요청은 1번 (useDebounce 300ms)  (1)
✅    정렬 변경 → 오래된 순  (예시 TIL 1)
✅ ② 입력값 변경 → 미리보기 변경 (제목, 분류, 내용)
✅    글자 수 표시도 함께 (8 / 5000자, 줄바꿈 포함)
✅ ③ 저장 성공 → 알림 표시 '저장했습니다.'
✅    [state] toast 로그
✅    3초 뒤 알림 사라짐
✅ ④ 로그아웃 → 헤더 메뉴 변경 (내 정보 → 로그인)

[결과] 13/13 통과
```


## 결과

- 확인 통과: 13개, 실패: 0개
