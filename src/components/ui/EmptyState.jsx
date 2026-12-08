// EmptyState — 데이터가 0개일 때. props: message, children(아래에 놓을 버튼 등)
import { MESSAGES } from '../../lib/constants.js';

export default function EmptyState({ message = MESSAGES.empty, children }) {
  return (
    <div className="state state-empty">
      <p className="state-icon" aria-hidden="true">📭</p>
      <p className="state-title">{message}</p>
      {children}
    </div>
  );
}
