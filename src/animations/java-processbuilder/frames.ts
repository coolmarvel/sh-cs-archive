// 자바 ProcessBuilder 가 프로세스를 띄우는 법 (OS-019). 두 시나리오:
//   start    JDK 21 (리눅스, 기본 POSIX_SPAWN): posix_spawn 으로 jspawnhelper 를 띄우고(첫 exec), 도우미가
//            서술자와 작업 디렉터리를 맞춘 뒤 PATH 를 찾아 진짜 프로그램을 exec 한다(두 번째 exec).
//            끝난 자식은 "process reaper" 스레드가 waitpid 로 거둔다
//   destroy  destroy() 는 그 PID 하나에만 SIGTERM. 종료 값은 0x80 + 시그널 번호(143). 손자는 살아남아 1번이 입양한다.
//            descendants() 로 받아 둔 목록으로 손자를 끝낸다
// 실험(eclipse-temurin:21-jdk, OpenJDK 21.0.13.1)의 strace 와 출력에 맞춘 모형이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SIGTERM = 15;

/** JDK 가 시그널로 끝난 자식에게 주는 종료 값: 셸처럼 0x80 + 시그널 번호 */
export const exitValueOf = (status: { code: number } | { signal: number }) =>
  "signal" in status ? 0x80 + status.signal : status.code;

export interface Proc {
  pid: number;
  ppid: number;
  program: string;
  cwd: string;
  /** 0, 1, 2번이 가리키는 것 */
  fd: [string, string, string];
  state: "run" | "zombie" | "gone";
  status: { code: number } | { signal: number } | null;
}

/** JVM(PID 100)과 그 자손을 줄인 모형 */
export class Jvm {
  procs = new Map<number, Proc>();
  next = 101;
  /** process reaper 스레드가 거둔 종료 값 */
  reaped = new Map<number, number>();

  constructor() {
    this.procs.set(1, {
      pid: 1,
      ppid: 0,
      program: "init",
      cwd: "/",
      fd: ["-", "-", "-"],
      state: "run",
      status: null,
    });
    this.procs.set(100, {
      pid: 100,
      ppid: 1,
      program: "java",
      cwd: "/",
      fd: ["tty", "tty", "tty"],
      state: "run",
      status: null,
    });
  }

  get(pid: number): Proc {
    const p = this.procs.get(pid);
    if (!p) throw new Error(`no pid ${pid}`);
    return p;
  }

  /** posix_spawn: CLONE_VM | CLONE_VFORK 로 만든 자식이 곧장 jspawnhelper 를 exec 한다 (첫 번째 exec) */
  spawnHelper(): number {
    const pid = this.next++;
    this.procs.set(pid, {
      pid,
      ppid: 100,
      program: "jspawnhelper",
      cwd: "/",
      fd: ["pipe", "pipe", "pipe"],
      state: "run",
      status: null,
    });
    return pid;
  }

  /** 도우미가 파이프로 받은 설정을 적용한다: dup2 로 0, 1, 2번, chdir 로 작업 디렉터리 */
  setup(pid: number, cwd: string, stdout: string) {
    const p = this.get(pid);
    if (p.program !== "jspawnhelper") throw new Error("only the helper sets up");
    p.fd = ["pipe", stdout, "pipe"];
    p.cwd = cwd;
  }

  /** 두 번째 exec. PID, 서술자, 작업 디렉터리는 그대로다 */
  exec(pid: number, program: string) {
    this.get(pid).program = program;
  }

  /** 부모가 따로 만든 자식 (sh 가 띄운 sleep 같은 손자) */
  forkFrom(ppid: number, program: string): number {
    const pid = this.next++;
    const parent = this.get(ppid);
    this.procs.set(pid, { ...parent, pid, ppid, program, fd: [...parent.fd], status: null });
    return pid;
  }

  /** 끝나면 좀비가 되고, 그 자식들은 1번에게 간다 */
  exit(pid: number, status: { code: number } | { signal: number }) {
    const p = this.get(pid);
    p.state = "zombie";
    p.status = status;
    for (const c of this.procs.values()) if (c.ppid === pid && c.state !== "gone") c.ppid = 1;
  }

