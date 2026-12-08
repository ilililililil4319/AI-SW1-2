// ProtectedRoute — 로그인해야 들어갈 수 있는 화면을 감싼다 (보너스 3: 보호 라우트).
// 로그인 안 했으면 /login 으로 보내고, 로그인 뒤 원래 가려던 주소(from)로 돌아오게 기억한다.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Loading from '../ui/Loading.jsx';

export default function ProtectedRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading message="로그인 정보를 확인하는 중…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
