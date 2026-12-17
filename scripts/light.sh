#!/bin/bash
# 무거운 명령(빌드, 시험, 개발 서버)을 PC 를 쓰는 사람에게 방해되지 않게 돌린다 (사용자 요청 2026-12-17).
# 쓰기: scripts/light.sh npm run verify:full
# 코어 3개, 메모리 3GB 안에서 가장 낮은 우선순위로. systemd 사용자 세션이 없으면 우선순위와 코어만 낮춘다.
set -euo pipefail
low=(nice -n 19 taskset -c 0-2)
if systemd-run --user --scope -q true 2>/dev/null; then
  exec systemd-run --user --scope -q -p CPUQuota=300% -p CPUWeight=20 -p MemoryHigh=3G "${low[@]}" "$@"
fi
exec "${low[@]}" "$@"
