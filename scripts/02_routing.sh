#!/usr/bin/env bash
# 02_routing.sh — 요구사항 2. 라우팅 (5개 이상, 목록/상세, Not Found, 네비게이션)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 02_routing "2. 라우팅 (React Router)"

section "주소와 페이지 짝 (src/App.jsx)"
run grep -n -E '<Route' src/App.jsx

section "규칙 검사"
run python3 tests/static_check.py routing

section "브라우저로 주소마다 열어 보기"
run "$PY" tests/e2e.py routing
finish
