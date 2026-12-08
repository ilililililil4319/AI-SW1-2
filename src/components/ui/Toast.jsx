// Toast — 알림 목록을 그리는 UI. 상태(toasts)는 ToastContext가 들고 있고, 여기는 그리기만 한다.
export default function Toast({ toasts, onClose }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
          <span>{toast.message}</span>
          <button type="button" className="toast-close" aria-label="알림 닫기" onClick={() => onClose(toast.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
