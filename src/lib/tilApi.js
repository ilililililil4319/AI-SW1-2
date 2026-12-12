// tilApi.js — Supabase의 tils 표(테이블)에 등록/조회/수정/삭제(CRUD)를 요청하는 함수 모음.
// 화면 코드는 이 함수들만 부른다 → 백엔드를 바꿔도 이 파일만 고치면 된다.
import { supabase } from './supabase.js';
import { AppError, noPermission, notFound, toAppError } from './errors.js';
import { PAGE_SIZE } from './constants.js';
import { cleanSearch } from './format.js';

const TABLE = 'tils';
const COLUMNS = 'id, title, content, category, learned_on, user_id, created_at, updated_at';

// Supabase 오류에는 HTTP 상태 번호(401, 404 …)가 따로 오므로 붙여서 넘긴다 → errors.js가 이유를 고를 때 쓴다
const withStatus = (error, status) => ({ ...error, message: error.message, status });

// 목록 조회: 분류·검색·정렬·작성자 조건 + offset부터 limit개 (count = 전체 개수)
export async function fetchTils({ category = '', search = '', sort = 'newest', userId = '', offset = 0, limit = PAGE_SIZE } = {}) {
  try {
    const ascending = sort === 'oldest';
    let query = supabase.from(TABLE).select(COLUMNS, { count: 'exact' });
    if (category) query = query.eq('category', category);
    const keyword = cleanSearch(search);
    if (keyword) query = query.ilike('title', `%${keyword}%`);
    if (userId) query = query.eq('user_id', userId);
    query = query
      .order('learned_on', { ascending })
      .order('id', { ascending })
      .range(offset, offset + limit - 1);

    const { data, error, count, status } = await query;
    if (error) throw withStatus(error, status);
    return { items: data ?? [], total: count ?? (data ?? []).length };
  } catch (error) {
    throw toAppError(error);
  }
}

// 상세 조회: 주소의 :id 로 한 개
export async function fetchTil(id) {
  if (!/^\d+$/.test(String(id))) throw notFound(); // /tils/abc 처럼 숫자가 아니면 요청하지 않는다
  try {
    const { data, error, status } = await supabase.from(TABLE).select(COLUMNS).eq('id', id).maybeSingle();
    if (error) throw withStatus(error, status);
    if (!data) throw notFound();
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

// 등록: user_id는 DB가 로그인한 사람(auth.uid())으로 자동으로 채운다
export async function createTil(values) {
  try {
    const { data, error, status } = await supabase.from(TABLE).insert(values).select(COLUMNS).single();
    if (error) throw withStatus(error, status);
    return data;
  } catch (error) {
    throw toAppError(error);
  }
}

// 수정: 내 글이 아니면 RLS가 0줄만 바꾸므로 → 권한 오류로 알려 준다
export async function updateTil(id, values) {
  try {
    const { data, error, status } = await supabase
      .from(TABLE)
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(COLUMNS);
    if (error) throw withStatus(error, status);
    if (!data || data.length === 0) throw noPermission();
    return data[0];
  } catch (error) {
    throw error instanceof AppError ? error : toAppError(error);
  }
}

// 삭제: 지운 줄이 0이면 권한 오류
export async function deleteTil(id) {
  try {
    const { data, error, status } = await supabase.from(TABLE).delete().eq('id', id).select('id');
    if (error) throw withStatus(error, status);
    if (!data || data.length === 0) throw noPermission();
    return data[0].id;
  } catch (error) {
    throw error instanceof AppError ? error : toAppError(error);
  }
}