  /** process reaper 스레드의 waitpid. JVM 의 자식만 거둔다 */
  reap(pid: number): number {
    const p = this.get(pid);
    if (p.ppid !== 100 || p.state !== "zombie" || !p.status) throw new Error("nothing to reap");
    p.state = "gone";
    const v = exitValueOf(p.status);
    this.reaped.set(pid, v);
    return v;
  }

  /** Process.destroy(): 그 PID 하나에만 SIGTERM (자손에게는 보내지 않는다) */
  destroy(pid: number) {
    const p = this.get(pid);
    if (p.state === "run") this.exit(pid, { signal: SIGTERM });
  }

  /** ProcessHandle.descendants(): 지금 이 순간의 자손 목록 (나중에 바뀌어도 그대로) */
  descendants(pid: number): number[] {
    const out: number[] = [];
    const walk = (p: number) => {
      for (const c of this.procs.values())
        if (c.ppid === p && c.state === "run") {
          out.push(c.pid);
          walk(c.pid);
        }
    };
    walk(pid);
    return out;
  }
}

export interface View {
  pid: number;
  ppid: number;
  program: string;
  cwd: string;
  fd: readonly string[];
  state: Proc["state"];
}

export type MainDoing =
  | "start"
  | "wait"
  | "returned"
  | "waitFor"
  | "startedSh"
  | "descendants"
  | "destroy"
  | "shDone"
  | "destroyList";

export type ReaperDoing =
  { kind: "none" } | { kind: "wait"; pid: number } | { kind: "reaped"; value: number };

export type ProcState = {
  mode: "start" | "destroy";
  /** JVM 의 두 스레드가 하는 일. 글은 장면이 언어별로 고른다 */
  main: MainDoing;
  reaper: ReaperDoing;
  /** Process 객체가 아는 종료 값 */
  exitValue: number | null;
  /** 받아 둔 descendants() 목록 */
  snapshot: readonly number[] | null;
  procs: readonly View[];
  /** 이번 단계에 시그널이 간 PID */
  signal: number | null;
  focus: "jvm" | number | null;
  done: boolean;
};

export function describe(s: ProcState): string {
  const ps = s.procs.map(
    (p) => `${p.pid}:${p.program}@${p.ppid}:${p.state}:${p.cwd}:${p.fd.join(",")}`,
  );
  return `${s.mode} main ${s.main} reaper ${s.reaper.kind === "none" ? "-" : s.reaper.kind === "wait" ? `wait ${s.reaper.pid}` : `reaped ${s.reaper.value}`} exit ${s.exitValue ?? "-"} list ${s.snapshot?.join(",") ?? "-"} ${ps.join(" ")}`;
}

