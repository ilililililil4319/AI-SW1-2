// constants.js — 여러 파일이 같이 쓰는 기준값. 바꿀 일이 생기면 여기 한 곳만 고친다.
// 코딩 공부뿐 아니라 올인원교육, 창업특강, 독서에서 배운 것도 함께 기록한다
export const CATEGORIES = ['올인원교육', '창업특강', '독서', 'React', 'JavaScript', 'Git', 'Python', 'Docker', 'AI', '기타'];

export const LIMITS = {
  titleMax: 100, // 제목 최대 글자 수
  contentMax: 5000, // 내용 최대 글자 수
  passwordMin: 6, // Supabase 기본 비밀번호 최소 길이
};

export const PAGE_SIZE = 12; // 목록 한 번에 불러올 개수 ("더 보기"로 12개씩 추가)
export const SEARCH_DELAY = 300; // 검색어 입력 후 기다리는 시간(ms) — 글자마다 요청하지 않게

export const SORTS = [
  { value: 'newest', label: '최근 배운 순' },
  { value: 'oldest', label: '오래된 순' },
];

export const MESSAGES = {
  empty: '표시할 데이터가 없습니다.',
  failed: '요청에 실패했습니다. 다시 시도하세요.',
};
