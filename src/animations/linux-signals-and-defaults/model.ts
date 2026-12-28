// 리눅스 시그널 전달, kill 권한/대상, 차단/합쳐짐, fork/exec 상속, 종료 상태 공용 모형 (OS-007).
// signal(7), sigaction(2), kill(2), sigprocmask(2), execve(2), wait(2), pid_namespaces(7) 규칙을 따른다.

export type SignalName =
  | "SIGHUP"
  | "SIGINT"
  | "SIGQUIT"
  | "SIGKILL"
  | "SIGUSR1"
  | "SIGSEGV"
  | "SIGUSR2"
  | "SIGPIPE"
  | "SIGTERM"
  | "SIGCHLD"
  | "SIGCONT"
  | "SIGSTOP"
  | "SIGTSTP";

export type DefaultAction = "Term" | "Ign" | "Core" | "Stop" | "Cont";
export type Disposition = "default" | "ignore" | "catch";
export type ProcState = "R" | "S" | "D" | "T" | "t" | "Z";

export interface SignalMeta {
  name: SignalName;
  /** x86-64 / ARM 기준 표준 시그널 번호 */
  num: number;
  defaultAction: DefaultAction;
  catchable: boolean;
}

export const SIGNALS: Record<SignalName, SignalMeta> = {
  SIGHUP: { name: "SIGHUP", num: 1, defaultAction: "Term", catchable: true },
  SIGINT: { name: "SIGINT", num: 2, defaultAction: "Term", catchable: true },
  SIGQUIT: { name: "SIGQUIT", num: 3, defaultAction: "Core", catchable: true },
  SIGKILL: { name: "SIGKILL", num: 9, defaultAction: "Term", catchable: false },
  SIGUSR1: { name: "SIGUSR1", num: 10, defaultAction: "Term", catchable: true },
  SIGSEGV: { name: "SIGSEGV", num: 11, defaultAction: "Core", catchable: true },
  SIGUSR2: { name: "SIGUSR2", num: 12, defaultAction: "Term", catchable: true },
  SIGPIPE: { name: "SIGPIPE", num: 13, defaultAction: "Term", catchable: true },
  SIGTERM: { name: "SIGTERM", num: 15, defaultAction: "Term", catchable: true },
  SIGCHLD: { name: "SIGCHLD", num: 17, defaultAction: "Ign", catchable: true },
  SIGCONT: { name: "SIGCONT", num: 18, defaultAction: "Cont", catchable: true },
  SIGSTOP: { name: "SIGSTOP", num: 19, defaultAction: "Stop", catchable: false },
  SIGTSTP: { name: "SIGTSTP", num: 20, defaultAction: "Stop", catchable: true },
};

export interface SigProc {
  pid: number;
  ppid: number;
  pgid: number;
  sid: number;
  uid: number;
  state: ProcState;
  isPid1?: boolean;
  dispositions: Partial<Record<SignalName, Disposition>>;
  blocked: readonly SignalName[];
  pending: readonly SignalName[];
}

export interface SenderCred {
  pid: number;
  pgid: number;
  sid: number;
  uid: number;
  /** CAP_KILL 특권 보유 여부 */
  privileged?: boolean;
}

export type DeliverOutcome =
  | { kind: "terminated"; signal: SignalName; shellCode: number; core: boolean }
  | { kind: "caught"; signal: SignalName }
  | {
      kind: "ignored";
      signal: SignalName;
      reason: "disposition" | "default-ign" | "pid1-unhandled";
    }
  | { kind: "stopped"; signal: SignalName; nextState: "T" }
  | { kind: "continued"; signal: SignalName; nextState: "S" }
  | { kind: "blocked-pending"; signal: SignalName; pendingCount: 1 }
  | { kind: "pending-in-T"; signal: SignalName }
  | { kind: "delayed-in-D"; signal: SignalName }
  | { kind: "no-effect-zombie"; signal: SignalName };

/**
 * sigaction(2): SIGKILL 과 SIGSTOP 은 act != NULL 이면 SIG_DFL 이라도 EINVAL 을 반환한다.
 * (참고: sigprocmask(2) 의 차단 요청은 오류 없이 조용히 무시된다.)
 */
export function canSetDisposition(
  sig: SignalName,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 무엇으로 바꾸려 하든 결과가 같음을 보이려고 받는다
  _disp: Disposition,
): { ok: boolean; errno: "EINVAL" | null } {
  if (!SIGNALS[sig].catchable) {
    return { ok: false, errno: "EINVAL" };
  }
  return { ok: true, errno: null };
}

/** kill(2) 권한 검사: CAP_KILL, UID 일치, 또는 같은 세션의 SIGCONT */
export function canSendSignal(
  sender: SenderCred,
  target: Pick<SigProc, "uid" | "sid">,
  sig: SignalName | 0,
): { ok: boolean; errno: "EPERM" | null } {
  if (sender.privileged) return { ok: true, errno: null };
  if (sender.uid === target.uid) return { ok: true, errno: null };
  if (sig === "SIGCONT" && sender.sid === target.sid) return { ok: true, errno: null };
  return { ok: false, errno: "EPERM" };
}

