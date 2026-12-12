#!/usr/bin/env bash
# run_all.sh — 00~12를 순서대로 실행. 마지막에 "완료!"가 나오면 성공
#   중간에 멈췄으면 그 번호부터 다시: bash scripts/run_all.sh 05
cd "$(dirname "$0")/.." || exit 1
if [ ! -x "${TEST_PYTHON:-.venv/bin/python}" ] || [ ! -d node_modules ]; then
  echo "[중단] 테스트 도구가 없습니다. 먼저 bash scripts/setup_test.sh 를 실행하세요."
  exit 1
fi
FROM="${1:-00}"
for script in scripts/[0-9][0-9]_*.sh; do
  num="$(basename "$script" | cut -c1-2)"
  [[ "$num" < "$FROM" ]] && continue
  echo
  bash "$script" || { echo "[중단] $script 에서 멈췄습니다. 화면을 캡처해서 Claude에게 보내 주세요."; echo "       고친 뒤 이어서: bash scripts/run_all.sh $num"; exit 1; }
done
echo
echo "완료! docs/logs/ 에 로그 $(ls docs/logs/*.md | wc -l)개가 있습니다."
