// TilDetailPage ( /tils/:id ) — 상세 보기
import { Link, useParams } from 'react-router-dom';
import { useTil } from '../hooks/useTil.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate } from '../lib/format.js';
import StatusView from '../components/ui/StatusView.jsx';
import Card from '../components/ui/Card.jsx';
import CategoryBadge from '../components/til/CategoryBadge.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function TilDetailPage() {
  const { id } = useParams(); // 주소 /tils/123 의 123
  const { status, til, error, reload } = useTil(id);
  useDocumentTitle(til?.title ?? 'TIL 상세');

  if (status === 'error' && error.kind === 'notfound') return <NotFoundPage message={error.message} />;

  return (
    <>
      <p className="back"><Link to="/tils">← 목록으로</Link></p>
      <StatusView status={status} error={error} onRetry={reload}>
        {til && (
          <Card className="detail">
            <div className="til-card-top">
              <CategoryBadge category={til.category} />
              <time dateTime={til.learned_on}>{formatDate(til.learned_on)}에 배움</time>
            </div>
            <h1 className="detail-title">{til.title}</h1>
            <div className="detail-content">{til.content}</div>
            <p className="muted detail-meta">
              {til.updated_at ? `수정 ${formatDate(til.updated_at)}` : `작성 ${formatDate(til.created_at)}`}
            </p>
          </Card>
        )}
      </StatusView>
    </>
  );
}
