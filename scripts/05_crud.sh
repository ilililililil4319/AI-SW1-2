#!/usr/bin/env bash
# 05_crud.sh — 요구사항 5. CRUD (진짜 Supabase 원격 데이터 + 브라우저 흐름)
source "$(dirname "$0")/lib.sh"
need_venv
need_env
start_log 05_crud "5. CRUD (Supabase)"

section "CRUD 함수 (src/lib/tilApi.js)"
run grep -n -E 'export async function|\.(select|insert|update|delete|eq|ilike|order|range)\(' src/lib/tilApi.js
run python3 tests/static_check.py crud

section "진짜 Supabase에 직접 요청 (조회, 보안 규칙, 로그인 후 등록/수정/삭제)"
run python3 tests/supabase_check.py

section "브라우저: 등록 → 목록 → 상세 → 수정 → 삭제 (가짜 Supabase로 반복 가능하게)"
note "진짜 DB를 매번 바꾸지 않으려고 같은 규칙(RLS 포함)을 흉내 낸 가짜 Supabase를 쓴다. 진짜 배포 주소 흐름은 08_deploy."
run "$PY" tests/e2e.py crud
finish
