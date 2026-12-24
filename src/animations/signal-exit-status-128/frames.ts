// 시그널과 종료 상태: 128+N, 130, 137, 143 읽기 (레슨 signal-exit-status-128).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { shellExitCode } from "../linux-signals-and-defaults/model";

export interface Exit128State {
  mode: "codes" | "killed-vs-caught";
  step: number;
  topLLabel: string;
  topLSub: string;
  topLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  topRLabel: string;
  topRSub: string;
  topRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botLLabel: string;
  botLSub: string;
  botLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botRLabel: string;
  botRSub: string;
  botRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  rightBlocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildCodes(ko: boolean): Frame<Exit128State>[] {
  if (
    shellExitCode({ kind: "exit", code: 300 }) !== 44 ||
    shellExitCode({ kind: "signal", signal: "SIGINT" }) !== 130 ||
    shellExitCode({ kind: "signal", signal: "SIGKILL" }) !== 137 ||
    shellExitCode({ kind: "signal", signal: "SIGPIPE" }) !== 141 ||
    shellExitCode({ kind: "signal", signal: "SIGTERM" }) !== 143
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "codes",
        step: 0,
        topLLabel: "exit 3",
        topLSub: ko ? "0~255 범위" : "0-255 range",
        topLTone: "done",
        topRLabel: "exit 300",
        topRSub: "300 & 0xFF",
        topRTone: "focus",
        botLLabel: "$? = 3",
        botLSub: ko ? "그대로 전달" : "passed as-is",
        botLTone: "done",
        botRLabel: "$? = 44",
        botRSub: "300 - 256 = 44",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "정상 종료는 하위 8비트만 전달: exit 300 -> 44"
          : "Normal exit keeps low 8 bits: 300 -> 44",
        verdictTone: "active",
      },
      caption: ko
        ? "정상 종료는 하위 8비트(status & 0xFF)만 부모에게 전달돼 exit 300 이 44 가 된다."
        : "Normal exit passes only the low 8 bits (status & 0xFF), wrapping 300 to 44.",
    },
    {
      state: {
        mode: "codes",
        step: 1,
        topLLabel: "./noexec (644)",
        topLSub: ko ? "파일은 있으나 x 없음" : "exists, not exec",
        topLTone: "focus",
        topRLabel: "nosuchcmd",
        topRSub: ko ? "PATH 에 명령 없음" : "not found in PATH",
        topRTone: "danger",
        botLLabel: "$? = 126",
        botLSub: ko ? "실행 불가" : "cannot execute",
        botLTone: "focus",
        botRLabel: "$? = 127",
        botRSub: ko ? "명령 없음" : "command not found",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "셸 특수 코드: 126 실행 불가, 127 명령 없음"
          : "Shell codes: 126 not exec, 127 not found",
        verdictTone: "focus",
      },
      caption: ko
        ? "셸은 명령을 찾았지만 실행 못 하면 126, 명령을 찾지 못하면 127 을 $? 에 둔다."
        : "Shells set $? to 126 when a file is not executable and 127 when not found.",
    },
    {
      state: {
        mode: "codes",
        step: 2,
        topLLabel: "INT(2) / PIPE(13)",
        topLSub: "128 + 2 / 128 + 13",
        topLTone: "focus",
        topRLabel: "SIGTERM (15)",
        topRSub: "128 + 15",
        topRTone: "danger",
        botLLabel: "$? = 130 / 141",
        botLSub: "Ctrl+C / broken pipe",
        botLTone: "focus",
        botRLabel: "$? = 143",
        botRSub: "kill -l 143 -> TERM",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "치명적 시그널 N -> 128+N: 130, 141, 143"
          : "Fatal signal N -> 128+N: 130, 141, 143",
        verdictTone: "focus",
      },
      caption: ko
        ? "치명적 시그널 N 으로 끝나면 셸은 128+N 을 두고 kill -l 로 이름을 역조회한다."
        : "Fatal signal N becomes 128+N in bash; kill -l decodes the number back to a name.",
    },
    {
      state: {
        mode: "codes",
        step: 3,
        topLLabel: "SIGKILL (9)",
        topLSub: ko ? "kill -9 또는 OOM killer" : "kill -9 or OOM kill",
        topLTone: "danger",
        topRLabel: "SIGSEGV (11)",
        topRSub: ko ? "잘못된 메모리 접근" : "invalid memory ref",
        topRTone: "danger",
        botLLabel: "$? = 137",
        botLSub: "128 + 9 (KILL)",
        botLTone: "danger",
        botRLabel: "$? = 139",
        botRSub: "128 + 11 (SEGV)",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "137 은 SIGKILL(kill -9/OOM), 139 는 SIGSEGV"
          : "137 = SIGKILL (kill -9/OOM), 139 = SEGV",
        verdictTone: "danger",
      },
      caption: ko
        ? "로그에 137 이 뜨면 SIGKILL(강제 종료 또는 OOM), 139 면 SIGSEGV 를 뜻한다."
        : "Exit 137 signals SIGKILL (kill -9 or OOM killer); 139 signals SIGSEGV.",
    },
  ];
}

