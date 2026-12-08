// Header — 모든 화면 위에 붙는 네비게이션. NavLink는 지금 주소와 같으면 active 표시
import { NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

export default function Header() {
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
        </div>
      </nav>
    </header>
  );
}
