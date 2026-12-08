// main.jsx — 시작점: index.html의 <div id="root"> 안에 React 앱을 그린다.
// 바깥부터: 주소 관리(BrowserRouter) → 알림(Toast) → 로그인(Auth) → App
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { missingEnv } from './lib/supabase.js';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import App from './App.jsx';
import ConfigErrorPage from './pages/ConfigErrorPage.jsx';
import './styles/global.css';

const root = createRoot(document.getElementById('root'));

if (missingEnv.length > 0) {
  root.render(<ConfigErrorPage missing={missingEnv} />);
} else {
  root.render(
    <StrictMode>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
