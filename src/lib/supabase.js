// supabase.js — Supabase 연결 하나를 만들어 앱 전체가 같이 쓴다.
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
