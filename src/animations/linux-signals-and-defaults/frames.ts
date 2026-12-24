// 시그널: 비동기 알림과 기본 동작, 잡을 수 없는 예외 (레슨 linux-signals-and-defaults).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { canSetDisposition, deliverSignal, SIGNALS, type SigProc } from "./model";

export interface SigDefaultState {
  mode: "defaults" | "exceptions";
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

function buildDefaults(ko: boolean): Frame<SigDefaultState>[] {
  if (
    canSetDisposition("SIGTERM", "catch").ok !== true ||
    canSetDisposition("SIGKILL", "catch").errno !== "EINVAL" ||
    canSetDisposition("SIGSTOP", "ignore").errno !== "EINVAL" ||
    SIGNALS.SIGTERM.num !== 15 ||
    SIGNALS.SIGKILL.num !== 9
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "defaults",
        step: 0,
        topLLabel: ko ? "커널 시그널 전달" : "Kernel sends signal",
        topLSub: ko ? "비동기 알림 도착" : "async notification",
        topLTone: "active",
        topRLabel: ko ? "처리 방식 셋" : "3 dispositions",
        topRSub: "default/ignore/catch",
        topRTone: "focus",
        botLLabel: "sigaction(2)",
        botLSub: ko ? "시그널마다 지정" : "set per signal",
        botLTone: "active",
        botRLabel: ko ? "기본 동작 5종" : "5 default actions",
        botRSub: "Term Core Ign Stop..",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "처리 방식 셋: 기본, 무시, 처리기로 잡기"
          : "3 ways: default, ignore, or catch",
        verdictTone: "active",
      },
      caption: ko
        ? "시그널이 오면 프로세스는 기본, 무시, 처리기 셋 중 하나로 반응한다."
        : "On arrival, a process handles each signal via default, ignore, or a handler.",
    },
    {
      state: {
        mode: "defaults",
        step: 1,
        topLLabel: "SIGCHLD (Ign)",
        topLSub: ko ? "아키텍처마다 번호 다름" : "number varies by arch",
        topLTone: "focus",
        topRLabel: "TERM(15) / SEGV(11)",
        topRSub: ko ? "기본: Term / Core" : "default: Term / Core",
        topRTone: "active",
        botLLabel: "x86:17 SPARC:20",
        botLSub: "MIPS: 18 (signal(7))",
        botLTone: "focus",
        botRLabel: ko ? "번호보다 이름 사용" : "Use names, not nums",
        botRSub: "kill -TERM / kill -l",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "번호는 CPU 마다 달라 이름(SIGTERM)이 안전"
          : "Numbers vary by arch; use signal names",
        verdictTone: "focus",
      },
      caption: ko
        ? "시그널 번호는 아키텍처마다 다를 수 있어 코드와 셸에서는 이름을 쓴다."
        : "Signal numbers differ across architectures, so prefer names over raw numbers.",
    },
    {
      state: {
        mode: "defaults",
        step: 2,
        topLLabel: "SIGTERM (15)",
        topLSub: ko ? "처리기, 무시 가능" : "catchable & ignorable",
        topLTone: "done",
        topRLabel: "KILL(9) / STOP(19)",
        topRSub: ko ? "sigaction 등록 시도" : "try sigaction()",
        topRTone: "danger",
        botLLabel: ko ? "SIGTERM 등록 OK" : "SIGTERM handler OK",
        botLSub: ko ? "정리 후 종료 가능" : "can clean up",
        botLTone: "done",
        botRLabel: "EINVAL (errno 22)",
        botRSub: ko ? "잡기/막기/무시 불가!" : "cannot catch or block!",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "SIGKILL, SIGSTOP 은 잡기/막기/무시 불가!"
          : "SIGKILL & SIGSTOP cannot be caught!",
        verdictTone: "danger",
      },
      caption: ko
        ? "SIGKILL 과 SIGSTOP 은 잡기/막기/무시가 안 되며 sigaction 이 EINVAL 을 낸다."
        : "SIGKILL and SIGSTOP cannot be caught, blocked, or ignored (sigaction returns EINVAL).",
    },
    {
      state: {
        mode: "defaults",
        step: 3,
        topLLabel: "kill -9 (SIGKILL)",
        topLSub: ko ? "echo ok 안 찍힘!" : "echo ok never runs!",
        topLTone: "danger",
        topRLabel: "trap 'echo ok' KILL",
        topRSub: ko ? "bash 는 종료값 0 반환" : "bash exits 0 silently",
        topRTone: "focus",
        botLLabel: ko ? "즉시 종료 ($?=137)" : "Ends at once (137)",
        botLSub: ko ? "커널 처리기 없음" : "no kernel handler",
        botLTone: "danger",
        botRLabel: "SigCgt bit 9 = 0",
        botRSub: ko ? "커널에 등록 실패!" : "never installed!",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "함정: bash trap KILL 도 커널에는 안 걸림"
          : "Trap: bash trap KILL never installs",
        verdictTone: "danger",
      },
      caption: ko
        ? "bash 의 trap ... KILL 은 오류 없이 통과하지만 커널 SigCgt 엔 걸리지 않는다."
        : "bash accepts trap ... KILL with status 0, yet bit 9 stays 0 in SigCgt.",
    },
  ];
}

