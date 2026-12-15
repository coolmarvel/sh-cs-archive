// 리눅스 프로세스와 시그널 애니메이션의 프레임 생성기 (OS-007, CASE-060, CASE-061, CASE-062).
// 프로세스 표는 자바로 치면 Map<Integer, Proc>(PID 가 키), 부모 관계는 ppid 칸이다.
// 시나리오마다 커널이 하는 일(fork, execve, exit, wait, 시그널 전달, 고아 입양)을 한 단계씩 기록한다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type SigScenario = "reap" | "kill" | "orphan";

/** ps 의 STAT 첫 글자: R 실행 중(또는 실행 대기), S 잠듦(기다림), Z 좀비 */
export type Stat = "R" | "S" | "Z";

export interface Proc {
  pid: number;
  ppid: number;
  /** 트리 상자에 쓰는 짧은 이름 */
  name: string;
  /** ps 의 CMD 칸 (좀비는 "[이름] <defunct>") */
  cmd: string;
  stat: Stat;
  /** 상자 둘째 줄: 시그널 처리 방식이나 하는 일 */
  note: string;
}

export interface Signal {
  name: string;
  num: number;
  from: number;
  to: number;
}

/** 끝난 프로세스의 상태: exit 코드, 끝낸 시그널, 셸이 보여 주는 $? */
export type ExitInfo =
  | { kind: "exit"; pid: number; code: number }
  | { kind: "signal"; pid: number; num: number }
  | { kind: "shell"; code: number };

export type SigEvent =
  | "start"
  | "fork"
  | "exec"
  | "wait"
  | "exit"
  | "reap"
  | "send"
  | "handle"
  | "ignore"
  | "kill"
  | "adopt"
  | "end";

export interface SigState {
  scenario: SigScenario;
  event: SigEvent;
  procs: Proc[];
  /** 터미널 줄(맨 위) */
  term: string;
  signal: Signal | null;
  /** 끝난 프로세스의 종료 상태(아래 줄) */
  status: ExitInfo | null;
  /** 지금 일이 일어나는 프로세스 */
  focus: number | null;
}

/** 시그널 번호 (x86-64 리눅스, `kill -l`) */
export const SIG = { SIGTERM: 15, SIGKILL: 9, SIGCHLD: 17 } as const;

