// useTils — 목록 데이터를 불러오는 커스텀 훅.
// 조건(분류·검색·정렬)이 바뀌면 useEffect가 다시 실행되어 처음부터 다시 불러온다.
// 돌려주는 것: status('loading' | 'success' | 'error'), items, total, error, reload, loadMore …
import { useCallback, useEffect, useState } from 'react';
import { fetchTils } from '../lib/tilApi.js';
import { PAGE_SIZE } from '../lib/constants.js';
import { logState } from '../lib/debug.js';

export function useTils({ category = '', search = '', sort = 'newest', userId = '', limit = PAGE_SIZE } = {}) {
  const [state, setState] = useState({ status: 'loading', items: [], total: 0, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [more, setMore] = useState({ loading: false, error: null });

  useEffect(() => {
    let ignore = false; // 늦게 도착한 옛 응답이 새 결과를 덮어쓰지 않게
    setState((prev) => ({ ...prev, status: 'loading', error: null }));
    setMore({ loading: false, error: null });
    logState('list.status', 'loading');

    fetchTils({ category, search, sort, userId, offset: 0, limit })
      .then(({ items, total }) => {
        if (ignore) return;
        setState({ status: 'success', items, total, error: null });
        logState('list.status', 'success');
        logState('list.items', `${items.length}개 / 전체 ${total}개`);
      })
      .catch((error) => {
        if (ignore) return;
        setState({ status: 'error', items: [], total: 0, error });
        logState('list.status', `error (${error.kind})`);
      });

    return () => {
      ignore = true; // 조건이 바뀌거나 화면을 떠나면 이전 요청 결과는 버린다
    };
  }, [category, search, sort, userId, limit, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // "더 보기": 지금까지 받은 개수(offset) 다음부터 limit개를 더 받아 뒤에 붙인다
  const loadMore = useCallback(async () => {
    setMore({ loading: true, error: null });
    try {
      const { items, total } = await fetchTils({ category, search, sort, userId, offset: state.items.length, limit });
      setState((prev) => ({ ...prev, items: [...prev.items, ...items], total }));
      setMore({ loading: false, error: null });
      logState('list.items', `${state.items.length + items.length}개 / 전체 ${total}개 (더 보기)`);
    } catch (error) {
      setMore({ loading: false, error });
    }
  }, [category, search, sort, userId, limit, state.items.length]);

  return {
    ...state,
    hasMore: state.status === 'success' && state.items.length < state.total,
    loadingMore: more.loading,
    moreError: more.error,
    reload,
    loadMore,
  };
}
