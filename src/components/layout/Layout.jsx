// Layout — 공통 틀: 헤더 + (주소에 맞는 페이지가 들어갈 자리 <Outlet />) + 푸터
import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

export default function Layout() {
  return (
    <div className="app">
      <Header />
      <main className="main container">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