const TEXT = {
  ko: {
    pid1: "고아를 거둔다",
    bash: "명령을 읽는다",
    waiting: "wait 로 기다림",
    copy: "fork 로 복사됨",
    sleeping: "30초 잠듦",
    zombie: "상태를 남김",
    termHandler: "TERM: 처리기",
    termIgnore: "TERM: 무시",
    cleaning: "처리기: 정리 중",
    working: "일하는 중",
    // 만들기와 거두기
    reapStart:
      "셸 bash(PID 100)가 읽은 명령: sleep 30. 셸은 명령마다 자식 프로세스를 만들어 실행한다",
    fork: "fork(): 커널이 bash 를 통째로 복사해 자식을 만든다. 자식 PID 200, 부모 PID 100, 처음에는 이름도 bash",
    exec: "execve(): 자식이 자기 안에 sleep 프로그램을 덮어 싣는다. PID 와 부모는 그대로(200, 100)",
    wait: "부모 bash 는 자식이 끝나기를 기다리며 잠든다(S): waitpid(200)",
    exitZ:
      "30초 뒤 sleep 이 끝난다: exit(0). 메모리는 돌려주지만 종료 상태를 부모가 읽을 때까지 표에 남는다: 좀비(Z). 커널이 부모에게 SIGCHLD 를 보낸다",
    reap: "waitpid 가 돌아오며 종료 상태를 받는다: 0. 이제 자식이 표에서 사라진다(거두기). 셸은 이 값을 기억한다($?)",
    reapEnd:
      "끝. 만들기는 fork 와 execve 두 단계, 끝내기는 exit 와 부모의 wait 두 단계. 좀비는 그 사이의 짧은 상태다",
    // SIGTERM 과 SIGKILL
    killStart:
      "작업 프로세스 둘. worker(300): SIGTERM 처리기를 달았다(정리하고 끝내기). stuck(301): SIGTERM 을 무시하도록 해 두었다",
    sendTerm300:
      "kill -TERM 300: 커널이 worker 에 SIGTERM(15) 표시를 해 둔다. 시그널은 받는 쪽 일을 끊고 끼어드는 알림이다",
    handle300:
      "worker 는 처리기가 있어 하던 일을 멈추고 처리기를 실행한다: 임시 파일을 지우고 연결을 닫는다",
    exit300: "처리기가 끝낸다: exit(0). bash 가 거둔다. 종료 상태 0: 정상 종료",
    sendTerm301: "kill -TERM 301: 이번에는 stuck 에게 같은 SIGTERM",
    ignore301: "stuck 은 SIGTERM 을 무시하도록 설정했다(trap '' TERM). 아무 일도 없이 계속 돈다",
    sendKill301:
      "kill -KILL 301: SIGKILL(9). 처리기를 달 수도, 무시할 수도, 막을 수도 없는 시그널이라 커널이 바로 끝낸다",
    killed301:
      "stuck 은 정리할 틈 없이 끝났다. bash 가 wait 로 거두며 받은 상태를 $? 로 보면, 시그널로 끝난 명령은 128 + 시그널 번호: 128 + 9 = 137",
    killEnd:
      "끝. 그래서 끌 때는 먼저 SIGTERM 으로 정리할 기회를 주고, 잠시 기다려도 안 끝나면 SIGKILL 을 보낸다(docker stop, systemd 의 순서)",
    // 고아
    orphanStart: "bash 아래에 parent(PID 400), 그 아래에 parent 가 만든 child(PID 401)",
    exit400: "부모 parent 가 먼저 끝난다: exit(0). bash 가 거둘 때까지 좀비이고, bash 에게 SIGCHLD",
    adopt401:
      "부모가 없어진 child 는 고아다. 커널이 child 의 부모를 바꾼다(입양): ps 의 PPID 칸 400 -> 1. subreaper 로 표시된 조상이 있으면 PID 1 대신 그쪽이 받는다",
    reap400: "bash 가 parent 를 거둔다. child 는 그대로 돈다",
    exit401: "child 가 끝나면 좀비가 되고, SIGCHLD 는 이제 새 부모에게 간다: PID 1",
    reap401:
      "systemd 가 wait 로 child 를 거둔다. 고아는 systemd 가 맡아 거두므로 좀비로 쌓이지 않는다",
    orphanEnd:
      "끝. 좀비가 쌓이는 것은 부모가 살아 있으면서 wait 를 하지 않을 때다. 그때는 부모를 고치거나 끝내야 한다(끝내면 자식은 systemd 가 거둔다)",
  },
  en: {
    pid1: "reaps orphans",
    bash: "reads commands",
    waiting: "waiting in wait",
    copy: "copied by fork",
    sleeping: "sleeping 30 s",
    zombie: "keeps its status",
    termHandler: "TERM: handler",
    termIgnore: "TERM: ignored",
    cleaning: "handler running",
    working: "working",
    reapStart:
      "bash (PID 100) read the command sleep 30. A shell runs each command in a child process it creates",
    fork: "fork(): the kernel copies bash whole into child PID 200. Its parent is 100, and at first its name is bash too",
    exec: "execve(): child 200 loads the sleep program over itself. The PID stays 200 and the parent stays 100",
    wait: "The parent bash sleeps (S) in waitpid(200) until the child finishes",
    exitZ:
      "After 30 s sleep ends with exit(0). Its memory is freed, but it stays in the table until the parent reads its exit status: a zombie (Z). The kernel sends SIGCHLD to the parent",
    reap: "waitpid returns with exit status 0, and 200 leaves the table (reaping). The shell keeps the value in $?",
    reapEnd:
      "Done. Creating takes two steps, fork and execve, and ending takes two, exit and the parent's wait. A zombie is the short state in between",
    killStart:
      "Two workers: 300 has a SIGTERM handler (clean up, then exit), and 301 was set to ignore SIGTERM",
    sendTerm300:
      "kill -TERM 300: the kernel marks SIGTERM (15) pending on 300. A signal is a notice that interrupts whatever the receiver is doing",
    handle300:
      "300 has a handler, so it stops its work and runs the handler: delete temporary files, close connections",
    exit300: "The handler calls exit(0) and bash reaps it. Exit status 0: a clean exit",
    sendTerm301: "kill -TERM 301: the same SIGTERM goes to 301",
    ignore301: "301 set SIGTERM to be ignored (trap '' TERM). Nothing happens and it keeps running",
    sendKill301:
      "kill -KILL 301: SIGKILL (9) cannot be handled, ignored or blocked. The kernel ends the process at once",
    killed301:
      "301 ended with no chance to clean up. When bash reaps it with wait, $? shows a command ended by a signal as 128 + the signal number: 128 + 9 = 137",
    killEnd:
      "Done. That is why shutdown sends SIGTERM first to allow cleanup, waits a while, and only then sends SIGKILL (the order docker stop and systemd use)",
    orphanStart: "Under bash is 400, and 400 has created child 401",
    exit400:
      "Parent 400 ends first (exit). 400 is a zombie until bash reaps it, and bash gets SIGCHLD",
    adopt401:
      "With its parent gone, 401 is an orphan. The kernel changes 401's parent to PID 1 (adoption). The PPID column in ps changes from 400 to 1. An ancestor marked as a subreaper would take it instead of PID 1",
    reap400: "bash reaps 400. 401 keeps running",
    exit401: "When 401 ends it becomes a zombie, and SIGCHLD now goes to its new parent, PID 1",
    reap401:
      "PID 1 reaps 401 with wait. Orphans are taken over and reaped by PID 1, so they do not pile up as zombies",
    orphanEnd:
      "Done. Zombies pile up only when a parent stays alive without calling wait. Then the parent must be fixed or ended (once it ends, PID 1 reaps the children)",
  },
} as const;

