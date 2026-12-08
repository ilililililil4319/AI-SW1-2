// TilNewPage ( /tils/new ) — 등록. 저장 성공 → 알림 → 상세 화면으로 이동 (로그인 필요)
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { createTil } from '../lib/tilApi.js';
import { cleanTil, todayString } from '../lib/validate.js';
import TilForm from '../components/til/TilForm.jsx';

export default function TilNewPage() {
  useDocumentTitle('새 TIL');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (values) => {
    const created = await createTil(cleanTil(values)); // 실패하면 TilForm이 에러를 화면에 보여 준다
    showToast('저장했습니다.');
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
      />
    </>
  );
}
