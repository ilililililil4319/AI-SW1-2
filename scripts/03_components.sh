#!/usr/bin/env bash
# 03_components.sh — 요구사항 3. 컴포넌트 설계 (재사용 8개 이상, 페이지/UI 분리, 같은 상태 UI 재사용)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 03_components "3. 컴포넌트 설계"

section "재사용 컴포넌트와 props (자동으로 읽어서 표로)"
run python3 tests/static_check.py components

section "같은 컴포넌트를 여러 페이지가 씀 (사용 횟수)"
run bash -c "for c in Button Input Select Card StatusView TilList TilForm EmptyState; do printf '%-12s %s개 파일\n' \$c \$(grep -rl \"import \$c \" src/pages src/components | wc -l); done"

section "브라우저: props에 따라 다르게 보이는지"
run "$PY" tests/e2e.py components
finish