type Text = (typeof TEXT)[Locale];

class Recorder {
  frames: Frame<SigState>[] = [];
  state: SigState;
  constructor(scenario: SigScenario, procs: Proc[], term: string) {
    this.state = { scenario, event: "start", procs, term, signal: null, status: null, focus: null };
  }
  push(patch: Partial<SigState>, caption: string) {
    this.state = { ...this.state, signal: null, focus: null, ...patch };
    const s = this.state;
    this.frames.push({
      state: {
        ...s,
        procs: s.procs.map((p) => ({ ...p })),
        signal: s.signal ? { ...s.signal } : null,
      },
      caption,
    });
  }
  /** 프로세스 하나 바꾸기 */
  set(pid: number, patch: Partial<Proc>): Proc[] {
    return this.state.procs.map((p) => (p.pid === pid ? { ...p, ...patch } : p));
  }
  remove(pid: number): Proc[] {
    return this.state.procs.filter((p) => p.pid !== pid);
  }
}

const zombieCmd = (name: string) => `[${name}] <defunct>`;

function base(t: Text): Proc[] {
  return [
    { pid: 1, ppid: 0, name: "systemd", cmd: "systemd", stat: "S", note: t.pid1 },
    { pid: 100, ppid: 1, name: "bash", cmd: "bash", stat: "S", note: t.bash },
  ];
}

function reapFrames(t: Text): Frame<SigState>[] {
  const r = new Recorder("reap", base(t), "$ sleep 30");
  r.push({ event: "start", focus: 100, procs: r.set(100, { stat: "R" }) }, t.reapStart);
  r.push(
    {
      event: "fork",
      focus: 200,
      procs: [
        ...r.state.procs,
        { pid: 200, ppid: 100, name: "bash", cmd: "bash", stat: "R", note: t.copy },
      ],
    },
    t.fork,
  );
  r.push(
    {
      event: "exec",
      focus: 200,
      procs: r.set(200, { name: "sleep", cmd: "sleep 30", stat: "S", note: t.sleeping }),
    },
    t.exec,
  );
  r.push({ event: "wait", focus: 100, procs: r.set(100, { stat: "S", note: t.waiting }) }, t.wait);
  r.push(
    {
      event: "exit",
      focus: 200,
      procs: r.set(200, { stat: "Z", cmd: zombieCmd("sleep"), note: t.zombie }),
      signal: { name: "SIGCHLD", num: SIG.SIGCHLD, from: 200, to: 100 },
      status: { kind: "exit", pid: 200, code: 0 },
    },
    t.exitZ,
  );
  r.push(
    {
      event: "reap",
      focus: 100,
      procs: r
        .remove(200)
        .map((p) => (p.pid === 100 ? { ...p, stat: "R" as const, note: t.bash } : p)),
      status: { kind: "shell", code: 0 },
      term: "$ echo $?",
    },
    t.reap,
  );
  r.push({ event: "end", procs: r.set(100, { stat: "S" }) }, t.reapEnd);
  return r.frames;
}

