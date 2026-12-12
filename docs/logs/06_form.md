# 6. 폼 UX

- 실행 시각: 2026-12-12 19:53:47 KST
- 스크립트: `scripts/06_form.sh`


## 검사 규칙 (src/lib/validate.js)

```text
$ grep -n -E 'errors\.[a-z_]+ = ' src/lib/validate.js
16:  if (!title) errors.title = '제목을 입력해 주세요.';
18:    errors.title = `제목은 ${LIMITS.titleMax}자 이하로 입력해 주세요. (지금 ${title.length}자)`;
21:  if (!content) errors.content = '내용을 입력해 주세요.';
23:    errors.content = `내용은 ${LIMITS.contentMax}자 이하로 입력해 주세요. (지금 ${content.length}자)`;
26:  if (!CATEGORIES.includes(values.category)) errors.category = '분류를 골라 주세요.';
28:  if (!values.learned_on) errors.learned_on = '배운 날짜를 골라 주세요.';
29:  else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.learned_on)) errors.learned_on = '날짜 형식이 올바르지 않습니다.';
30:  else if (values.learned_on > today) errors.learned_on = '미래 날짜는 고를 수 없습니다.';
40:  if (!email) errors.email = '이메일을 입력해 주세요.';
41:  else if (!EMAIL.test(email)) errors.email = '이메일 형식이 올바르지 않습니다. 예) haha@example.com';
42:  if (!values.password) errors.password = '비밀번호를 입력해 주세요.';
44:    errors.password = `비밀번호는 ${LIMITS.passwordMin}자 이상이어야 합니다.`;
```


## 제출 중 상태와 실패 문구 (src/hooks/useForm.js)

```text
$ grep -n -E 'setSubmitting|setSubmitError|busy.current|preventDefault|focus\(\)' src/hooks/useForm.js
10:  const [submitting, setSubmitting] = useState(false); // 서버에 보내는 중
11:  const [submitError, setSubmitError] = useState(''); // 서버 요청 실패 문구
24:      setSubmitError('');
36:    event.preventDefault(); // 브라우저 기본 동작(페이지 새로고침) 막기
38:    if (busy.current) return;
42:      event.currentTarget.querySelector(`[name="${firstError}"]`)?.focus(); // 첫 번째 잘못된 칸으로 이동
45:    busy.current = true;
46:    setSubmitting(true);
47:    setSubmitError('');
52:      setSubmitError(error.message);
55:      busy.current = false;
56:      setSubmitting(false);
```


## 경계값 단위 테스트

```text
$ node --test tests/unit/validate.test.js 2>&1 | grep -E '^ok|^not ok|^# (pass|fail)'
ok 1 - 모든 칸이 맞으면 에러 없음
ok 2 - 제목, 내용이 비거나 공백뿐이면 에러
ok 3 - 제목 경계값: 100자 통과, 101자 에러
ok 4 - 내용 경계값: 5000자 통과, 5001자 에러
ok 5 - 분류는 목록에 있는 것만
ok 6 - 날짜: 오늘 통과, 내일 에러, 빈 값 에러
ok 7 - 로그인 폼: 이메일 형식, 비밀번호 6자
ok 8 - 저장 전 앞뒤 공백 정리
ok 9 - todayString은 YYYY-MM-DD
# pass 9
# fail 0
```


## 브라우저: 빈 칸, 경계값, 제출 중, 500/끊김/권한 실패

```text
$ /home/nt/codyssey/AI-SW1-2/.venv/bin/python tests/e2e.py form

[폼 UX: 필수값 검사, 에러 위치, 제출 중 상태, 실패 표시]
✅ 처음에는 빨간 글씨 없음
✅ 빈 칸으로 저장 → 제출 안 됨 (POST 0번)
✅ 에러 3개: 제목(공백만), 분류, 내용  (['제목을 입력해 주세요.', '분류를 골라 주세요.', '내용을 입력해 주세요.'])
✅ 에러 문구가 해당 입력칸 바로 아래 (같은 .field 안)
✅ 첫 번째 잘못된 칸(제목)으로 커서 이동
✅ 경계값: 제목 101자 → '100자 이하'
✅ 경계값: 제목 100자 → 통과
✅ 미래 날짜 → 에러
✅ 제출 중: 버튼 비활성 + '저장 중…' + 스피너
✅ 제출 중: 입력칸도 잠김
✅ 제출 중 다시 눌러도 요청 1번만
✅ 서버 오류(500) → 폼 위에 '저장하지 못했습니다' + 이유
✅ 실패해도 입력한 값은 그대로
✅ 네트워크 끊김 → '인터넷 연결' 이유 (저장은 재시도 없이 바로)
✅ 권한 없음(401) → '권한이 없습니다' 이유

[로그인 폼도 같은 useForm 훅]
✅ 이메일 형식, 비밀번호 빈 칸 에러

[결과] 16/16 통과
```


## 결과

- 확인 통과: 16개, 실패: 0개
