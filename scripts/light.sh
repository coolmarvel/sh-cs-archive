#!/bin/bash
# 무거운 명령(빌드, 시험, 개발 서버)을 PC 를 쓰는 사람에게 방해되지 않게 돌린다 (사용자 요청 2026-12-17).
# 쓰기: scripts/light.sh npm run verify:full
# 리눅스: 코어 3개, 메모리 3GB 안에서 가장 낮은 우선순위로. systemd 사용자 세션이 없으면 우선순위와 코어만 낮춘다.
# 윈도우(Git Bash): 이 셸의 코어를 3개로, 우선순위를 유휴로 낮춘다. 자식 프로세스가 둘 다 물려받는다.
#   개발 PC(i5-14400)는 논리 프로세서 0 ~ 11 이 P 코어 여섯의 짝이고 12 ~ 15 가 E 코어다. 앞의 셋(7)은 실제로는 코어
#   둘이라, P 코어 셋에서 0 ~ 3번과 5번(47)을 쓴다. 전체 e2e 의 시험이 1.2배쯤 빨라진다. 4번은 다른 프로그램 몫으로 비운다.
#   E 코어는 넣지 않는다: 윈도우 10 은 우선순위가 낮은 일을 E 코어에 몰아넣어 오히려 세 배 느려진다 (2026-12-28 실측).
set -euo pipefail
case "$(uname -s)" in
  MINGW* | MSYS*)
    cores=7
    if [ "${NUMBER_OF_PROCESSORS:-0}" -ge 16 ]; then cores=47; fi
    powershell.exe -NoProfile -NonInteractive -Command \
      "\$p = Get-Process -Id $(cat /proc/$$/winpid); \$p.ProcessorAffinity = $cores; \$p.PriorityClass = 'Idle'" </dev/null
    # package.json 의 `이름=값 명령` 은 cmd.exe 가 못 읽는다. npm 이 이 셸로 스크립트를 돌리게 한다
    npm_config_script_shell="$(cygpath -m "$BASH")"
    export npm_config_script_shell
    exec "$@"
    ;;
esac
low=(nice -n 19 taskset -c 0-2)
if systemd-run --user --scope -q true 2>/dev/null; then
  exec systemd-run --user --scope -q -p CPUQuota=300% -p CPUWeight=20 -p MemoryHigh=3G "${low[@]}" "$@"
fi
exec "${low[@]}" "$@"
