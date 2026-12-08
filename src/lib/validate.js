// validate.js — 폼 값 검사. 화면(React)과 상관없는 순수 함수라 node --test로 따로 검사한다.
import { CATEGORIES, LIMITS } from './constants.js';

// 오늘 날짜를 "2026-12-08" 형태로 (내 컴퓨터 시간대 기준)
export function todayString(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// TIL 폼 검사: 문제가 있는 칸만 { 칸이름: '문구' } 로 돌려준다. 빈 객체면 통과.
export function validateTil(values, today = todayString()) {
  const errors = {};
  const title = (values.title ?? '').trim();
  const content = (values.content ?? '').trim();

  if (!title) errors.title = '제목을 입력해 주세요.';
  else if (title.length > LIMITS.titleMax) {
    errors.title = `제목은 ${LIMITS.titleMax}자 이하로 입력해 주세요. (지금 ${title.length}자)`;
  }

  if (!content) errors.content = '내용을 입력해 주세요.';
  else if (content.length > LIMITS.contentMax) {
    errors.content = `내용은 ${LIMITS.contentMax}자 이하로 입력해 주세요. (지금 ${content.length}자)`;
  }

  if (!CATEGORIES.includes(values.category)) errors.category = '분류를 골라 주세요.';

  if (!values.learned_on) errors.learned_on = '배운 날짜를 골라 주세요.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.learned_on)) errors.learned_on = '날짜 형식이 올바르지 않습니다.';
  else if (values.learned_on > today) errors.learned_on = '미래 날짜는 고를 수 없습니다.';

  return errors;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuth(values) {
  const errors = {};
  const email = (values.email ?? '').trim();
  if (!email) errors.email = '이메일을 입력해 주세요.';
  else if (!EMAIL.test(email)) errors.email = '이메일 형식이 올바르지 않습니다. 예) haha@example.com';
  if (!values.password) errors.password = '비밀번호를 입력해 주세요.';
  else if (values.password.length < LIMITS.passwordMin) {
    errors.password = `비밀번호는 ${LIMITS.passwordMin}자 이상이어야 합니다.`;
  }
  return errors;
}

// 저장하기 전에 앞뒤 공백 정리
export function cleanTil(values) {
  return {
    title: values.title.trim(),
    content: values.content.trim(),
    category: values.category,
    learned_on: values.learned_on,
  };
}
