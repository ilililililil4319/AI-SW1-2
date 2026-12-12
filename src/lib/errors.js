// errors.js — Supabase/네트워크 오류를 "사람이 읽을 수 있는 이유"로 바꾼다.
// kind: network(인터넷) | permission(권한) | notfound(없음) | auth(로그인) | unknown(기타)
export class AppError extends Error {
  constructor(kind, message, detail = '') {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.detail = detail;
  }
}

const REASONS = {
  network: '인터넷 연결이 끊겼거나 서버에 닿지 않습니다. 연결을 확인해 주세요.',
  permission: '권한이 없습니다. 로그인했는지, 내가 쓴 글인지 확인해 주세요.',
  notfound: '찾는 TIL이 없습니다. 삭제되었거나 주소가 잘못되었습니다.',
  unknown: '알 수 없는 오류가 났습니다. 잠시 뒤 다시 시도해 주세요.',
  apikey: '키가 맞지 않습니다. 환경 변수(VITE_SUPABASE_ANON_KEY)를 확인해 주세요.',
  config: '서버 주소를 찾지 못했습니다. 환경 변수(VITE_SUPABASE_URL)를 확인해 주세요.',
};

export function toAppError(error) {
  if (error instanceof AppError) return error;
  const message = String(error?.message ?? error ?? '');
  const code = String(error?.code ?? '');
  const status = Number(error?.status ?? 0);
  const detail = [code, message].filter(Boolean).join(' ');

  if (/failed to fetch|networkerror|network request failed|load failed|fetch/i.test(message)) {
    return new AppError('network', REASONS.network, detail);
  }
  // 키가 틀리면 401 + "Invalid API key" → 환경 변수 문제로 알려 준다
  if (/invalid api key|no api key/i.test(message)) return new AppError('permission', REASONS.apikey, detail);
  // 42501 = DB 권한 거부(RLS), PGRST301 = 토큰 문제, 401/403 = 인증·권한
  if (code === '42501' || code === 'PGRST301' || status === 401 || status === 403) {
    return new AppError('permission', REASONS.permission, detail);
  }
  if (code === 'PGRST116') return new AppError('notfound', REASONS.notfound, detail);
  // 404 = 주소가 틀림(VITE_SUPABASE_URL 확인), 그 밖은 기타
  if (status === 404) return new AppError('unknown', REASONS.config, detail);
  return new AppError('unknown', REASONS.unknown, detail);
}

export const notFound = () => new AppError('notfound', REASONS.notfound);
export const noPermission = () => new AppError('permission', REASONS.permission);

// 로그인/회원가입 오류 문구 (Supabase Auth 영어 메시지 → 한국어)
export function authMessage(error) {
  const message = String(error?.message ?? '');
  if (/invalid login credentials/i.test(message)) return '이메일 또는 비밀번호가 맞지 않습니다.';
  if (/email not confirmed/i.test(message)) return '메일함에서 인증 링크를 먼저 눌러 주세요.';
  if (/already registered|already exists/i.test(message)) return '이미 가입된 이메일입니다. 로그인해 주세요.';
  if (/rate limit|too many/i.test(message)) return '요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요.';
  if (/password/i.test(message)) return '비밀번호 조건을 확인해 주세요. (6자 이상)';
  return toAppError(error).message;
}
