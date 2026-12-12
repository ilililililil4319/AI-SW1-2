// format.test.js — 화면 글자 모양, 오류 문구 변환 단위 테스트
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, summarize, cleanSearch } from '../../src/lib/format.js';
import { toAppError, authMessage } from '../../src/lib/errors.js';

test('날짜 모양', () => {
  assert.equal(formatDate('2026-12-08'), '2026. 12. 8.');
  assert.equal(formatDate('2026-12-08T03:00:00Z'), '2026. 12. 8.');
  assert.equal(formatDate(null), '');
});

test('요약: 줄바꿈은 공백, 80자 넘으면 …', () => {
  assert.equal(summarize('가\n\n나'), '가 나');
  assert.equal(summarize('a'.repeat(81)), `${'a'.repeat(80)}…`);
});

test('검색어의 % _ 는 지운다', () => {
  assert.equal(cleanSearch(' 100%_hook '), '100hook');
});

test('오류 종류 나누기', () => {
  assert.equal(toAppError(new TypeError('Failed to fetch')).kind, 'network');
  assert.equal(toAppError({ code: '42501', message: 'new row violates row-level security policy' }).kind, 'permission');
  assert.equal(toAppError({ code: 'PGRST116', message: '0 rows' }).kind, 'notfound');
  assert.equal(toAppError({ code: '500', message: 'boom' }).kind, 'unknown');
  assert.equal(toAppError({ code: '', message: 'Invalid API key', status: 401 }).message, '키가 맞지 않습니다. 환경 변수(VITE_SUPABASE_ANON_KEY)를 확인해 주세요.');
  assert.equal(toAppError({ code: '', message: 'Unauthorized', status: 401 }).kind, 'permission');
  assert.match(toAppError({ code: '', message: 'Not Found', status: 404 }).message, /VITE_SUPABASE_URL/);
});

test('로그인 오류 한국어', () => {
  assert.equal(authMessage({ message: 'Invalid login credentials' }), '이메일 또는 비밀번호가 맞지 않습니다.');
  assert.equal(authMessage({ message: 'User already registered' }), '이미 가입된 이메일입니다. 로그인해 주세요.');
});
