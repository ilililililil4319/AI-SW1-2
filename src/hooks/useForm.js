// useForm — 폼 입력 상태(controlled input) + 검사 + 제출 중 상태를 한곳에서 관리하는 커스텀 훅.
// TIL 폼과 로그인 폼이 같이 쓴다.
import { useCallback, useRef, useState } from 'react';
import { logState } from '../lib/debug.js';

export function useForm({ initialValues, validate, onSubmit, name = 'form' }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({}); // 한 번이라도 건드린 칸
  const [submitted, setSubmitted] = useState(false); // 제출 버튼을 누른 적 있는지
  const [submitting, setSubmitting] = useState(false); // 서버에 보내는 중
  const [submitError, setSubmitError] = useState(''); // 서버 요청 실패 문구
  const busy = useRef(false); // 빠르게 두 번 눌러도 한 번만 보내기

  const errors = validate(values);
  // 건드린 칸이나 제출을 시도한 뒤에만 에러를 보여 준다 (처음부터 빨간 글씨가 뜨지 않게)
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([field]) => submitted || touched[field]),
  );

  const handleChange = useCallback(
    (event) => {
      const { name: field, value } = event.target;
      setValues((prev) => ({ ...prev, [field]: value }));
      setSubmitError('');
      logState(`${name}.${field}`, value.length > 30 ? `${value.slice(0, 30)}…(${value.length}자)` : value);
    },
    [name],
  );

  const handleBlur = useCallback((event) => {
    const field = event.target.name;
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault(); // 브라우저 기본 동작(페이지 새로고침) 막기
    setSubmitted(true);
    if (busy.current) return;
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      logState(`${name}.errors`, Object.keys(errors).join(', '));
      event.currentTarget.querySelector(`[name="${firstError}"]`)?.focus(); // 첫 번째 잘못된 칸으로 이동
      return;
    }
    busy.current = true;
    setSubmitting(true);
    setSubmitError('');
    logState(`${name}.submitting`, true);
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(error.message);
      logState(`${name}.submitError`, error.message);
    } finally {
      busy.current = false;
      setSubmitting(false);
      logState(`${name}.submitting`, false);
    }
  };

  return { values, setValues, errors: visibleErrors, submitting, submitError, handleChange, handleBlur, handleSubmit };
}
