// Header — 모든 화면 위에 붙는 네비게이션. NavLink는 지금 주소와 같으면 active 표시
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Button from '../ui/Button.jsx';

const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

export default function Header() {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    showToast('로그아웃했습니다.');
    navigate('/');
  };

  return (
    <header className="header">
      <nav className="nav container" aria-label="주요 메뉴">
        <NavLink to="/" className="logo" end>
          📘 Haha의 TIL
        </NavLink>
        <div className="nav-links">
          <NavLink to="/tils" className={linkClass} end>
            TIL 목록
          </NavLink>
          <NavLink to="/tils/new" className={linkClass}>
            새 TIL
          </NavLink>
          {user ? (
            <>
              <NavLink to="/profile" className={linkClass}>
                내 정보
              </NavLink>
              <Button variant="ghost" onClick={handleSignOut}>
                로그아웃
              </Button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass}>
              로그인
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}
