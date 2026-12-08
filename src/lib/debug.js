// debug.js — 주소 끝에 ?debug=1 을 붙이면 Console에 "[state] …" 로그를 남긴다.
// 이벤트 → 상태 변경 → 렌더링 흐름을 눈으로 확인하고, 자동 테스트도 이 로그를 읽는다.
const KEY = 'til-debug';

function isDebug() {
  try {
    const on = new URLSearchParams(window.location.search).get('debug');
    if (on === '1') sessionStorage.setItem(KEY, '1');
    if (on === '0') sessionStorage.removeItem(KEY);
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function logState(label, value) {
  if (!isDebug()) return;
  const shown = typeof value === 'string' ? `"${value}"` : JSON.stringify(value);
  console.log(`[state] ${label} = ${shown}`);
}
