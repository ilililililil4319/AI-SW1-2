// TilEditPage ( /tils/:id/edit ) — 수정. 기존 글을 불러와 폼에 채우고, 저장하면(+ 새로 고른 첨부 올리기) 상세로 (로그인 + 내 글만)
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTil } from '../hooks/useTil.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { updateTil } from '../lib/tilApi.js';
import { uploadMany } from '../lib/fileApi.js';
import { fileResultMessage } from '../lib/fileRules.js';
import { cleanTil } from '../lib/validate.js';
import StatusView from '../components/ui/StatusView.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import TilForm from '../components/til/TilForm.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function TilEditPage() {
  const { id } = useParams();
  const { status, til, error, reload } = useTil(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  useDocumentTitle('TIL 수정');

  if (status === 'error' && error.kind === 'notfound') return <NotFoundPage message={error.message} />;

  const handleSubmit = async (values, files, onProgress) => {
    await updateTil(til.id, cleanTil(values));
    const { added, failed } = await uploadMany({ tilId: til.id, userId: user.id, files, onProgress });
    showToast(...fileResultMessage('수정했습니다.', added, failed));
    navigate(`/tils/${til.id}`, { replace: true }); // 뒤로 가기로 수정 화면에 다시 오지 않게
  };

  return (
    <>
      <p className="back"><Link to={`/tils/${id}`}>← 상세로</Link></p>
      <h1>TIL 수정</h1>
      <StatusView status={status} error={error} onRetry={reload}>
        {til && til.user_id !== user.id ? (
          <ErrorState title="내가 쓴 글만 수정할 수 있습니다." />
        ) : (
          til && (
            <TilForm
              key={til.id} // 다른 글로 바뀌면 폼을 새로 만든다
              initialValues={{ title: til.title, content: til.content, category: til.category, learned_on: til.learned_on }}
              onSubmit={handleSubmit}
              submitLabel="수정 저장"
              onCancel={() => navigate(`/tils/${til.id}`)}
              withFiles
            />
          )
        )}
      </StatusView>
    </>
  );
}
