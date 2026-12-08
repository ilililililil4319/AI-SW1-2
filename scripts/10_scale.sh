#!/usr/bin/env bash
# 10_scale.sh — 대량 데이터 성능: 1천, 1만, 10만 건일 때 목록 화면 시간
source "$(dirname "$0")/lib.sh"
need_venv
start_log 10_scale "대량 데이터 성능 (1,000 / 10,000 / 100,000건)"
note "A안(지금): 서버가 12개씩 잘라 보내고 '더 보기'. B안(비교): 페이지 나누기 없이 전부 받아 그리기."
run "$PY" tests/e2e.py scale
finish
