// ErrorState — 요청 실패 화면. props: error(이유), onRetry(있으면 "다시 시도" 버튼), title
import Button from './Button.jsx';
import { MESSAGES } from '../../lib/constants.js';

export default function ErrorState({ error, onRetry, title = MESSAGES.failed }) {
  return (
    <div className="state state-error" role="alert">
      <p className="state-icon" aria-hidden="true">⚠️</p>
      <p className="state-title">{title}</p>
      {error?.message && <p className="state-reason">{error.message}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
