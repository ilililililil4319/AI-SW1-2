// useTil — 상세 화면용: 주소의 id로 TIL 한 개를 불러오는 커스텀 훅
import { useCallback, useEffect, useState } from 'react';
import { fetchTil } from '../lib/tilApi.js';
import { logState } from '../lib/debug.js';

export function useTil(id) {
  const [state, setState] = useState({ status: 'loading', til: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ status: 'loading', til: null, error: null });
    logState('detail.status', 'loading');
    fetchTil(id)
      .then((til) => {
        if (ignore) return;
        setState({ status: 'success', til, error: null });
        logState('detail.status', `success (id ${til.id})`);
      })
      .catch((error) => {
        if (ignore) return;
        setState({ status: 'error', til: null, error });
        logState('detail.status', `error (${error.kind})`);
      });
    return () => {
      ignore = true;
    };
  }, [id, reloadKey]); // id가 바뀌면(다른 글로 이동) 다시 불러온다

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  return { ...state, reload };
}
