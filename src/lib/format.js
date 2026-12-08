// format.js — 화면에 보여 줄 글자 모양 만들기 (순수 함수)

// "2026-12-08" → "2026. 12. 8."
export function formatDate(value) {
  if (!value) return '';
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return `${y}. ${m}. ${d}.`;
}

// 목록 카드에 보여 줄 요약: 줄바꿈을 공백으로, 길면 자르고 …
export function summarize(text, max = 80) {
  const flat = String(text ?? '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

// 검색어 안의 % _ 는 DB 검색에서 특수 문자라 지운다 (모든 글을 찾는 사고 방지)
export function cleanSearch(text) {
  return String(text ?? '').replace(/[%_\\]/g, '').trim();
}
