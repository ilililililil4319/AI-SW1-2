#!/usr/bin/env bash
# 00_env.sh — 실행 환경 기록 (버전은 README 6장에 옮겨 적는다)
source "$(dirname "$0")/lib.sh"
start_log 00_env "실행 환경"

section "운영체제"
run bash -c "grep PRETTY_NAME /etc/os-release"
run uname -srm

section "도구 버전"
run node --version
run npm --version
run git --version
run python3 --version
if [ -x "$PY" ]; then run "$PY" -m playwright --version; else note "테스트 도구(.venv)가 아직 없습니다 → bash scripts/setup_test.sh"; fi

section "앱 라이브러리 (package.json에 고정한 버전)"
run bash -c "npm ls --depth=0 2>/dev/null || cat package.json"

section ".env (값은 보여 주지 않고 이름만)"
if [ -f .env ]; then
  run bash -c "grep -oE '^[A-Z_]+=' .env | sed 's/=$/ = (값 있음, 가림)/'"
else
  note ".env 가 아직 없습니다 → docs/SETUP.md 4단계"
fi

section "저장소"
run git remote -v
run git branch --show-current
run bash -c "git log --oneline | wc -l"

check "Node.js 20.19 이상 (Vite 7 조건)" "node -e 'const [a,b]=process.versions.node.split(\".\").map(Number); process.exit(a>20||(a===20&&b>=19)?0:1)'"
check "git 설치" "git --version"
check "python3 설치" "python3 --version"
check "GitHub 저장소 연결 (origin)" "git remote -v | grep -qi 'AI-SW1-2'"
finish
