#!/usr/bin/env bash
# 01_structure.sh — 요구사항 1. 프로젝트 기본 구성 (React, pages/components/hooks/lib, 공통 레이아웃)
source "$(dirname "$0")/lib.sh"
need_venv
start_log 01_structure "1. 프로젝트 기본 구성"

section "폴더 구조 (src/)"
run bash -c "find src -type f | sort"

section "역할별 파일 수"
run bash -c "for d in pages components hooks lib context styles; do printf '%-12s %s개\n' \"\$d\" \"\$(find src/\$d -type f | wc -l)\"; done"

section "공통 레이아웃: 모든 주소가 Layout(헤더+네비+푸터) 안에"
run grep -n -E 'Route element=\{<Layout|<Header|<Outlet|<Footer' src/App.jsx src/components/layout/Layout.jsx

section "규칙 검사"
run python3 tests/static_check.py structure

section "빌드 (React → 브라우저용 파일)"
note "가짜 Supabase 주소로 빌드한다 (구조 확인용). 진짜 값으로 빌드하는 건 08_deploy."
run bash -c "VITE_SUPABASE_URL=https://example.supabase.co VITE_SUPABASE_ANON_KEY=build-check npx vite build --outDir .e2e-dist/structure-check --emptyOutDir 2>&1 | grep -E 'modules|dist/|built'"
check "index.html 이 만들어짐" "[ -f .e2e-dist/structure-check/index.html ]"
rm -rf .e2e-dist/structure-check
finish
