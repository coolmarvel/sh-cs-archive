// exec: 프로그램만 갈아 끼운다 (OS-019). 세 시나리오:
//   swap  execve 가 무엇을 남기고 무엇을 바꾸나 (execve(2), signal(7) 의 규칙을 작은 모형으로 돌린다)
//   fail  exec 가 실패하면 다음 줄로 돌아온다. 그 자리의 _exit(127)
//   loop  _exit 를 빠뜨리면 자식이 부모의 반복문을 이어 돌아 프로세스가 2 의 거듭제곱으로 는다
// 자바로 치면 exec 는 객체(프로세스)는 그대로 두고 그 안의 필드 대부분을 새 클래스의 초깃값으로 덮어쓰는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Fd {
  /** 서술자 번호들 (0, 1, 2 는 한 칸으로 묶어 보인다) */
  nums: string;
  what: string;
  /** 읽고 쓰는 위치 (파일만) */
  pos?: number;
  cloexec: boolean;
  open: boolean;
}

export interface ExecView {
  pid: number;
  ppid: number;
  program: string;
  /** stdio 버퍼에 남은 글. exec 뒤에는 메모리와 함께 사라진다 */
  buffer: string | null;
  fds: readonly Fd[];
  usr1: "handler" | "default";
  usr2: "ignore" | "default";
  threads: number;
  cwd: string;
}

/** execve 의 규칙: PID 와 열린 파일과 설정은 남기고, 메모리와 잡던 시그널과 다른 스레드는 버린다 */
export function execve(p: ExecView, program: string): ExecView {
  return {
    ...p,
    program,
    buffer: null,
    fds: p.fds.map((fd) => (fd.cloexec ? { ...fd, open: false } : fd)),
    usr1: p.usr1 === "handler" ? "default" : p.usr1,
    usr2: p.usr2,
    threads: 1,
  };
}

export interface LoopProc {
  pid: number;
  parent: number;
}

export type ExecState =
  | {
      mode: "swap";
      view: ExecView;
      /** 이 단계에서 보는 곳 */
      focus: "start" | "call" | "memory" | "ids" | "fds" | "signals" | "rest" | "run";
    }
  | {
      mode: "fail";
      /** 자식이 지금 무엇을 하고 있나 */
      child: "none" | "forked" | "failed" | "exited" | "reaped";
      /** 부모가 읽은 종료 코드 */
      status: number | null;
    }
  | {
      mode: "loop";
      procs: readonly LoopProc[];
      /** 반복문의 i. 다 돌았으면 3 */
      i: number;
      /** 이 단계에서 새로 생긴 프로세스 */
      born: readonly number[];
      /** 끝까지 가서 end 를 찍은 프로세스 수 */
      ended: number;
    };

export function describe(s: ExecState): string {
  if (s.mode === "swap") {
    const v = s.view;
    const fds = v.fds.map((f) => `${f.nums}:${f.open ? f.what : "closed"}`).join(" ");
    return `pid ${v.pid} ppid ${v.ppid} ${v.program} buffer ${v.buffer ?? "-"} | ${fds} | USR1 ${v.usr1} USR2 ${v.usr2} threads ${v.threads} cwd ${v.cwd} | ${s.focus}`;
  }
  if (s.mode === "fail") return `child ${s.child} status ${s.status ?? "-"}`;
  return `i ${s.i} | ${s.procs.length} processes | ended ${s.ended}`;
}

/** _exit 없이 for (i = 0; i < 3; i++) { if (fork() == 0) execlp("nosuchcmd", ...); } 를 돌린다 */
export function runLoop(rounds: number, withExit: boolean): LoopProc[][] {
  let alive: LoopProc[] = [{ pid: 100, parent: 50 }];
  let next = 101;
  const history: LoopProc[][] = [];
  for (let i = 0; i < rounds; i++) {
    const born: LoopProc[] = [];
    for (const p of alive) born.push({ pid: next++, parent: p.pid });
    // exec 가 실패한 자식은 _exit 가 있으면 끝나고, 없으면 부모의 반복문을 이어 돈다
    alive = withExit ? alive : [...alive, ...born];
    history.push(alive);
  }
  return history;
}

