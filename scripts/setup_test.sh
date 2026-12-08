#!/usr/bin/env bash
# setup_test.sh — 처음 한 번: 앱 라이브러리(npm ci) + 테스트 도구(.venv 안 playwright, Chromium)
#   시스템 라이브러리가 없다고 나오면 안내대로 sudo 명령을 따로 한 줄 실행한다.
source "$(dirname "$0")/lib.sh"
PLAYWRIGHT_VERSION="1.65.3"

start_log setup_test "설치: npm 라이브러리 + 테스트 도구 (playwright $PLAYWRIGHT_VERSION)"

section "1. Node.js 확인 (React 앱을 빌드하는 도구)"
if ! command -v node >/dev/null 2>&1; then
  echo "[중단] Node.js가 없습니다. docs/SETUP.md 2단계(nvm으로 Node 22 설치)를 먼저 하세요."
  exit 1
fi
run node --version
run npm --version

section "2. 앱 라이브러리 설치 (package-lock.json 그대로 = 버전 고정)"
run npm ci --no-audit --no-fund
run npm ls --depth=0

section "3. 파이썬 가상환경 .venv"
if [ ! -x "$PY" ]; then
  if ! python3 -m venv .venv >/dev/null 2>&1; then
    rm -rf .venv
    echo "[중단] python3-venv가 없습니다. 아래 한 줄을 실행하고(비밀번호 입력) 다시 이 스크립트를 실행하세요."
    echo "sudo apt install -y python3-venv"
    exit 1
  fi
fi
run "$PY" --version

section "4. playwright 설치 (버전 고정)"
run "$PY" -m pip install --quiet "playwright==$PLAYWRIGHT_VERSION"
run "$PY" -m playwright --version

section "5. 테스트용 Chromium 받기"
run "$PY" -m playwright install chromium
if ! "$PY" -c "from playwright.sync_api import sync_playwright as s; p=s().start(); b=p.chromium.launch(); b.close(); p.stop()" >/dev/null 2>&1; then
  echo "[중단] Chromium에 필요한 리눅스 라이브러리가 없습니다. 아래 한 줄을 실행하고(비밀번호 입력) 다시 이 스크립트를 실행하세요."
  echo "sudo $ROOT/.venv/bin/python -m playwright install-deps chromium"
  exit 1
fi
run "$PY" -c "from playwright.sync_api import sync_playwright as s; p=s().start(); b=p.chromium.launch(); print('Chromium', b.version, '열기 성공'); b.close(); p.stop()"
check "node_modules 설치됨" "[ -d node_modules/react ]"
check "playwright 설치됨" "\"$PY\" -c 'import playwright'"
finish
