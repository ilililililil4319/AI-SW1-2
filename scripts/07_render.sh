#!/usr/bin/env bash
# 07_render.sh — 요구사항 7. 이벤트 → 상태 변경 → 렌더링 변화 (3군데 이상)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 07_render "7. 이벤트와 렌더링"

section "코드: 이벤트 → 상태"
run grep -n -E 'handleFilterChange|setParams|onChange=|logState' src/pages/TilListPage.jsx src/components/til/FilterBar.jsx
run grep -n -E 'preview|values\.' src/components/til/TilForm.jsx
run grep -n -E 'showToast|setToasts|setTimeout' src/context/ToastContext.jsx src/pages/TilNewPage.jsx

section "브라우저: ① 필터 → 목록 ② 입력 → 미리보기 ③ 저장 → 알림 ④ 로그아웃 → 메뉴"
run "$PY" tests/e2e.py render
finish