function killFrames(t: Text): Frame<SigState>[] {
  const r = new Recorder(
    "kill",
    [
      ...base(t),
      { pid: 300, ppid: 100, name: "worker", cmd: "worker", stat: "S", note: t.termHandler },
      { pid: 301, ppid: 100, name: "stuck", cmd: "stuck", stat: "S", note: t.termIgnore },
    ],
    "$ worker & stuck &",
  );
  r.push({ event: "start" }, t.killStart);
  const term = { name: "SIGTERM", num: SIG.SIGTERM, from: 100, to: 300 };
  r.push({ event: "send", focus: 300, term: "$ kill -TERM 300", signal: term }, t.sendTerm300);
  r.push(
    { event: "handle", focus: 300, procs: r.set(300, { stat: "R", note: t.cleaning }) },
    t.handle300,
  );
  r.push(
    { event: "reap", procs: r.remove(300), status: { kind: "exit", pid: 300, code: 0 } },
    t.exit300,
  );
  r.push(
    {
      event: "send",
      focus: 301,
      term: "$ kill -TERM 301",
      signal: { ...term, to: 301 },
      status: null,
    },
    t.sendTerm301,
  );
  r.push({ event: "ignore", focus: 301 }, t.ignore301);
  r.push(
    {
      event: "send",
      focus: 301,
      term: "$ kill -KILL 301",
      signal: { name: "SIGKILL", num: SIG.SIGKILL, from: 100, to: 301 },
    },
    t.sendKill301,
  );
  r.push(
    {
      event: "kill",
      procs: r.remove(301),
      // stuck 은 배경 작업이라 kill 명령 자신의 $? 는 0 이다. 137 은 셸이 301 을 기다려 거둘 때 받는 값
      term: "$ wait 301; echo $?",
      status: { kind: "signal", pid: 301, num: SIG.SIGKILL },
    },
    t.killed301,
  );
  r.push({ event: "end" }, t.killEnd);
  return r.frames;
}

function orphanFrames(t: Text): Frame<SigState>[] {
  const r = new Recorder(
    "orphan",
    [
      ...base(t),
      { pid: 400, ppid: 100, name: "parent", cmd: "parent", stat: "S", note: t.working },
      { pid: 401, ppid: 400, name: "child", cmd: "child", stat: "S", note: t.working },
    ],
    "$ parent &",
  );
  r.push({ event: "start" }, t.orphanStart);
  r.push(
    {
      event: "exit",
      focus: 400,
      procs: r.set(400, { stat: "Z", cmd: zombieCmd("parent"), note: t.zombie }),
      signal: { name: "SIGCHLD", num: SIG.SIGCHLD, from: 400, to: 100 },
      status: { kind: "exit", pid: 400, code: 0 },
    },
    t.exit400,
  );
  r.push({ event: "adopt", focus: 401, procs: r.set(401, { ppid: 1 }) }, t.adopt401);
  r.push({ event: "reap", focus: 100, procs: r.remove(400), status: null }, t.reap400);
  r.push(
    {
      event: "exit",
      focus: 401,
      procs: r.set(401, { stat: "Z", cmd: zombieCmd("child"), note: t.zombie }),
      signal: { name: "SIGCHLD", num: SIG.SIGCHLD, from: 401, to: 1 },
      status: { kind: "exit", pid: 401, code: 0 },
    },
    t.exit401,
  );
  r.push({ event: "reap", focus: 1, procs: r.remove(401) }, t.reap401);
  r.push({ event: "end", status: null }, t.orphanEnd);
  return r.frames;
}

export function sigFrames(scenario: SigScenario, locale: Locale): Frame<SigState>[] {
  const t = TEXT[locale];
  if (scenario === "reap") return reapFrames(t);
  if (scenario === "kill") return killFrames(t);
  return orphanFrames(t);
}
