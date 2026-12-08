#!/usr/bin/env bash
# 09_bonus.sh — 보너스: 로그인(Supabase Auth) + 보호 라우트, 전역 상태(Context), React.memo
source "$(dirname "$0")/lib.sh"
need_venv
start_log 09_bonus "보너스: 인증, 전역 상태, 성능"

section "코드"
run grep -n -E 'createContext|onAuthStateChange|signInWithPassword|signUp|signOut|useMemo' src/context/AuthContext.jsx
run grep -n -E 'Navigate|state=' src/components/layout/ProtectedRoute.jsx
run grep -n -E 'memo' src/components/til/TilCard.jsx src/pages/ProfilePage.jsx

section "브라우저: 보호 라우트, 로그인 실패/성공, 새로고침 유지, 회원가입, React.memo"
run "$PY" tests/e2e.py auth
finish
