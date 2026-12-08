#!/usr/bin/env bash
# 04_state.sh — 요구사항 4. 상태 관리 (입력/목록/상세/로딩/에러 상태, 커스텀 훅) + 로딩/에러/빈 상태 UI
source "$(dirname "$0")/lib.sh"
need_venv
start_log 04_state "4. 상태 관리 + 로딩/에러/빈 상태"

section "커스텀 훅 (데이터 조회 흐름을 훅으로 분리)"
run grep -n -E '^export function|useEffect\(|\], *\[|\}, \[' src/hooks/useTils.js src/hooks/useTil.js src/hooks/useForm.js src/hooks/useDebounce.js

section "규칙 검사"
run python3 tests/static_check.py state

section "순수 함수 단위 테스트 (검사, 글자 모양, 오류 문구)"
run bash -c "npm run -s test:unit 2>&1 | grep -E '^# (tests|pass|fail)|^not ok'"

section "브라우저: 상태 변화 로그 ([state] …)"
run "$PY" tests/e2e.py state

section "브라우저: 모든 화면에서 같은 로딩/에러/빈 상태"
run "$PY" tests/e2e.py status
finish
