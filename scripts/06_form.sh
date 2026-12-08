#!/usr/bin/env bash
# 06_form.sh — 요구사항 6. 폼 UX (필수값, 에러 위치, 제출 중, 실패 표시)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 06_form "6. 폼 UX"

section "검사 규칙 (src/lib/validate.js)"
run grep -n -E "errors\.[a-z_]+ = " src/lib/validate.js

section "제출 중 상태와 실패 문구 (src/hooks/useForm.js)"
run grep -n -E 'setSubmitting|setSubmitError|busy.current|preventDefault|focus\(\)' src/hooks/useForm.js

section "경계값 단위 테스트"
run bash -c "node --test tests/unit/validate.test.js 2>&1 | grep -E '^ok|^not ok|^# (pass|fail)'"

section "브라우저: 빈 칸, 경계값, 제출 중, 500/끊김/권한 실패"
run "$PY" tests/e2e.py form
finish
