// NotFoundPage ( * ) — 없는 주소. 상세에서 없는 id일 때도 이 화면을 다시 쓴다(props: message)
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function NotFoundPage({ message = '주소를 다시 확인해 주세요.' }) {
  useDocumentTitle('페이지를 찾을 수 없음');
  return (
    <section className="not-found">
      <p className="not-found-code">404</p>
      <h1>페이지를 찾을 수 없습니다</h1>
      <EmptyState message={message}>
        <Link className="btn btn-primary" to="/">홈으로</Link>{' '}
        <Link className="btn btn-secondary" to="/tils">TIL 목록</Link>
      </EmptyState>
    </section>
  );
}
