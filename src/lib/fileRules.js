// fileRules.js — 첨부 파일 규칙(크기, 종류, 창고 안 이름). 화면과 상관없는 순수 함수라 node --test로 검사한다.

export const FILE_MAX_MB = 50; // Supabase 무료 요금제의 파일 하나 최대 크기
export const FILE_MAX_BYTES = FILE_MAX_MB * 1024 * 1024;
export const TEXT_PREVIEW_MAX = 1024 * 1024; // 글 파일은 1MB까지만 화면에 펼친다

// 파일 고르기 창에서 먼저 보여 줄 형식 (그 밖의 파일도 올릴 수는 있다 → 내려받기로 보기)
export const FILE_ACCEPT = '.pdf,.png,.jpg,.jpeg,.gif,.webp,.svg,.txt,.md,.csv,.json,.hwp,.hwpx,.docx,.pptx,.xlsx';

const IMAGE = /\.(png|jpe?g|gif|webp|svg|bmp)$/i;
const TEXT = /\.(txt|md|csv|json|log|py|js|jsx|html|css|sql|sh)$/i;

// 화면에서 어떻게 보여 줄지: pdf | image | text | other(내려받기)
export function fileKind(name = '', mime = '') {
  if (mime === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mime.startsWith('image/') || IMAGE.test(name)) return 'image';
  if (mime.startsWith('text/') || mime === 'application/json' || TEXT.test(name)) return 'text';
  return 'other';
}

export const KIND_ICON = { pdf: '📕', image: '🖼️', text: '📝', other: '📎' };

// 올리기 전 검사: 문제가 있으면 문구, 없으면 ''
export function checkFile(file) {
  if (!file) return '파일을 골라 주세요.';
  if (!file.size) return `"${file.name}"은(는) 빈 파일이라 올릴 수 없습니다.`;
  if (file.size > FILE_MAX_BYTES) {
    return `"${file.name}"은(는) ${formatSize(file.size)}예요. ${FILE_MAX_MB}MB 이하만 올릴 수 있습니다.`;
  }
  return '';
}

// 창고 안 이름: Supabase 창고는 한글·공백 같은 글자를 이름에 못 쓴다 → 영문·숫자만 남기고 앞에 시간을 붙인다.
// 원래 이름(한글)은 til_files 표의 name 칸에 따로 저장해서 화면에 보여 준다.
export function storageName(name = '', now = Date.now()) {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) : '';
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return `${now}-${base || 'file'}${ext ? `.${ext}` : ''}`;
}

// 창고 안 위치: 내아이디/TIL번호/이름 (맨 앞 폴더가 내 아이디여야 DB 규칙이 허락한다)
export function storagePath(userId, tilId, name, now = Date.now()) {
  return `${userId}/${tilId}/${storageName(name, now)}`;
}

export function formatSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// 저장 뒤 알림 문구와 종류: [문구, 'success' | 'error'] → showToast(...결과)
export function fileResultMessage(done, added, failed) {
  if (failed.length === 0) return [added > 0 ? `${done} (첨부 ${added}개)` : done, 'success'];
  return [`글은 저장했지만 파일 ${failed.length}개를 올리지 못했습니다. 상세 화면에서 다시 올려 주세요. (${failed[0].message})`, 'error'];
}
