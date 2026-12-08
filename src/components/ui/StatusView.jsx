// StatusView — 로딩/에러/빈 상태를 모든 화면에서 같은 방식으로 처리하는 문지기.
// status가 loading → <Loading>, error → <ErrorState>, 성공인데 비었으면 → <EmptyState>,
// 그 밖에는 children(진짜 내용)을 그린다. 페이지는 이 컴포넌트 하나만 쓰면 된다.
import Loading from './Loading.jsx';
import ErrorState from './ErrorState.jsx';
import EmptyState from './EmptyState.jsx';

export default function StatusView({ status, error, onRetry, isEmpty = false, emptyMessage, emptyAction, loadingMessage, children }) {
  if (status === 'loading') return <Loading message={loadingMessage} />;
  if (status === 'error') return <ErrorState error={error} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState message={emptyMessage}>{emptyAction}</EmptyState>;
  return children;
}
