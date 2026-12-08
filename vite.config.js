import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 설정: React(JSX) 변환 플러그인, 개발 서버 포트 5173
// 빌드할 때 라이브러리(react, supabase)를 따로 묶어 파일 하나가 너무 커지지 않게 한다
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@supabase')) return 'supabase';
          if (id.includes('node_modules')) return 'react';
        },
      },
    },
  },
});
