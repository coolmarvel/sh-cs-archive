// 작은 프로세스 표 (OS-019). fork, exec, exit, waitpid 가 표를 어떻게 바꾸는지만 흉내 낸다: 복사되는 것(프로그램, 서술자 표,
// stdio 버퍼, 프로세스 그룹과 세션), 새로 정해지는 것(PID, PPID), 끝난 뒤 남는 것(PID 와 종료 상태), 입양.
// 자바로 치면 Map<Integer, Proc> 하나를 들고 있는 클래스이고, fork 는 Proc 의 복사 생성자다.
export type RunState = "R" | "S" | "Z";

export interface Proc {
  pid: number;
  ppid: number;
  pgid: number;
  sid: number;
  prog: string;
  state: RunState;
  /** 서술자 0, 1, 2 가 가리키는 곳. 끝난 프로세스는 빈 배열 */
  fds: string[];
  /** 아직 write 하지 않은 stdio 버퍼의 줄 */
  buf: string[];
  /** 끝난 뒤 wait 가 읽을 16비트 상태 값 */
  status: number | null;
  subreaper: boolean;
}

export type WaitResult =
  | { kind: "reaped"; pid: number; status: number }
  | { kind: "none" } // WNOHANG: 자식은 있지만 끝난 자식이 없다 (반환 0)
  | { kind: "sleep" } // 끝난 자식이 생길 때까지 잔다
  | { kind: "ECHILD" }; // 기다릴 자식이 없다 (반환 -1)

export type Decoded =
  { kind: "exited" | "signaled" | "stopped"; value: number } | { kind: "continued" };

/** 리눅스가 쓰는 상태 값의 비트 배치: 정상 종료면 상위 8비트에 종료 코드, 시그널로 끝나면 하위 7비트에 번호 */
export const exitStatus = (code: number) => (code & 0xff) << 8;
export const signalStatus = (sig: number) => sig & 0x7f;

export function decode(status: number): Decoded {
  if (status === 0xffff) return { kind: "continued" };
  const low = status & 0x7f;
  if (low === 0) return { kind: "exited", value: (status >> 8) & 0xff };
  if ((status & 0xff) === 0x7f) return { kind: "stopped", value: (status >> 8) & 0xff };
  return { kind: "signaled", value: low };
}

/** 셸이 $? 에 두는 값 */
export function shellStatus(status: number): number {
  const d = decode(status);
  if (d.kind === "exited") return d.value;
  return d.kind === "continued" ? 0 : 128 + d.value;
}

export const TTY = "tty";

export class Kernel {
  readonly procs = new Map<number, Proc>();
  readonly files = new Map<string, string[]>();
  /** 터미널의 앞쪽 프로세스 그룹 */
  foreground = 0;

  constructor(private next: number) {}

  boot(p: Pick<Proc, "pid" | "ppid" | "prog"> & Partial<Proc>): Proc {
    const proc: Proc = {
      pgid: p.pid,
      sid: p.pid,
      state: "R",
      fds: [TTY, TTY, TTY],
      buf: [],
      status: null,
      subreaper: false,
      ...p,
    };
    this.procs.set(proc.pid, proc);
    return proc;
  }

  get(pid: number): Proc {
    const p = this.procs.get(pid);
    if (!p) throw new Error(`no process ${pid}`);
    return p;
  }

  private alive(pid: number): Proc {
    const p = this.get(pid);
    if (p.state === "Z") throw new Error(`process ${pid} has ended`);
    return p;
  }

  children(pid: number): Proc[] {
    return [...this.procs.values()].filter((p) => p.ppid === pid);
  }

  /** 부모가 받는 값은 자식 PID. 자식이 받는 값은 언제나 0 이라 부르는 쪽이 따로 적는다 */
  fork(pid: number): number {
    const p = this.alive(pid);
    const child = this.next++;
    this.procs.set(child, {
      ...p,
      pid: child,
      ppid: pid,
      state: "R",
      fds: [...p.fds],
      buf: [...p.buf],
      status: null,
      subreaper: false, // 물려받지 않는다
    });
    return child;
  }

  /** 프로그램만 바뀐다. stdio 버퍼는 옛 프로그램의 메모리에 있었으므로 사라진다 */
  exec(pid: number, prog: string): void {
    const p = this.alive(pid);
    p.prog = prog;
    p.buf = [];
  }

  setpgid(pid: number, pgid: number): void {
    this.alive(pid).pgid = pgid;
  }

  setsid(pid: number): number {
    const p = this.alive(pid);
    if (p.pgid === pid) throw new Error("EPERM: process group leader");
    p.pgid = pid;
    p.sid = pid;
    return pid;
  }

  redirect(pid: number, fd: number, file: string): void {
    this.alive(pid).fds[fd] = file;
    this.files.set(file, []); // O_CREAT | O_TRUNC
  }

  write(pid: number, fd: number, line: string): void {
    const to = this.alive(pid).fds[fd];
    this.files.set(to, [...(this.files.get(to) ?? []), line]);
  }

  /** stdio: 터미널이면 줄마다 바로 쓰고, 아니면 버퍼에 쌓는다 */
  printf(pid: number, line: string): void {
    const p = this.alive(pid);
    if (p.fds[1] === TTY) this.write(pid, 1, line);
    else p.buf.push(line);
  }

  exit(pid: number, code: number, flush = true): void {
    const p = this.alive(pid);
    if (flush) for (const line of p.buf) this.write(pid, 1, line);
    this.end(p, exitStatus(code));
  }

  kill(pid: number, sig: number): void {
    this.end(this.alive(pid), signalStatus(sig));
  }

  private end(p: Proc, status: number): void {
    // 입양할 곳은 부모를 잃는 순간의 조상 줄에서 찾는다
    const heir = this.reaperOf(p);
    p.state = "Z";
    p.status = status;
    p.fds = [];
    p.buf = [];
    for (const c of this.children(p.pid)) c.ppid = heir;
    const parent = this.procs.get(p.ppid);
    if (parent?.state === "S") parent.state = "R"; // SIGCHLD 와 함께 wait 에서 깨어난다
  }

  /** 가장 가까운 살아 있는 subreaper 조상, 없으면 PID 1 */
  private reaperOf(p: Proc): number {
    let up = this.procs.get(p.ppid);
    while (up) {
      if (up.subreaper && up.state !== "Z") return up.pid;
      up = this.procs.get(up.ppid);
    }
    return 1;
  }

  waitpid(pid: number, target = -1, nohang = false): WaitResult {
    const p = this.alive(pid);
    const kids = this.children(pid).filter((c) => target === -1 || c.pid === target);
    if (kids.length === 0) return { kind: "ECHILD" };
    const done = kids.find((c) => c.state === "Z");
    if (!done) {
      if (nohang) return { kind: "none" };
      p.state = "S";
      return { kind: "sleep" };
    }
    this.procs.delete(done.pid);
    return { kind: "reaped", pid: done.pid, status: done.status! };
  }
}
