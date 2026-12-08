// validate.test.js — 폼 검사 규칙 단위 테스트 (node --test tests/unit/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTil, validateAuth, cleanTil, todayString } from '../../src/lib/validate.js';

const TODAY = '2026-12-08';
const ok = { title: 'useEffect', content: '의존성 배열', category: 'React', learned_on: TODAY };

test('모든 칸이 맞으면 에러 없음', () => {
  assert.deepEqual(validateTil(ok, TODAY), {});
});

test('제목, 내용이 비거나 공백뿐이면 에러', () => {
  const errors = validateTil({ ...ok, title: '   ', content: '' }, TODAY);
  assert.equal(errors.title, '제목을 입력해 주세요.');
  assert.equal(errors.content, '내용을 입력해 주세요.');
});

test('제목 경계값: 100자 통과, 101자 에러', () => {
  assert.equal(validateTil({ ...ok, title: 'a'.repeat(100) }, TODAY).title, undefined);
  assert.match(validateTil({ ...ok, title: 'a'.repeat(101) }, TODAY).title, /100자 이하.*101자/);
});

test('내용 경계값: 5000자 통과, 5001자 에러', () => {
  assert.equal(validateTil({ ...ok, content: 'a'.repeat(5000) }, TODAY).content, undefined);
  assert.match(validateTil({ ...ok, content: 'a'.repeat(5001) }, TODAY).content, /5000자 이하/);
});

test('분류는 목록에 있는 것만', () => {
  assert.equal(validateTil({ ...ok, category: '' }, TODAY).category, '분류를 골라 주세요.');
  assert.equal(validateTil({ ...ok, category: 'Java' }, TODAY).category, '분류를 골라 주세요.');
});

test('날짜: 오늘 통과, 내일 에러, 빈 값 에러', () => {
  assert.equal(validateTil({ ...ok, learned_on: TODAY }, TODAY).learned_on, undefined);
  assert.equal(validateTil({ ...ok, learned_on: '2026-12-09' }, TODAY).learned_on, '미래 날짜는 고를 수 없습니다.');
  assert.equal(validateTil({ ...ok, learned_on: '' }, TODAY).learned_on, '배운 날짜를 골라 주세요.');
});

test('로그인 폼: 이메일 형식, 비밀번호 6자', () => {
  assert.deepEqual(validateAuth({ email: 'haha@example.com', password: '123456' }), {});
  assert.match(validateAuth({ email: 'haha', password: '123456' }).email, /형식/);
  assert.match(validateAuth({ email: 'haha@example.com', password: '12345' }).password, /6자 이상/);
});

test('저장 전 앞뒤 공백 정리', () => {
  assert.deepEqual(cleanTil({ ...ok, title: '  제목  ', content: '\n내용\n' }), { ...ok, title: '제목', content: '내용' });
});

test('todayString은 YYYY-MM-DD', () => {
  assert.equal(todayString(new Date(2026, 0, 5)), '2026-01-05');
});
