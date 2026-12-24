// kill: 대상 지정(PID, -PGID, 0, -1)과 보낼 권한 (레슨 kill-targets-and-permissions).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  canSendSignal,
  resolveKillTargets,
  type SenderCred,
  type SigProc,
} from "../linux-signals-and-defaults/model";

export interface KillTargetCell {
  id: string;
  label: string;
  sub: string;
  tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  hit: boolean;
}

export type KillState =
  | {
      mode: "targets";
      step: number;
      cmdLabel: string;
      cmdSub: string;
      cells: KillTargetCell[];
      verdict: string;
      verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
    }
  | {
      mode: "perms";
      step: number;
      senderLabel: string;
      senderSub: string;
      senderTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      targetLabel: string;
      targetSub: string;
      targetTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      resultLabel: string;
      resultSub: string;
      resultTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      blocked: boolean;
      verdict: string;
      verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
    };

function buildTargets(ko: boolean): Frame<KillState>[] {
  const sender: SenderCred = { pid: 100, pgid: 100, sid: 100, uid: 1000 };
  const procs: SigProc[] = [
    {
      pid: 1,
      ppid: 0,
      pgid: 1,
      sid: 1,
      uid: 0,
      state: "S",
      isPid1: true,
      dispositions: {},
      blocked: [],
      pending: [],
    },
    {
      pid: 100,
      ppid: 1,
      pgid: 100,
      sid: 100,
      uid: 1000,
      state: "S",
      dispositions: {},
      blocked: [],
      pending: [],
    },
    {
      pid: 200,
      ppid: 100,
      pgid: 200,
      sid: 100,
      uid: 1000,
      state: "S",
      dispositions: {},
      blocked: [],
      pending: [],
    },
    {
      pid: 201,
      ppid: 200,
      pgid: 200,
      sid: 100,
      uid: 1000,
      state: "S",
      dispositions: {},
      blocked: [],
      pending: [],
    },
    {
      pid: 202,
      ppid: 200,
      pgid: 200,
      sid: 100,
      uid: 1000,
      state: "S",
      dispositions: {},
      blocked: [],
      pending: [],
    },
  ];
  if (
    resolveKillTargets(sender, procs, 201)
      .map((p) => p.pid)
      .join(",") !== "201" ||
    resolveKillTargets(sender, procs, -200)
      .map((p) => p.pid)
      .join(",") !== "200,201,202" ||
    resolveKillTargets(sender, procs, -1)
      .map((p) => p.pid)
      .join(",") !== "200,201,202"
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "targets",
        step: 0,
        cmdLabel: "kill 201",
        cmdSub: ko ? "pid > 0: 기본 SIGTERM(15)" : "pid > 0: default SIGTERM(15)",
        cells: [
          { id: "p0", label: "PID 200", sub: "PGID 200", tone: "dark", hit: false },
          {
            id: "p1",
            label: "PID 201",
            sub: ko ? "SIGTERM 수신!" : "gets SIGTERM!",
            tone: "done",
            hit: true,
          },
          { id: "p2", label: "PID 202", sub: "PGID 200", tone: "dark", hit: false },
        ],
        verdict: ko
          ? "양수 PID: 해당 프로세스 하나만 시그널 수신"
          : "Positive PID: signals one process only",
        verdictTone: "active",
      },
      caption: ko
        ? "kill 에 양수 PID 를 주면 기본 SIGTERM 이 그 프로세스 하나에만 간다."
        : "A positive PID sends default SIGTERM to that single process only.",
    },
    {
      state: {
        mode: "targets",
        step: 1,
        cmdLabel: "kill -TERM -- -200",
        cmdSub: ko ? "pid < -1: 그룹 200 전체" : "pid < -1: entire PGID 200",
        cells: [
          {
            id: "p0",
            label: "PID 200",
            sub: ko ? "그룹 200 수신!" : "PGID 200 hit!",
            tone: "focus",
            hit: true,
          },
          {
            id: "p1",
            label: "PID 201",
            sub: ko ? "그룹 200 수신!" : "PGID 200 hit!",
            tone: "focus",
            hit: true,
          },
          {
            id: "p2",
            label: "PID 202",
            sub: ko ? "그룹 200 수신!" : "PGID 200 hit!",
            tone: "focus",
            hit: true,
          },
        ],
        verdict: ko
          ? "음수 -PGID (-- 필수): 그룹 200 셋 모두 종료"
          : "Negative -PGID (with --): hits whole group",
        verdictTone: "focus",
      },
      caption: ko
        ? "음수 -200 을 넘기면 PGID 200 에 속한 부모와 자식 모두가 한 번에 받는다."
        : "Passing -200 targets every process in process group 200 at once.",
    },
    {
      state: {
        mode: "targets",
        step: 2,
        cmdLabel: "kill(-1, sig)",
        cmdSub: ko ? "허용 전체 (비교: kill 0 내 그룹)" : "all allowed (kill 0: own grp)",
        cells: [
          {
            id: "p0",
            label: "PID 1 (init)",
            sub: ko ? "-1 에서 제외" : "skip in -1",
            tone: "ghost",
            hit: false,
          },
          {
            id: "p1",
            label: "PID 100 self",
            sub: ko ? "리눅스 -1 제외" : "skip (Linux)",
            tone: "ghost",
            hit: false,
          },
          {
            id: "p2",
            label: ko ? "허용된 나머지" : "other allowed",
            sub: ko ? "-1 시 모두 수신" : "all hit by -1",
            tone: "danger",
            hit: true,
          },
        ],
        verdict: ko
          ? "pid=0 내 그룹, pid=-1 은 PID 1/자신 제외 전체"
          : "pid=0 own group; pid=-1 all except 1 & self",
        verdictTone: "danger",
      },
      caption: ko
        ? "kill(0) 은 내 프로세스 그룹에, kill(-1) 은 PID 1 과 자신을 뺀 전체에 보낸다."
        : "kill(0) hits your own group; kill(-1) hits all permitted except PID 1 and self.",
    },
    {
      state: {
        mode: "targets",
        step: 3,
        cmdLabel: "kill -0 PID",
        cmdSub: ko ? "시그널 0: 보내지 않고 검사만" : "signal 0: probe only",
        cells: [
          {
            id: "p0",
            label: ko ? "살아 있음" : "exists & OK",
            sub: ko ? "반환값 0" : "returns 0",
            tone: "done",
            hit: true,
          },
          {
            id: "p1",
            label: ko ? "없는 PID" : "missing PID",
            sub: "ESRCH",
            tone: "danger",
            hit: false,
          },
          {
            id: "p2",
            label: ko ? "권한 없음" : "no permission",
            sub: "EPERM",
            tone: "danger",
            hit: false,
          },
        ],
        verdict: ko
          ? "kill -0: 시그널 없이 생존(ESRCH)과 권한(EPERM) 확인"
          : "kill -0: checks existence (ESRCH) & perms",
        verdictTone: "done",
      },
      caption: ko
        ? "시그널 0 은 실제 시그널을 보내지 않고 프로세스 존재와 권한만 검사한다."
        : "Signal 0 sends no signal; it only checks whether the process exists and allows access.",
    },
  ];
}

