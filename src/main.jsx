// main.jsx — 시작점: index.html의 <div id="root"> 안에 React 앱을 그린다.
// 환경 변수(Supabase 주소, 키)가 빠졌으면 앱 대신 안내 화면을 그린다.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { missingEnv } from './lib/supabase.js';
import App from './App.jsx';
import ConfigErrorPage from './pages/ConfigErrorPage.jsx';
import './styles/global.css';

const root = createRoot(document.getElementById('root'));

if (missingEnv.length > 0) {
  root.render(<ConfigErrorPage missing={missingEnv} />);
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
