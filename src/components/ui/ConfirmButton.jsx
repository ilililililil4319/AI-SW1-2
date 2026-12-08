// ConfirmButton — 한 번 더 묻는 버튼 (삭제처럼 되돌릴 수 없는 일).
// 첫 클릭 → "정말 삭제할까요?" + [삭제] [취소], 두 번째 클릭에서 onConfirm 실행
import { useState } from 'react';
import Button from './Button.jsx';

export default function ConfirmButton({ label, question, confirmLabel, onConfirm, loading = false }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button variant="danger" onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <span className="confirm" role="group" aria-label={question}>
      <span className="confirm-question">{question}</span>
      <Button variant="danger" loading={loading} onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="ghost" disabled={loading} onClick={() => setAsking(false)}>
        취소
      </Button>
    </span>
  );
}
