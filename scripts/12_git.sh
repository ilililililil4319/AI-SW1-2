#!/usr/bin/env bash
# 12_git.sh — 커밋 단위, 브랜치 병합 기록
source "$(dirname "$0")/lib.sh"
start_log 12_git "커밋과 브랜치 기록"

section "브랜치 그래프 (기능 브랜치 → main 병합)"
run git log --graph --oneline --all -n 60

section "커밋 접두어별 개수"
run bash -c "git log --format=%s | sed -E 's/:.*//' | sort | uniq -c | sort -rn"

section "커밋마다 바뀐 파일 수 (한 커밋 = 한 목적)"
run bash -c "git log --no-merges --format='%h %s' --shortstat -n 40 | paste - - - | sed -E 's/ +/ /g' | cut -c1-120"

section "작성자 (내 이름, 이메일 하나)"
run bash -c "git log --format='%an <%ae>' | sort | uniq -c"
check "작성자 이메일이 하나로 통일" "[ \$(git log --format=%ae | sort -u | wc -l) -eq 1 ]"
check "병합 커밋 있음 (브랜치 사용)" "git log --merges --oneline | grep -q ."
finish
