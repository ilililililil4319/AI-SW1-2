// fileApi.js — TIL 첨부 자료: 파일은 Supabase Storage(창고 'til-files'), 정보는 표 til_files.
// 화면 코드는 이 함수들만 부른다. 설정 SQL: supabase/files.sql
import { supabase } from './supabase.js';
import { AppError, noPermission, toAppError } from './errors.js';
import { FILE_MAX_MB, storagePath } from './fileRules.js';

const BUCKET = 'til-files';
const TABLE = 'til_files';
const COLUMNS = 'id, til_id, user_id, name, path, size, mime, created_at';
const URL_SECONDS = 60 * 60; // 보기 주소는 1시간 동안만 쓸 수 있다 (비공개 창고)

const SETUP = '첨부 기능 설정이 아직 안 됐습니다. Supabase SQL Editor에서 supabase/files.sql을 실행해 주세요.';

// 창고·표 오류를 사람이 읽을 수 있는 이유로 (설정 전, 너무 큼, 그 밖은 errors.js에 맡김)
function fileError(error, status) {
  if (error instanceof AppError) return error;
  const message = String(error?.message ?? '');
  const code = String(error?.code ?? '');
  const httpStatus = Number(status ?? error?.status ?? error?.statusCode ?? 0);
  if (/bucket not found/i.test(message) || code === '42P01' || code === 'PGRST205' || /could not find the table/i.test(message)) {
    return new AppError('unknown', SETUP, message);
  }
  if (httpStatus === 413 || /payload too large|exceeded the maximum allowed size/i.test(message)) {
    return new AppError('unknown', `파일이 너무 큽니다. ${FILE_MAX_MB}MB 이하만 올릴 수 있습니다.`, message);
  }
  if (/row-level security|unauthorized/i.test(message)) return noPermission();
  return toAppError({ ...error, message, status: httpStatus });
}

// 한 TIL의 첨부 목록 (올린 순서대로)
export async function fetchFiles(tilId) {
  const { data, error, status } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('til_id', tilId)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true });
  if (error) throw fileError(error, status);
  return data ?? [];
}

// 올리기: ① 창고에 파일 → ② 표에 정보. ②가 실패하면 ①을 지워 짝 잃은 파일을 남기지 않는다.
export async function uploadFile({ tilId, userId, file }) {
  const path = storagePath(userId, tilId, file.name);
  const up = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  });
  if (up.error) throw fileError(up.error);

  const row = { til_id: tilId, name: file.name.slice(0, 200), path, size: file.size, mime: file.type || '' };
  const { data, error, status } = await supabase.from(TABLE).insert(row).select(COLUMNS).single();
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw fileError(error, status);
  }
  return data;
}

// 지우기: 표에서 먼저(내 것이 아니면 0줄 → 권한 오류) → 창고에서 파일
export async function deleteFile(file) {
  const { data, error, status } = await supabase.from(TABLE).delete().eq('id', file.id).select('id');
  if (error) throw fileError(error, status);
  if (!data || data.length === 0) throw noPermission();
  const removed = await supabase.storage.from(BUCKET).remove([file.path]);
  if (removed.error) throw fileError(removed.error);
}

// TIL을 지우기 전에: 그 글의 파일들을 창고에서 지운다 (표의 정보는 DB가 같이 지운다: on delete cascade)
export async function removeTilFiles(tilId) {
  const files = await fetchFiles(tilId);
  if (files.length === 0) return 0;
  const { error } = await supabase.storage.from(BUCKET).remove(files.map((f) => f.path));
  if (error) throw fileError(error);
  return files.length;
}

// 보기·내려받기 주소 (1시간짜리). download=true면 원래 이름으로 저장된다
export async function fileUrl(file, { download = false } = {}) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(file.path, URL_SECONDS, download ? { download: file.name } : undefined);
  if (error) throw fileError(error);
  return data.signedUrl;
}

// 쓰기·수정 화면에서 고른 파일들을 저장 직후 차례로 올린다. 하나가 실패해도 나머지는 계속.
// onProgress(지금 번호, 전체) → 버튼에 "파일 올리는 중 (1/3)" 표시. 결과: 올린 개수와 실패한 이름들
export async function uploadMany({ tilId, userId, files, onProgress }) {
  const failed = [];
  let added = 0;
  for (const [index, file] of files.entries()) {
    onProgress?.(index + 1, files.length);
    try {
      await uploadFile({ tilId, userId, file });
      added += 1;
    } catch (error) {
      failed.push({ name: file.name, message: error.message });
    }
  }
  return { added, failed };
}
