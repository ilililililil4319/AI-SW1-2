// TilNewPage ( /tils/new ) — 등록. 저장 성공 → (고른 첨부 파일 올리기) → 알림 → 상세 화면으로 이동 (로그인 필요)
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { createTil } from '../lib/tilApi.js';
import { uploadMany } from '../lib/fileApi.js';
import { fileResultMessage } from '../lib/fileRules.js';
import { useAuth } from '../context/AuthContext.jsx';
import { cleanTil, todayString } from '../lib/validate.js';
import TilForm from '../components/til/TilForm.jsx';

export default function TilNewPage() {
  useDocumentTitle('새 TIL');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const handleSubmit = async (values, files, onProgress) => {
    const created = await createTil(cleanTil(values)); // 실패하면 TilForm이 에러를 화면에 보여 준다
    // 글 번호가 생겼으니 고른 파일을 그 글에 올린다 (파일이 실패해도 글은 이미 저장됨)
    const { added, failed } = await uploadMany({ tilId: created.id, userId: user.id, files, onProgress });
    showToast(...fileResultMessage('저장했습니다.', added, failed));
    navigate(`/tils/${created.id}`);
  };

  return (
    <>
      <h1>새 TIL 쓰기</h1>
      <TilForm
        initialValues={{ title: '', content: '', category: '', learned_on: todayString() }}
        onSubmit={handleSubmit}
        submitLabel="저장"
        onCancel={() => navigate('/tils')}
        withFiles
      />
    </>
  );
}

