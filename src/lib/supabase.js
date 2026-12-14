// supabase.js — Supabase 연결 하나를 만들어 앱 전체가 같이 쓴다.
// 왜 Supabase? (Firebase와 비교, README 1-1장)
//   데이터가 표(PostgreSQL)라 목록·필터·정렬·개수를 바로 조회하고, 권한을 RLS 규칙("읽기는 누구나, 수정은 내 글만")으로 DB가 지킨다.
// 연동하며 겪은 일: 새 프로젝트는 표에 GRANT가 필요했고(42501), 배포에서는 환경 변수 값이 바뀌어 오류가 났다(README 16-5, 16-6장).
// 주소와 키는 코드에 적지 않고 .env(내 PC) / Vercel Environment Variables(배포)에서 읽는다.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 빠진 환경 변수 이름 목록 (비어 있으면 정상). App.jsx가 이걸 보고 안내 화면을 띄운다.
export const missingEnv = [
  !url && 'VITE_SUPABASE_URL',
  !key && 'VITE_SUPABASE_ANON_KEY',
].filter(Boolean);

export const supabase = missingEnv.length === 0 ? createClient(url, key) : null;
