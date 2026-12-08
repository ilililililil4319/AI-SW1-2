// App — 주소(라우트)와 페이지를 짝짓는 곳. 공통 틀(Layout) 안에 페이지가 들어간다.
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import TilListPage from './pages/TilListPage.jsx';
import TilDetailPage from './pages/TilDetailPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tils" element={<TilListPage />} />
        <Route path="/tils/:id" element={<TilDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