export function scenarios(locale: Locale): Scenario<ExecState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const swap = (): Frame<ExecState>[] => {
    const before: ExecView = {
      pid: 200,
      ppid: 100,
      program: "prog",
      buffer: "hi",
      fds: [
        { nums: "0, 1, 2", what: "tty", cloexec: false, open: true },
        { nums: "3", what: "data.txt", pos: 2, cloexec: false, open: true },
        { nums: "4", what: "secret", cloexec: true, open: true },
      ],
      usr1: "handler",
      usr2: "ignore",
      threads: 2,
      cwd: "/tmp",
    };
    const after = execve(before, "uname");
    const frames: Frame<ExecState>[] = [];
    const push = (
      view: ExecView,
      focus: Extract<ExecState, { mode: "swap" }>["focus"],
      ko: string,
      en: string,
    ) => frames.push({ state: { mode: "swap", view, focus }, caption: say(ko, en) });

    push(
      before,
      "start",
      "PID 200 이 prog 를 실행 중입니다. 메모리, 서술자, 여러 설정을 들고 있습니다.",
      "PID 200 is running prog. It holds memory, descriptors and a set of settings.",
    );
    push(
      before,
      "call",
      "execve 로 /bin/uname 을 부릅니다. 새 프로세스는 만들지 않습니다.",
      "It calls execve on /bin/uname. No new process is created.",
    );
    const mem = { ...before, program: after.program, buffer: after.buffer };
    push(
      mem,
      "memory",
      "코드, 힙, 스택을 uname 으로 덮어씁니다. 버퍼에 남은 hi 도 사라집니다.",
      "Code, heap and stack are overwritten with uname's. The leftover hi in the buffer is gone too.",
    );
    push(
      mem,
      "ids",
      "PID 200 과 PPID 100 은 그대로입니다. 같은 프로세스가 다른 프로그램을 돕니다.",
      "PID 200 and PPID 100 stay. The same process now runs a different program.",
    );
    const fds = { ...mem, fds: after.fds };
    push(
      fds,
      "fds",
      "0 ~ 3번은 위치까지 그대로 남고, close-on-exec 를 단 4번만 닫힙니다.",
      "Descriptors 0 to 3 stay, offsets included. Only 4, marked close-on-exec, is closed.",
    );
    const sig = { ...fds, usr1: after.usr1, usr2: after.usr2 };
    push(
      sig,
      "signals",
      "처리기를 단 SIGUSR1 은 기본 동작으로. 처리기 함수가 있던 메모리가 없습니다.",
      "SIGUSR1 had a handler and goes back to default: the memory holding that function is gone.",
    );
    push(
      after,
      "rest",
      "무시하던 SIGUSR2 와 작업 디렉터리는 남고, 스레드는 부른 하나만 남습니다.",
      "The ignored SIGUSR2 and the working directory stay. Only the calling thread is left.",
    );
    push(
      after,
      "run",
      "uname 이 자기 main 부터 시작합니다. 성공한 execve 는 돌아오지 않습니다.",
      "uname starts from its own main. A successful execve never returns.",
    );
    return frames;
  };

  const fail = (): Frame<ExecState>[] => {
    const frames: Frame<ExecState>[] = [];
    const push = (
      child: Extract<ExecState, { mode: "fail" }>["child"],
      status: number | null,
      ko: string,
      en: string,
    ) => frames.push({ state: { mode: "fail", child, status }, caption: say(ko, en) });
    push(
      "none",
      null,
      "셸(PID 100)이 없는 명령 nosuchcmd 를 실행하려 합니다.",
      "The shell (PID 100) is about to run nosuchcmd, a command that does not exist.",
    );
    push(
      "forked",
      null,
      "fork 로 자식 200 을 만듭니다. 자식은 아직 셸의 복사본입니다.",
      "fork makes child 200. For now the child is still a copy of the shell.",
    );
    push(
      "failed",
      null,
      "execlp 가 PATH 에서 찾지 못해 -1 로 돌아옵니다. 자식은 여전히 셸 코드입니다.",
      "execlp finds nothing in PATH and returns -1. The child is still running shell code.",
    );
    push(
      "exited",
      null,
      "그래서 다음 줄의 _exit(127) 이 실행되어 자식이 끝납니다.",
      "So the next line, _exit(127), runs and the child ends.",
    );
    push(
      "reaped",
      127,
      "셸이 waitpid 로 127 을 읽어 $? 에 둡니다. 명령을 못 찾았다는 관례 값입니다.",
      "The shell reads 127 with waitpid and puts it in $?, the usual code for command not found.",
    );
    return frames;
  };

  const loop = (): Frame<ExecState>[] => {
    const frames: Frame<ExecState>[] = [];
    const history = runLoop(3, false);
    const push = (
      procs: LoopProc[],
      i: number,
      born: number[],
      ended: number,
      ko: string,
      en: string,
    ) => frames.push({ state: { mode: "loop", procs, i, born, ended }, caption: say(ko, en) });
    const start = [{ pid: 100, parent: 50 }];
    push(
      start,
      0,
      [],
      0,
      "PID 100 이 i = 0, 1, 2 세 번 자식을 띄웁니다. exec 뒤의 _exit 를 빠뜨렸습니다.",
      "PID 100 starts a child for i = 0, 1, 2. The _exit after exec is missing.",
    );
    push(
      history[0],
      0,
      [101],
      0,
      "i = 0: 자식 101 의 exec 가 실패해 돌아옵니다. 101 은 부모의 반복문을 이어 돕니다.",
      "i = 0: child 101's exec fails and returns. 101 carries on with the parent's loop.",
    );
    push(
      history[1],
      1,
      history[1].slice(2).map((p) => p.pid),
      0,
      "i = 1: 이제 둘이 저마다 자식을 띄우고, 실패한 자식도 반복문에 남아 넷입니다.",
      "i = 1: both start a child, the failed children stay in the loop too: four.",
    );
    push(
      history[2],
      2,
      history[2].slice(4).map((p) => p.pid),
      0,
      "i = 2: 넷이 저마다 띄워 여덟이 됩니다. 반복마다 두 배입니다.",
      "i = 2: each of the four starts one, making eight. It doubles every round.",
    );
    push(
      history[2],
      3,
      [],
      history[2].length,
      "여덟 모두 반복문을 끝내고 end 를 찍습니다. 한 줄이어야 할 출력이 여덟 줄입니다.",
      "All eight finish the loop and print end: eight lines where one was expected.",
    );
    const fixed = runLoop(3, true);
    push(
      fixed[2],
      3,
      [],
      fixed[2].length,
      "exec 바로 뒤에 _exit(127) 을 두면 실패한 자식은 그 자리에서 끝나 하나만 남습니다.",
      "With _exit(127) right after exec, each failed child ends on the spot and only one is left.",
    );
    return frames;
  };

  return [
    { label: say("exec 성공", "exec succeeds"), frames: swap() },
    { label: say("실패와 _exit", "Failure and _exit"), frames: fail() },
    { label: say("_exit 를 빼면", "Missing _exit"), frames: loop() },
  ];
}
