// App — 주소(라우트)와 페이지를 짝짓는 곳. 공통 틀(Layout) 안에 페이지가 들어간다.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import TilListPage from './pages/TilListPage.jsx';
import TilDetailPage from './pages/TilDetailPage.jsx';
import TilNewPage from './pages/TilNewPage.jsx';
import TilEditPage from './pages/TilEditPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/tils" element={<TilListPage />} />
        <Route path="/tils/:id" element={<TilDetailPage />} />
        {/* 로그인해야 들어갈 수 있는 화면 */}
        <Route element={<ProtectedRoute />}>
          <Route path="/tils/new" element={<TilNewPage />} />
          <Route path="/tils/:id/edit" element={<TilEditPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
