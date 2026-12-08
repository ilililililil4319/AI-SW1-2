import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 설정: React(JSX) 변환 플러그인, 개발 서버 포트 5173
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