function buildExceptions(ko: boolean): Frame<SigDefaultState>[] {
  const base: SigProc = {
    pid: 200,
    ppid: 100,
    pgid: 200,
    sid: 100,
    uid: 1000,
    state: "S",
    dispositions: {},
    blocked: [],
    pending: [],
  };
  if (
    deliverSignal(base, "SIGKILL").kind !== "terminated" ||
    deliverSignal({ ...base, state: "D" }, "SIGKILL").kind !== "delayed-in-D" ||
    deliverSignal({ ...base, state: "Z" }, "SIGKILL").kind !== "no-effect-zombie" ||
    deliverSignal({ ...base, isPid1: true }, "SIGTERM").kind !== "ignored"
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "exceptions",
        step: 0,
        topLLabel: ko ? "일반 프로세스 (S)" : "Normal process (S)",
        topLSub: ko ? "깨울 수 있는 잠" : "interruptible sleep",
        topLTone: "active",
        topRLabel: "kill -KILL 200",
        topRSub: "SIGKILL (9)",
        topRTone: "done",
        botLLabel: ko ? "즉시 종료" : "Ends at once",
        botLSub: ko ? "정리 기회 없음" : "no cleanup runs",
        botLTone: "done",
        botRLabel: "$? = 137",
        botRSub: "128 + 9",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "일반 S 상태: SIGKILL 은 즉시 종료(137)"
          : "Normal S state: SIGKILL ends now (137)",
        verdictTone: "active",
      },
      caption: ko
        ? "보통 S/R 상태의 프로세스는 SIGKILL 을 받으면 정리 없이 즉시 끝난다."
        : "A normal S/R process terminates immediately on SIGKILL with no cleanup.",
    },
    {
      state: {
        mode: "exceptions",
        step: 1,
        topLLabel: ko ? "D 상태 프로세스" : "Process in D state",
        topLSub: ko ? "깨울 수 없는 커널 잠" : "uninterruptible sleep",
        topLTone: "focus",
        topRLabel: "kill -KILL 200",
        topRSub: ko ? "SIGKILL 전달 시도" : "send SIGKILL",
        topRTone: "danger",
        botLLabel: ko ? "커널 I/O 대기 중" : "Stuck in kernel I/O",
        botLSub: ko ? "시그널 대기열에 보류" : "signal stays pending",
        botLTone: "focus",
        botRLabel: ko ? "I/O 끝난 뒤에야 종료" : "Ends only after I/O",
        botRSub: ko ? "kill -9 도 바로 안 먹힘" : "kill -9 must wait!",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "예외 1: D 상태는 커널 I/O 끝날 때까지 대기"
          : "Exception 1: D state delays SIGKILL",
        verdictTone: "focus",
      },
      caption: ko
        ? "D(깨울 수 없는 잠) 상태에서는 기다리던 커널 입출력이 끝나야 SIGKILL 이 듣는다."
        : "In D (uninterruptible sleep), SIGKILL waits until the kernel I/O returns.",
    },
    {
      state: {
        mode: "exceptions",
        step: 2,
        topLLabel: ko ? "좀비 프로세스 (Z)" : "Zombie process (Z)",
        topLSub: "[sleep] <defunct>",
        topLTone: "focus",
        topRLabel: "kill -KILL 200",
        topRSub: ko ? "명령 반환값은 0" : "returns 0",
        topRTone: "danger",
        botLLabel: ko ? "이미 끝난 프로세스" : "Already dead",
        botLSub: ko ? "표의 Z 칸은 그대로" : "Z row stays in ps",
        botLTone: "focus",
        botRLabel: ko ? "부모 wait 로만 제거" : "Only parent wait reaps",
        botRSub: ko ? "또는 부모 종료 후 입양" : "or init reaps",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "예외 2: 좀비(Z)는 이미 죽어 kill -9 로 못 지움"
          : "Exception 2: kill -9 cannot remove Z",
        verdictTone: "danger",
      },
      caption: ko
        ? "좀비(Z)는 이미 끝나 kill -9 를 보내도 남으며, 부모가 wait 로 거둬야 사라진다."
        : "A zombie (Z) is already dead; kill -9 cannot clear it until reaped by wait.",
    },
    {
      state: {
        mode: "exceptions",
        step: 3,
        topLLabel: ko ? "네임스페이스 PID 1" : "Namespace PID 1",
        topLSub: ko ? "처리기 없는 기본 상태" : "no handler installed",
        topLTone: "focus",
        topRLabel: "SIGTERM (15)",
        topRSub: ko ? "기본 동작 전달" : "default action sent",
        topRTone: "danger",
        botLLabel: ko ? "PID 1 특별 보호" : "PID 1 protection",
        botLSub: ko ? "처리기 없으면 무시" : "unhandled -> ignored",
        botLTone: "focus",
        botRLabel: ko ? "SIGTERM 무시됨" : "SIGTERM ignored",
        botRSub: ko ? "바깥 KILL/STOP 예외" : "outer KILL/STOP works",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "예외 3: PID 1 은 처리기 없는 시그널을 무시"
          : "Exception 3: PID 1 ignores unhandled",
        verdictTone: "focus",
      },
      caption: ko
        ? "PID 1 은 처리기가 없는 시그널을 무시한다(바깥 네임스페이스의 KILL/STOP 제외)."
        : "PID 1 ignores signals without a handler (except outer-namespace KILL/STOP).",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<SigDefaultState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "처리 방식과 불가 시그널" : "Dispositions & EINVAL", frames: buildDefaults(ko) },
    {
      label: ko ? "SIGKILL 이 안 듣는 예외" : "D, Z & PID 1 exceptions",
      frames: buildExceptions(ko),
    },
  ];
}

export function describe(s: SigDefaultState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
