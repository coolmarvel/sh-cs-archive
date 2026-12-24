// 시그널 처리기, async-signal-safety, 블록 합쳐짐, fork/exec 상속 (레슨 signal-handlers-and-safety).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  applyExec,
  applyFork,
  deliverSignal,
  formatSigMask,
  type SigProc,
} from "../linux-signals-and-defaults/model";

export interface HandlerState {
  mode: "safety" | "mask-exec";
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

function buildSafety(ko: boolean): Frame<HandlerState>[] {
  const proc: SigProc = {
    pid: 300,
    ppid: 100,
    pgid: 300,
    sid: 100,
    uid: 1000,
    state: "R",
    dispositions: { SIGTERM: "catch" },
    blocked: [],
    pending: [],
  };
  if (deliverSignal(proc, "SIGTERM").kind !== "caught") throw new Error();

  return [
    {
      state: {
        mode: "safety",
        step: 0,
        topLLabel: ko ? "주 흐름: printf 실행 중" : "Main: inside printf",
        topLSub: ko ? "stdio 내부 잠금 보유" : "holds stdio lock",
        topLTone: "active",
        topRLabel: "SIGTERM (15)",
        topRSub: ko ? "비동기 끼어듦!" : "async interrupt!",
        topRTone: "focus",
        botLLabel: ko ? "주 흐름 잠시 멈춤" : "Main paused mid-call",
        botLSub: ko ? "잠금 쥔 채 대기" : "lock still held",
        botLTone: "focus",
        botRLabel: ko ? "처리기 진입" : "Enter handler",
        botRSub: "on_term(15)",
        botRTone: "active",
        rightBlocked: false,
        verdict: ko
          ? "시그널은 주 흐름이 잠금을 쥔 순간에도 끼어듦"
          : "Signals can interrupt mid-lock!",
        verdictTone: "focus",
      },
      caption: ko
        ? "시그널은 주 흐름이 printf 등 내부 잠금을 쥔 한가운데에도 끼어들 수 있다."
        : "A signal can interrupt main flow right in the middle of printf or malloc.",
    },
    {
      state: {
        mode: "safety",
        step: 1,
        topLLabel: ko ? "주 흐름 (잠금 보유)" : "Main (holds lock)",
        topLSub: ko ? "처리기 끝나길 대기" : "waits for handler",
        topLTone: "dark",
        topRLabel: ko ? "위험한 처리기" : "Unsafe handler",
        topRSub: "printf() / malloc()",
        topRTone: "danger",
        botLLabel: ko ? "잠금 해제 불가" : "Cannot unlock",
        botLSub: ko ? "처리기 복귀 대기" : "waits for handler",
        botLTone: "dark",
        botRLabel: ko ? "같은 잠금 재요청 -> 교착" : "Re-enters lock -> hang",
        botRSub: "signal-safety(7)",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "처리기 안 printf/malloc 호출 -> 교착/버퍼 손상!"
          : "printf/malloc in handler -> deadlock!",
        verdictTone: "danger",
      },
      caption: ko
        ? "처리기 안에서 printf 나 malloc 을 부르면 같은 잠금에 걸려 교착이나 손상이 난다."
        : "Calling non-async-signal-safe printf or malloc inside a handler risks deadlock.",
    },
    {
      state: {
        mode: "safety",
        step: 2,
        topLLabel: ko ? "안전한 처리기" : "Safe handler",
        topLSub: "stop = 1; // flag",
        topLTone: "done",
        topRLabel: ko ? "또는 self-pipe" : "or self-pipe",
        topRSub: "write(pfd, &b, 1)",
        topRTone: "done",
        botLLabel: "volatile sig_atomic_t",
        botLSub: ko ? "표시만 남기고 즉시 복귀" : "set flag & return",
        botLTone: "done",
        botRLabel: ko ? "비동기 안전 호출만" : "Async-signal-safe only",
        botRSub: ko ? "잠금과 버퍼 안전" : "locks stay safe",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "안전 패턴: 처리기는 stop=1 표시만 남기고 복귀"
          : "Safe rule: only flip stop=1 & return",
        verdictTone: "done",
      },
      caption: ko
        ? "처리기는 volatile sig_atomic_t 깃발만 바꾸거나 self-pipe 에 1바이트만 쓴다."
        : "Keep handlers minimal: flip a volatile sig_atomic_t flag or write a self-pipe.",
    },
    {
      state: {
        mode: "safety",
        step: 3,
        topLLabel: ko ? "주 흐름 재개" : "Main loop resumes",
        topLSub: "while (!stop) ...",
        topLTone: "active",
        topRLabel: "stop == 1",
        topRSub: ko ? "종료 요청 확인" : "shutdown requested",
        topRTone: "done",
        botLLabel: ko ? "안전한 정리 수행" : "Run full cleanup",
        botLSub: ko ? "로그 비우기, 파일 삭제" : "flush logs, unlink",
        botLTone: "done",
        botRLabel: "exit(0)",
        botRSub: ko ? "깨끗한 정상 종료" : "clean normal exit",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "주 흐름에서 stop 확인 후 안전하게 정리하고 exit 0"
          : "Main loop sees stop, cleans up, exits 0",
        verdictTone: "done",
      },
      caption: ko
        ? "실제 로그 비우기와 임시 파일 정리는 주 흐름이 stop 깃발을 본 뒤 안전하게 한다."
        : "The main loop sees stop == 1, runs full cleanup safely, and exits 0.",
    },
  ];
}

function buildMaskExec(ko: boolean): Frame<HandlerState>[] {
  const parent: SigProc = {
    pid: 300,
    ppid: 100,
    pgid: 300,
    sid: 100,
    uid: 1000,
    state: "R",
    dispositions: { SIGUSR1: "catch", SIGUSR2: "ignore" },
    blocked: ["SIGUSR1"],
    pending: [],
  };
  const blockedRes = deliverSignal(parent, "SIGUSR1");
  const child = applyFork(parent, 305);
  const execed = applyExec(child);
  if (
    blockedRes.kind !== "blocked-pending" ||
    child.dispositions.SIGUSR1 !== "catch" ||
    child.dispositions.SIGUSR2 !== "ignore" ||
    execed.dispositions.SIGUSR1 !== undefined ||
    execed.dispositions.SIGUSR2 !== "ignore" ||
    formatSigMask(["SIGUSR2"]) !== "0000000000000800"
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "mask-exec",
        step: 0,
        topLLabel: "sigprocmask(BLOCK)",
        topLSub: ko ? "SIGUSR1 차단(SigBlk)" : "block SIGUSR1",
        topLTone: "focus",
        topRLabel: ko ? "SIGUSR1 3회 도착" : "3x SIGUSR1 arrive",
        topRSub: "kill x 3",
        topRTone: "active",
        botLLabel: ko ? "차단 중 호출 0회" : "0 calls while blocked",
        botLSub: "count = 0",
        botLTone: "focus",
        botRLabel: ko ? "SigPnd 비트 1개만 켜짐" : "1 pending bit set",
        botRSub: ko ? "표준 시그널은 합쳐짐" : "coalesced to 1!",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "차단된 표준 시그널은 여러 번 와도 1건으로 합쳐짐"
          : "Blocked standard signals coalesce to 1",
        verdictTone: "focus",
      },
      caption: ko
        ? "차단된 표준 시그널은 대기 비트 1개만 켜져 3번 보내도 1건으로 합쳐진다."
        : "Blocked standard signals use a single pending bit, coalescing 3 sends into 1.",
    },
    {
      state: {
        mode: "mask-exec",
        step: 1,
        topLLabel: "sigprocmask(UNBLOCK)",
        topLSub: ko ? "SIGUSR1 차단 해제" : "unblock SIGUSR1",
        topLTone: "done",
        topRLabel: ko ? "대기 시그널 전달" : "Deliver pending",
        topRSub: ko ? "무시와 다른 점!" : "unlike SIG_IGN!",
        topRTone: "active",
        botLLabel: ko ? "처리기 딱 1번 실행" : "Handler runs once",
        botLSub: "count = 1 (not 3)",
        botLTone: "done",
        botRLabel: ko ? "차단 = 보류, 무시 = 버림" : "block=hold, ign=drop",
        botRSub: "SigBlk vs SigIgn",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "차단 해제 시 딱 1번 전달 (무시는 즉시 버림)"
          : "Unblocking delivers once (ignore drops)",
        verdictTone: "done",
      },
      caption: ko
        ? "차단을 풀면 대기하던 SIGUSR1 이 딱 1번 전달된다. 무시는 곧바로 버린다."
        : "Unblocking delivers the pending signal once, whereas SIG_IGN discards it.",
    },
    {
      state: {
        mode: "mask-exec",
        step: 2,
        topLLabel: ko ? "부모: USR1 잡기" : "Parent: catch USR1",
        topLSub: "SigCgt bit 10",
        topLTone: "active",
        topRLabel: ko ? "부모: USR2 무시" : "Parent: ign USR2",
        topRSub: "SigIgn 0x800",
        topRTone: "focus",
        botLLabel: ko ? "fork 자식: 잡기 상속" : "fork: keeps catch",
        botLSub: ko ? "같은 코드 메모리 복사" : "same code copied",
        botLTone: "done",
        botRLabel: ko ? "fork 자식: 무시 상속" : "fork: keeps ignore",
        botRSub: "SigIgn 0x800",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "fork(): 잡던 시그널과 무시하던 시그널 모두 상속"
          : "fork(): inherits both caught & ignored",
        verdictTone: "active",
      },
      caption: ko
        ? "fork 직후 자식은 부모의 처리기(잡기)와 무시 설정을 모두 물려받는다."
        : "Across fork, the child inherits both caught handlers and ignored dispositions.",
    },
    {
      state: {
        mode: "mask-exec",
        step: 3,
        topLLabel: ko ? "execve(): USR1 잡기" : "execve(): catch USR1",
        topLSub: ko ? "옛 처리기 함수 사라짐" : "old handler gone",
        topLTone: "danger",
        topRLabel: ko ? "execve(): USR2 무시" : "execve(): ign USR2",
        topRSub: "SigIgn 0x800",
        topRTone: "done",
        botLLabel: ko ? "USR1 -> 기본으로 초기화" : "USR1 -> reset default",
        botLSub: ko ? "SigCgt 비트 10 = 0" : "SigCgt bit 10 = 0",
        botLTone: "focus",
        botRLabel: ko ? "USR2 -> 무시 유지!" : "USR2 -> stays ignored!",
        botRSub: "SigIgn 0x800",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "execve(): 잡기는 기본으로, 무시는 그대로 유지"
          : "execve(): caught resets; ignored stays",
        verdictTone: "done",
      },
      caption: ko
        ? "execve 를 지나면 잡던 시그널은 기본으로 돌아가고 무시하던 시그널만 남는다."
        : "Across execve, caught signals reset to default while ignored signals stay ignored.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<HandlerState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "처리기와 안전 패턴" : "Handler & safety", frames: buildSafety(ko) },
    { label: ko ? "차단 합쳐짐, fork/exec" : "Coalesce & fork/exec", frames: buildMaskExec(ko) },
  ];
}

export function describe(s: HandlerState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
