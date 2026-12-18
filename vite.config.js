import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 설정: React(JSX) 변환 플러그인, 개발 서버 포트 5173
// 빌드할 때 라이브러리(react, supabase)를 따로 묶어 파일 하나가 너무 커지지 않게 한다
// pdf.js(pdfjs-dist)는 PDF를 처음 펼칠 때만 내려받도록 묶음에서 뺀다
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    chunkSizeWarningLimit: 1400, // pdf.js 일꾼 파일(약 1.3MB)은 PDF를 열 때만 받으므로 경고 기준을 올림
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/pdfjs-dist')) return undefined; // PDF를 열 때만 따로 불러옴
          if (id.includes('node_modules/@supabase')) return 'supabase';
          if (id.includes('node_modules')) return 'react';
        },
      },
    },
  },
});
