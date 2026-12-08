#!/usr/bin/env bash
# 08_deploy.sh — 요구사항 8. 배포 (보안 점검 → 진짜 값으로 빌드 → 배포 주소에서 조회/등록/수정/삭제)
source "$(dirname "$0")/lib.sh"
need_venv
need_env
start_log 08_deploy "8. 배포 (Vercel)"
DEPLOY_URL="$(env_value DEPLOY_URL)"

section "보안: .env 는 Git에 올라가지 않는다"
run bash -c "grep -n '^.env' .gitignore"
run bash -c "git check-ignore -v .env"
run bash -c "git ls-files | grep -E '^\.env' || true"
run python3 tests/static_check.py security

section "진짜 값으로 빌드 (.env 자동으로 읽음)"
run bash -c "npx vite build 2>&1 | grep -E 'dist/|built'"
check "빌드 결과에 Supabase 주소가 들어감 (환경 변수 반영)" "grep -rq 'supabase.co' dist/assets"

section "Vercel 설정"
run cat vercel.json

if [ -z "$DEPLOY_URL" ]; then
  note "DEPLOY_URL 이 .env 에 없어서 배포 주소 확인은 건너뜀 (Vercel 배포 후 .env 에 DEPLOY_URL=주소 추가)"
  finish
  exit 0
fi

section "배포 주소 응답 ($DEPLOY_URL)"
run bash -c "curl -s -o /dev/null -w 'HTTP %{http_code}  /\n' '$DEPLOY_URL/'"
run bash -c "curl -s -o /dev/null -w 'HTTP %{http_code}  /tils/1 (새로고침 = rewrites)\n' '$DEPLOY_URL/tils/1'"
run bash -c "curl -s -o /dev/null -w 'HTTP %{http_code}  /없는-주소 (앱이 Not Found를 그림)\n' '$DEPLOY_URL/no-such-page'"

section "배포 주소 + 진짜 Supabase로 브라우저 확인"
note "테스트 계정(E2E_EMAIL, E2E_PASSWORD)은 e2e.py가 .env에서 직접 읽는다 (로그에 비밀번호가 남지 않게)."
run "$PY" tests/e2e.py deploy --url "$DEPLOY_URL"
finish