function buildPerms(ko: boolean): Frame<KillState>[] {
  const sh: SenderCred = { pid: 100, pgid: 100, sid: 100, uid: 1000 };
  const root: SenderCred = { pid: 90, pgid: 90, sid: 90, uid: 0, privileged: true };
  const shTarget = { uid: 1000, sid: 100 };
  const aliceTarget = { uid: 2000, sid: 200 };
  const sameSessionTarget = { uid: 2000, sid: 100 };

  if (
    !canSendSignal(sh, shTarget, "SIGTERM").ok ||
    canSendSignal(sh, aliceTarget, "SIGTERM").errno !== "EPERM" ||
    !canSendSignal(root, aliceTarget, "SIGTERM").ok ||
    !canSendSignal(sh, sameSessionTarget, "SIGCONT").ok
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "perms",
        step: 0,
        senderLabel: "sh (UID 1000)",
        senderSub: "kill -TERM 310",
        senderTone: "active",
        targetLabel: "PID 310 (sh)",
        targetSub: "ruid/suid 1000",
        targetTone: "done",
        resultLabel: ko ? "전달 허용 (0)" : "Allowed (0)",
        resultSub: ko ? "UID 일치" : "matching UID",
        resultTone: "done",
        blocked: false,
        verdict: ko
          ? "조건 1: 보낸 쪽과 받는 쪽 UID 가 같으면 허용"
          : "Rule 1: matching UID is allowed",
        verdictTone: "done",
      },
      caption: ko
        ? "보내는 쪽의 실제/유효 UID 가 받는 쪽의 실제/저장 UID 와 같으면 허용된다."
        : "Sending succeeds when sender real/effective UID matches target real/saved UID.",
    },
    {
      state: {
        mode: "perms",
        step: 1,
        senderLabel: "sh (UID 1000)",
        senderSub: "kill -TERM 420",
        senderTone: "danger",
        targetLabel: "PID 420 (alice)",
        targetSub: "UID 2000, sid 200",
        targetTone: "danger",
        resultLabel: "EPERM",
        resultSub: "Operation not permitted",
        resultTone: "danger",
        blocked: true,
        verdict: ko
          ? "다른 사용자 프로세스는 EPERM 으로 거부!"
          : "Another user's process -> EPERM!",
        verdictTone: "danger",
      },
      caption: ko
        ? "일반 사용자는 다른 사용자 소유의 프로세스에 시그널을 보낼 수 없다(EPERM)."
        : "An unprivileged user cannot signal another user's process (EPERM).",
    },
    {
      state: {
        mode: "perms",
        step: 2,
        senderLabel: "root (CAP_KILL)",
        senderSub: "kill -TERM 420",
        senderTone: "focus",
        targetLabel: "PID 420 (alice)",
        targetSub: "UID 2000",
        targetTone: "done",
        resultLabel: ko ? "전달 허용 (0)" : "Allowed (0)",
        resultSub: ko ? "CAP_KILL 특권" : "CAP_KILL privilege",
        resultTone: "done",
        blocked: false,
        verdict: ko
          ? "조건 2: CAP_KILL(root) 특권이면 누구에게나 허용"
          : "Rule 2: CAP_KILL (root) can signal anyone",
        verdictTone: "focus",
      },
      caption: ko
        ? "CAP_KILL 특권(보통 root)을 가진 프로세스는 다른 사용자 프로세스에도 보낸다."
        : "A process holding CAP_KILL (typically root) may signal any user's process.",
    },
    {
      state: {
        mode: "perms",
        step: 3,
        senderLabel: "sh (sid 100)",
        senderSub: "kill -CONT 421",
        senderTone: "active",
        targetLabel: "PID 421 (alice)",
        targetSub: "UID 2000, sid 100",
        targetTone: "focus",
        resultLabel: ko ? "SIGCONT 허용 (0)" : "SIGCONT allowed (0)",
        resultSub: ko ? "같은 세션 예외" : "same-session rule",
        resultTone: "done",
        blocked: false,
        verdict: ko
          ? "조건 3: SIGCONT 만은 같은 세션이면 UID 달라도 허용"
          : "Rule 3: SIGCONT allowed in same session",
        verdictTone: "done",
      },
      caption: ko
        ? "SIGCONT 하나만은 UID 가 달라도 같은 세션에 속한 프로세스라면 보낼 수 있다."
        : "Uniquely, SIGCONT is permitted across different UIDs within the same session.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<KillState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "대상 지정 (PID/-PGID)" : "Targets (PID/-PGID)", frames: buildTargets(ko) },
    { label: ko ? "보낼 권한 3조건" : "3 permission rules", frames: buildPerms(ko) },
  ];
}

export function describe(s: KillState): string {
  if (s.mode === "targets") {
    return `targets step=${s.step} cmd=${s.cmdLabel} hits=${s.cells.filter((c) => c.hit).length}`;
  }
  return `perms step=${s.step} blocked=${s.blocked} res=${s.resultLabel}`;
}