function buildKilledVsCaught(ko: boolean): Frame<Exit128State>[] {
  return [
    {
      state: {
        mode: "killed-vs-caught",
        step: 0,
        topLLabel: ko ? "처리기 없는 앱" : "App without handler",
        topLSub: "SIGTERM (15)",
        topLTone: "danger",
        topRLabel: "waitpid() wstatus",
        topRSub: "WIFSIGNALED = 1",
        topRTone: "danger",
        botLLabel: "WTERMSIG = 15",
        botLSub: ko ? "시그널로 직접 종료" : "killed by signal",
        botLTone: "danger",
        botRLabel: ko ? "셸 $? = 143" : "shell $? = 143",
        botRSub: "128 + 15",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "처리 안 한 SIGTERM: WIFSIGNALED=1, $?=143"
          : "Unhandled SIGTERM: WIFSIGNALED=1, $?=143",
        verdictTone: "danger",
      },
      caption: ko
        ? "처리기 없이 SIGTERM 에 끝나면 커널은 WIFSIGNALED(15) 로 기록하고 셸은 143 을 낸다."
        : "An unhandled SIGTERM sets WIFSIGNALED=1 (sig 15) and the shell reports 143.",
    },
    {
      state: {
        mode: "killed-vs-caught",
        step: 1,
        topLLabel: ko ? "처리기 -> exit(0)" : "Handler -> exit(0)",
        topLSub: ko ? "SIGTERM 잡아 정리" : "catches & cleans up",
        topLTone: "done",
        topRLabel: "waitpid() wstatus",
        topRSub: "WIFEXITED = 1",
        topRTone: "done",
        botLLabel: "WEXITSTATUS = 0",
        botLSub: "WIFSIGNALED = 0",
        botLTone: "done",
        botRLabel: ko ? "셸 $? = 0" : "shell $? = 0",
        botRSub: ko ? "정상 성공 종료" : "clean normal exit",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "잡아서 정리 후 exit(0): WIFEXITED=1, $?=0"
          : "Caught + exit(0): WIFEXITED=1, $?=0",
        verdictTone: "done",
      },
      caption: ko
        ? "SIGTERM 을 잡아 정리한 뒤 exit(0) 하면 WIFEXITED=1 이고 셸 $? 도 0 이다."
        : "Catching SIGTERM and calling exit(0) yields WIFEXITED=1 and shell $? = 0.",
    },
    {
      state: {
        mode: "killed-vs-caught",
        step: 2,
        topLLabel: ko ? "처리기 -> exit(143)" : "Handler -> exit(143)",
        topLSub: ko ? "스스로 143 으로 종료" : "exits 143 itself",
        topLTone: "focus",
        topRLabel: "waitpid() wstatus",
        topRSub: "WIFEXITED = 1!",
        topRTone: "focus",
        botLLabel: "WEXITSTATUS = 143",
        botLSub: "WIFSIGNALED = 0!",
        botLTone: "focus",
        botRLabel: ko ? "셸 $? = 143 (같음!)" : "shell $? = 143 (same!)",
        botRSub: ko ? "커널 기록은 다름" : "different wait status",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "exit(143) 은 $? 는 같아도 WIFEXITED(정상 종료)!"
          : "exit(143) looks like 143 yet WIFEXITED=1!",
        verdictTone: "focus",
      },
      caption: ko
        ? "처리기에서 스스로 exit(143) 하면 $? 는 143 이지만 커널에는 WIFEXITED 로 남는다."
        : "Calling exit(143) inside a handler gives $? = 143, yet kernel sees WIFEXITED.",
    },
    {
      state: {
        mode: "killed-vs-caught",
        step: 3,
        topLLabel: ko ? "감독자(systemd 등)" : "Supervisor (systemd)",
        topLSub: ko ? "wstatus 갈래 직접 확인" : "reads raw wstatus",
        topLTone: "active",
        topRLabel: "WIFSIGNALED vs EXITED",
        topRSub: ko ? "실패/재시작 판정 다름" : "different failure rule",
        topRTone: "focus",
        botLLabel: ko ? "143 = 0 아닌 exit" : "143 = nonzero exit",
        botLSub: "SuccessExitStatus=143",
        botLTone: "focus",
        botRLabel: ko ? "exit 0 이 가장 명확" : "exit(0) is cleanest",
        botRSub: ko ? "또는 시그널 재전송" : "or re-raise SIGTERM",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "감독자는 시그널 종료와 exit(143) 을 다르게 판정"
          : "Supervisors separate signaled vs exit(143)",
        verdictTone: "done",
      },
      caption: ko
        ? "systemd 같은 감독자는 WIFSIGNALED 와 WIFEXITED(143) 을 구분해 판정한다."
        : "Supervisors like systemd inspect wait status directly, distinguishing signaled vs exit(143).",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<Exit128State>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "8비트 종료와 128+N" : "8-bit exit & 128+N", frames: buildCodes(ko) },
    {
      label: ko ? "시그널 종료 대 exit(143)" : "Signaled vs exit(143)",
      frames: buildKilledVsCaught(ko),
    },
  ];
}

export function describe(s: Exit128State): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
