// ToastContext — "저장했습니다" 같은 알림을 어느 화면에서든 띄우는 전역 상태.
// 저장 성공 → showToast() → toasts 상태 변경 → 화면 오른쪽 아래에 알림이 그려진다.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Toast from '../components/ui/Toast.jsx';
import { logState } from '../lib/debug.js';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = nextId++;
      setToasts((prev) => [...prev, { id, message, type }]);
      logState('toast', message);
      setTimeout(() => removeToast(id), 3000); // 3초 뒤 자동으로 사라짐
    },
    [removeToast],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast는 ToastProvider 안에서만 쓸 수 있습니다.');
  return context;
}
