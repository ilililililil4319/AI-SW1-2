#!/usr/bin/env bash
# 11_screenshots.sh — README에 넣을 화면 자동 캡처 (docs/screenshots/auto/)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 11_screenshots "화면 자동 캡처"
run "$PY" tests/e2e.py screenshots
run bash -c "ls -1 docs/screenshots/auto/"
finish
