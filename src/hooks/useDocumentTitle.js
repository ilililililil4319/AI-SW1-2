// useDocumentTitle — 페이지마다 브라우저 탭 제목을 바꾼다
import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Haha의 TIL 노트` : 'Haha의 TIL 노트';
  }, [title]);
}
