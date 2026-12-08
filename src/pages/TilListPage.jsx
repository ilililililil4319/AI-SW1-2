// TilListPage ( /tils ) — 목록 + 검색/분류/정렬 + 더 보기
// 필터 값은 주소(?category=React&q=hook)에 저장 → 새로고침·뒤로 가기에도 유지된다.
import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTils } from '../hooks/useTils.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { SEARCH_DELAY } from '../lib/constants.js';
import { logState } from '../lib/debug.js';
import FilterBar from '../components/til/FilterBar.jsx';
import TilList from '../components/til/TilList.jsx';
import StatusView from '../components/ui/StatusView.jsx';
import Button from '../components/ui/Button.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';

const KEYS = { search: 'q', category: 'category', sort: 'sort' };

export default function TilListPage() {
  useDocumentTitle('TIL 목록');
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const debouncedSearch = useDebounce(search, SEARCH_DELAY);

  // 이벤트(고르기/입력) → 주소의 상태 변경 → useTils가 다시 불러옴 → 목록이 다시 그려짐
  const handleFilterChange = useCallback(
    (name, value) => {
      logState(`filter.${name}`, value);
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value && !(name === 'sort' && value === 'newest')) next.set(KEYS[name], value);
          else next.delete(KEYS[name]);
          return next;
        },
        { replace: name === 'search' }, // 글자마다 방문 기록이 쌓이지 않게
      );
    },
    [setParams],
  );

  const list = useTils({ category, search: debouncedSearch, sort });
  const filtered = Boolean(category || debouncedSearch);

  return (
    <>
      <div className="page-head">
        <h1>TIL 목록</h1>
        <Link className="btn btn-primary" to="/tils/new">+ 새 TIL</Link>
      </div>
      <FilterBar search={search} category={category} sort={sort} onChange={handleFilterChange} />
      {list.status === 'success' && (
        <p className="result-count" aria-live="polite">
          {filtered ? '조건에 맞는 TIL' : '전체 TIL'} {list.total}개 중 {list.items.length}개 표시
        </p>
      )}
      <StatusView
        status={list.status}
        error={list.error}
        onRetry={list.reload}
        isEmpty={list.items.length === 0}
        emptyMessage={filtered ? '조건에 맞는 TIL이 없습니다.' : undefined}
        emptyAction={!filtered && <Link className="btn btn-primary" to="/tils/new">첫 TIL 쓰기</Link>}
      >
        <TilList items={list.items} />
        {list.moreError && <ErrorState error={list.moreError} onRetry={list.loadMore} />}
        {list.hasMore && !list.moreError && (
          <div className="more">
            <Button variant="secondary" loading={list.loadingMore} onClick={list.loadMore}>
              더 보기 ({list.items.length} / {list.total})
            </Button>
          </div>
        )}
      </StatusView>
    </>
  );
}