/**
 * kill(2) 의 pid 인자 규칙에 따라 후보 프로세스 목록을 구한다.
 * 실제 전달 가능 여부는 각 후보에 대해 canSendSignal() 로 별도 판정한다.
 */
export function resolveKillTargets(
  sender: SenderCred,
  procs: readonly SigProc[],
  targetPid: number,
): SigProc[] {
  if (targetPid > 0) {
    return procs.filter((p) => p.pid === targetPid);
  }
  if (targetPid === 0) {
    return procs.filter((p) => p.pgid === sender.pgid);
  }
  if (targetPid === -1) {
    // 리눅스 kill(2): PID 1 과 호출자 자신 제외
    return procs.filter((p) => p.pid !== 1 && p.pid !== sender.pid);
  }
  const pgid = -targetPid;
  return procs.filter((p) => p.pgid === pgid);
}

/** 시그널 한 건을 프로세스에 전달했을 때의 커널 판정 */
export function deliverSignal(
  proc: SigProc,
  sig: SignalName,
  options?: { fromOuterNamespace?: boolean },
): DeliverOutcome {
  const meta = SIGNALS[sig];
  if (proc.state === "Z") {
    return { kind: "no-effect-zombie", signal: sig };
  }
  if (proc.state === "D") {
    return { kind: "delayed-in-D", signal: sig };
  }

  const disp: Disposition = meta.catchable ? (proc.dispositions[sig] ?? "default") : "default";

  // pid_namespaces(7): 네임스페이스 PID 1 은 처리기 없는 시그널을 무시 (바깥 네임스페이스의 SIGKILL/SIGSTOP 예외)
  if (proc.isPid1) {
    const outerForce = options?.fromOuterNamespace && !meta.catchable;
    if (!outerForce && disp !== "catch") {
      return { kind: "ignored", signal: sig, reason: "pid1-unhandled" };
    }
  }

  // 리눅스 sig_ignored(): 무시(SIG_IGN) 설정된 시그널은 차단 여부와 무관하게 대기열에 넣지 않고 즉시 버린다
  if (disp === "ignore") {
    return { kind: "ignored", signal: sig, reason: "disposition" };
  }

  // 멈춘(T) 상태 프로세스: SIGKILL 은 즉시 종료, SIGCONT 는 재개, 그 밖의 시그널은 깨어날 때까지 보류된다
  if (proc.state === "T" && sig !== "SIGKILL" && sig !== "SIGCONT") {
    return { kind: "pending-in-T", signal: sig };
  }

  if (meta.catchable && proc.blocked.includes(sig)) {
    // 표준 시그널은 대기 비트 1개만 켜지므로 여러 번 와도 1건으로 합쳐진다
    return { kind: "blocked-pending", signal: sig, pendingCount: 1 };
  }

  if (disp === "catch") {
    return { kind: "caught", signal: sig };
  }

  switch (meta.defaultAction) {
    case "Term":
      return { kind: "terminated", signal: sig, shellCode: 128 + meta.num, core: false };
    case "Core":
      return { kind: "terminated", signal: sig, shellCode: 128 + meta.num, core: true };
    case "Ign":
      return { kind: "ignored", signal: sig, reason: "default-ign" };
    case "Stop":
      return { kind: "stopped", signal: sig, nextState: "T" };
    case "Cont":
      return { kind: "continued", signal: sig, nextState: "S" };
  }
}

/** fork(2): 잡던 시그널과 무시하던 시그널, 차단 마스크를 모두 물려받고 대기 시그널은 비운다 */
export function applyFork(parent: SigProc, childPid: number): SigProc {
  return {
    ...parent,
    pid: childPid,
    ppid: parent.pid,
    isPid1: false,
    dispositions: { ...parent.dispositions },
    blocked: [...parent.blocked],
    pending: [],
  };
}

/** execve(2): 잡던 시그널은 기본으로 되돌리고, 무시하던 시그널과 차단 마스크는 유지한다 */
export function applyExec(proc: SigProc): SigProc {
  const nextDisp: Partial<Record<SignalName, Disposition>> = {};
  for (const [k, v] of Object.entries(proc.dispositions) as [SignalName, Disposition][]) {
    if (v === "ignore") nextDisp[k] = "ignore";
  }
  return {
    ...proc,
    dispositions: nextDisp,
    blocked: [...proc.blocked],
  };
}

/** /proc/PID/status 의 16자리 16진수 시그널 비트마스크(오른쪽부터 N번째 비트) */
export function formatSigMask(sigs: readonly SignalName[]): string {
  let bits = 0n;
  for (const s of sigs) {
    bits |= 1n << BigInt(SIGNALS[s].num - 1);
  }
  return bits.toString(16).padStart(16, "0");
}

/** 셸 $? 계산: 정상 exit(n) 은 하위 8비트, 치명적 시그널 N 은 128 + N */
export function shellExitCode(
  outcome: { kind: "exit"; code: number } | { kind: "signal"; signal: SignalName },
): number {
  if (outcome.kind === "exit") return outcome.code & 0xff;
  return 128 + SIGNALS[outcome.signal].num;
}