export function scenarios(locale: Locale): Scenario<ProcState>[] {
  const ko = locale === "ko";
  const say = (k: string, e: string) => (ko ? k : e);

  // 1번은 누군가를 입양했을 때만 보인다
  const snap = (j: Jvm, extra: Omit<ProcState, "procs">): ProcState => {
    const live = [...j.procs.values()].filter((p) => p.pid > 100 && p.state !== "gone");
    const adopted = live.some((p) => p.ppid === 1);
    return {
      ...extra,
      procs: [...(adopted ? [j.get(1)] : []), ...live].map((p) => ({
        pid: p.pid,
        ppid: p.ppid,
        program: p.program,
        cwd: p.cwd,
        fd: [...p.fd],
        state: p.state,
      })),
    };
  };

  const start = (): Frame<ProcState>[] => {
    const j = new Jvm();
    const frames: Frame<ProcState>[] = [];
    let main: MainDoing = "start";
    let reaper: ReaperDoing = { kind: "none" };
    let exitValue: number | null = null;
    const push = (focus: ProcState["focus"], k: string, e: string, done = false) =>
      frames.push({
        state: snap(j, {
          mode: "start",
          main,
          reaper,
          exitValue,
          snapshot: null,
          signal: null,
          focus,
          done,
        }),
        caption: say(k, e),
      });

    push(
      "jvm",
      "main 스레드가 uname 을 띄우려고 start() 를 부릅니다. 1번은 out.txt 로 갑니다.",
      'The main thread calls start() on ProcessBuilder("uname"), sending descriptor 1 to out.txt.',
    );
    const pid = j.spawnHelper();
    main = "wait";
    push(
      pid,
      "posix_spawn 으로 jspawnhelper 라는 도우미를 띄웁니다. 첫 번째 exec 입니다.",
      "The JDK uses posix_spawn to start a helper called jspawnhelper. That is the first exec.",
    );
    j.setup(pid, "/tmp", "out.txt");
    push(
      pid,
      "도우미가 파이프로 받은 설정대로 dup2 로 0, 1, 2번을 맞추고 /tmp 로 chdir 합니다.",
      "Following settings it got through a pipe, the helper sets descriptors 0, 1, 2 with dup2 and chdirs to /tmp.",
    );
    j.exec(pid, "uname");
    main = "returned";
    reaper = { kind: "wait", pid };
    push(
      pid,
      "PATH 에서 찾은 /usr/bin/uname 을 exec 합니다. PID 는 그대로입니다.",
      "It searches PATH in order and execs /usr/bin/uname: the second exec, with the same PID.",
    );
    j.exit(pid, { code: 0 });
    push(
      pid,
      "uname 이 끝나 좀비가 됩니다. reaper 스레드가 waitpid 로 기다리던 순간입니다.",
      "uname ends and becomes a zombie. The process reaper thread was waiting for this moment in waitpid.",
    );
    exitValue = j.reap(pid);
    reaper = { kind: "reaped", value: exitValue };
    main = "waitFor";
    push(
      "jvm",
      "reaper 가 거두어 값을 적어 둡니다. waitFor 를 부르지 않아도 좀비는 남지 않습니다.",
      "The reaper reaps it and records the value. Even without calling waitFor, no zombie stays.",
      true,
    );
    return frames;
  };

  const destroy = (): Frame<ProcState>[] => {
    const j = new Jvm();
    const frames: Frame<ProcState>[] = [];
    const sh = j.spawnHelper();
    j.exec(sh, "sh");
    const sleep = j.forkFrom(sh, "sleep 30");
    let main: MainDoing = "startedSh";
    let reaper: ReaperDoing = { kind: "wait", pid: sh };
    let exitValue: number | null = null;
    let snapshot: number[] | null = null;
    let signal: number | null = null;
    const push = (focus: ProcState["focus"], k: string, e: string, done = false) =>
      frames.push({
        state: snap(j, { mode: "destroy", main, reaper, exitValue, snapshot, signal, focus, done }),
        caption: say(k, e),
      });

    push(
      sh,
      "sh -c 'sleep 30 & wait' 로 sh(101)와 손자 sleep(102)이 떴습니다.",
      "We started sh -c 'sleep 30 & wait'. Under sh (101) is a grandchild, sleep (102).",
    );
    snapshot = j.descendants(sh);
    main = "descendants";
    push(
      "jvm",
      "descendants() 는 지금 이 순간의 자손 목록을 줍니다. [102] 를 받아 둡니다.",
      "descendants() gives the list of descendants at this moment. We keep [102].",
    );
    main = "destroy";
    signal = sh;
    j.destroy(sh);
    push(
      sh,
      "destroy() 는 101 에만 SIGTERM 을 보냅니다. sh 가 끝나자 102 는 1번에게 갑니다.",
      "destroy() sends SIGTERM to 101 alone. As sh ends, 102 is handed to PID 1.",
    );
    signal = null;
    exitValue = j.reap(sh);
    reaper = { kind: "reaped", value: exitValue };
    push(
      "jvm",
      "reaper 가 sh 를 거둡니다. 143 은 128 + 15, 시그널 종료는 0x80 에 번호를 더합니다.",
      "The reaper reaps sh. 143 is 128 + 15: for a signal, the JDK adds its number to 0x80, like a shell.",
    );
    main = "shDone";
    push(
      sleep,
      "sleep(102)은 살아 있지만 sh 가 사라져 descendants() 로는 찾을 수 없습니다.",
      "sleep (102) is still alive, but with sh gone, sh's descendants() cannot find it.",
    );
    signal = sleep;
    j.destroy(sleep);
    main = "destroyList";
    push(
      sleep,
      "받아 둔 목록으로 102 를 destroy 해야 끝납니다. 자손부터 끝내는 것이 순서입니다.",
      "Destroying 102 from the saved list finally ends it. Descendants first is the right order.",
      true,
    );
    return frames;
  };

  return [
    { label: say("start() 의 두 exec", "Two execs in start()"), frames: start() },
    { label: say("destroy 와 손자", "destroy and grandchildren"), frames: destroy() },
  ];
}
