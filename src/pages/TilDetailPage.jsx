// TilDetailPage ( /tils/:id ) — 상세 보기 + (내 글이면) 수정/삭제와 첨부 자료
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTil } from '../hooks/useTil.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { deleteTil } from '../lib/tilApi.js';
import { removeTilFiles } from '../lib/fileApi.js';
import { formatDate } from '../lib/format.js';
import StatusView from '../components/ui/StatusView.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmButton from '../components/ui/ConfirmButton.jsx';
import CategoryBadge from '../components/til/CategoryBadge.jsx';
import TilFiles from '../components/til/TilFiles.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function TilDetailPage() {
  const { id } = useParams(); // 주소 /tils/123 의 123
  const { status, til, error, reload } = useTil(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  useDocumentTitle(til?.title ?? 'TIL 상세');

  if (status === 'error' && error.kind === 'notfound') return <NotFoundPage message={error.message} />;

  const isMine = Boolean(user && til && til.user_id === user.id);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      // 첨부 파일을 창고에서 먼저 지운다 (첨부 기능 설정 전이거나 실패해도 글 삭제는 계속)
      await removeTilFiles(til.id).catch(() => 0);
      await deleteTil(til.id);
      showToast('삭제했습니다.');
      navigate('/tils', { replace: true }); // 삭제 후 목록으로 (뒤로 가기로 지운 글에 돌아오지 않게 replace)
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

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
              {isMine && ' · 내가 쓴 글'}
            </p>
            {deleteError && <div className="form-banner" role="alert"><strong>삭제하지 못했습니다.</strong> {deleteError}</div>}
            {isMine && (
              <div className="detail-actions">
                <Link className="btn btn-secondary" to={`/tils/${til.id}/edit`}>수정</Link>
                <ConfirmButton label="삭제" question="정말 삭제할까요?" confirmLabel="삭제하기" loading={deleting} onConfirm={handleDelete} />
              </div>
            )}
            {!user && <p className="muted">로그인하면 내가 쓴 글을 수정·삭제할 수 있어요.</p>}
          </Card>
        )}
        {til && isMine && (
          <Card as="div" className="detail-files">
            <TilFiles tilId={til.id} userId={user.id} />
          </Card>
        )}
      </StatusView>
    </>
  );
}
