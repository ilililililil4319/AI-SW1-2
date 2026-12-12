#!/usr/bin/env bash
# lib.sh — 모든 실습 스크립트가 같이 쓰는 함수
#   start_log 이름 "제목"  : docs/logs/이름.md 를 새로 만든다
#   section "소제목"       : 로그에 ## 소제목
#   note "설명"            : 로그에 설명 한 줄
#   run 명령...            : 명령+출력을 기록, 실패하면 [중단]
#   try 명령...            : 일부러 실패하는 실습 (실패해도 계속)
#   check "설명" 명령...    : 조용히 확인하고 ✅/❌ 한 줄
#   finish                 : 결과 요약, ❌가 있으면 종료 코드 1
# 개인정보 마스킹: 사용자 이름, 컴퓨터 이름, 홈 경로를 지운다.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT/docs/logs"
mkdir -p "$LOG_DIR"
cd "$ROOT" || exit 1

PASS_COUNT=0
FAIL_COUNT=0
LOG_FILE=""

# .env 의 Supabase 주소(프로젝트 이름)와 키도 로그에서 가린다
SB_PROJECT=""
SB_KEY=""
if [ -f "$ROOT/.env" ]; then
  SB_PROJECT="$(grep -E '^VITE_SUPABASE_URL=' "$ROOT/.env" | sed -E 's#.*//([^.]+)\..*#\1#')"
  SB_KEY="$(grep -E '^VITE_SUPABASE_ANON_KEY=' "$ROOT/.env" | cut -d= -f2-)"
fi

mask() {
  local user host
  user="$(id -un 2>/dev/null || echo user)"
  host="$(hostname 2>/dev/null || echo host)"
  sed -e "s#$HOME#~#g" \
      -e "s#${user}@${host}#user@host#g" \
      -e "s#/home/${user}#/home/user#g" \
      -e "s#\b${host}\b#host#g" \
      -e "${SB_PROJECT:+s#${SB_PROJECT}#<프로젝트>#g}" \
      -e "${SB_KEY:+s#${SB_KEY}#<키 가림>#g}"
}

start_log() {
  LOG_FILE="$LOG_DIR/$1.md"
  {
    echo "# $2"
    echo
    echo "- 실행 시각: $(date '+%Y-%m-%d %H:%M:%S %Z')"
    echo "- 스크립트: \`scripts/$1.sh\`"
    echo
  } > "$LOG_FILE"
  echo "===== $2 ====="
}

section() {
  printf '\n## %s\n\n' "$1" >> "$LOG_FILE"
  printf '\n--- %s ---\n' "$1"
}

note() {
  printf '%s\n\n' "$1" >> "$LOG_FILE"
  printf '%s\n' "$1"
}

# 로그에 보일 명령: bash -c "..." 는 안쪽 명령만, 띄어쓰기·기호가 있는 값은 '...'로 감싼다
shown_command() {
  if [ "$1" = bash ] && [ "${2:-}" = -c ]; then
    printf '%s' "$3"
    return
  fi
  local arg out=""
  for arg in "$@"; do
    if [[ "$arg" =~ ^[A-Za-z0-9_./:=@%+,-]+$ ]]; then out+="$arg "; else out+="'$arg' "; fi
  done
  printf '%s' "${out% }"
}

# 명령을 실행하고 "$ 명령" + 출력을 화면과 로그에 남긴다
_exec() {
  local output code shown
  shown="$(shown_command "$@")"
  output="$("$@" 2>&1)"
  code=$?
  [ "$code" -eq 141 ] && code=0   # | head 가 먼저 닫혀서 생기는 SIGPIPE는 성공으로 본다
  {
    echo '```text'
    echo "\$ $shown" | mask   # 명령 줄의 홈 경로(/home/사용자)도 가린다
    printf '%s\n' "$output" | mask
    echo '```'
    echo
  } >> "$LOG_FILE"
  printf '$ %s\n%s\n' "$shown" "$output" | mask
  # 테스트 출력의 "[결과] 통과/전체" 를 이 스크립트 요약에 더한다
  local summary
  summary="$(printf '%s\n' "$output" | grep -oE '\[결과\] [0-9]+/[0-9]+' | tail -1)"
  if [ -n "$summary" ]; then
    local passed total
    passed="$(echo "$summary" | grep -oE '[0-9]+/' | tr -d /)"
    total="$(echo "$summary" | grep -oE '/[0-9]+' | tr -d /)"
    PASS_COUNT=$((PASS_COUNT + passed))
    FAIL_COUNT=$((FAIL_COUNT + total - passed))
  fi
  return "$code"
}

run() {
  if ! _exec "$@"; then
    echo "[중단] 명령이 실패했습니다: $*" | tee -a "$LOG_FILE"
    echo "이 화면을 그대로 캡처해서 Claude에게 보내 주세요."
    exit 1
  fi
}

try() {
  _exec "$@"
  local code=$?
  echo "(종료 코드 $code — 일부러 확인하는 실습이라 계속 진행)" | tee -a "$LOG_FILE"
  echo >> "$LOG_FILE"
}

check() {
  local desc="$1"
  shift
  # pipefail 없이 마지막 명령의 결과로만 판단 (grep -q 가 먼저 끝나도 실패로 보지 않게)
  if (set +o pipefail; eval "$*") >/dev/null 2>&1; then
    PASS_COUNT=$((PASS_COUNT + 1))
    echo "- ✅ $desc" | tee -a "$LOG_FILE"
  else
    FAIL_COUNT=$((FAIL_COUNT + 1))
    echo "- ❌ $desc" | tee -a "$LOG_FILE"
  fi
}

finish() {
  {
    echo
    echo "## 결과"
    echo
    echo "- 확인 통과: $PASS_COUNT개, 실패: $FAIL_COUNT개"
  } >> "$LOG_FILE"
  echo "결과: 확인 통과 $PASS_COUNT개, 실패 $FAIL_COUNT개 → ${LOG_FILE#"$ROOT"/}"
  if [ "$FAIL_COUNT" -gt 0 ]; then
    echo "[중단] 확인 실패가 있습니다. 이 화면을 Claude에게 보내 주세요."
    exit 1
  fi
}

# 테스트용 파이썬 (scripts/setup_test.sh 가 만든 .venv)
PY="${TEST_PYTHON:-$ROOT/.venv/bin/python}"
need_venv() {
  if [ ! -x "$PY" ] || [ ! -d "$ROOT/node_modules" ]; then
    echo "[중단] 테스트 도구가 없습니다. 먼저 bash scripts/setup_test.sh 를 실행하세요."
    exit 1
  fi
}

# .env 가 있어야 하는 스크립트 (진짜 Supabase, 배포 확인)
need_env() {
  if [ ! -f "$ROOT/.env" ]; then
    echo "[중단] .env 파일이 없습니다. docs/SETUP.md 4단계대로 cp .env.example .env 후 값을 채우세요."
    exit 1
  fi
}

# .env 의 값 하나 읽기 (없으면 빈 문자열)
env_value() {
  [ -f "$ROOT/.env" ] && grep -E "^$1=" "$ROOT/.env" | tail -1 | cut -d= -f2- | tr -d "\"'" || true
}
