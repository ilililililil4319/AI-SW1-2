// useDebounce — 값이 바뀐 뒤 delay(ms) 동안 더 바뀌지 않을 때만 새 값을 돌려준다.
// 검색창에 "React"를 칠 때 R, Re, Rea … 마다 요청하지 않고 다 친 뒤 한 번만 요청하기 위해.
import { useEffect, useState } from 'react';

export function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // 다음 글자가 오면 이전 타이머 취소
  }, [value, delay]);
  return debounced;
}
