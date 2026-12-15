// 파일 서술자 표 애니메이션의 프레임 생성기 (OS-006, CASE-041, CASE-042, CASE-043).
// 셸이 리다이렉션과 파이프를 처리하는 시스템 호출(fork, open, dup2, close, pipe, execvp)을 차례로 실행하며
// 프로세스마다 서술자 표를 스냅샷으로 남긴다. 자바로 치면 프로세스마다 가진 Map<Integer, OpenFile> 을
// 시스템 호출마다 고쳐 가며 사본을 리스트에 add 하는 것과 같다. 코드 패널 줄 번호는 아래 코드 배열(1부터).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type FdScenario = "outErr" | "errOut" | "pipe";
/** 서술자가 가리키는 곳 */
export type Target = "tty" | "out" | "pipeR" | "pipeW";

export const FD_COUNT = 5;

export const OUT_ERR_CODE: readonly string[] = [
  "pid_t pid = fork();",
  "if (pid == 0) {",
  '  int fd = open("out.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);',
  "  dup2(fd, 1);",
  "  close(fd);",
  "  dup2(1, 2);",
  '  execvp("cmd", argv);',
  "}",
  "waitpid(pid, &status, 0);",
];

export const ERR_OUT_CODE: readonly string[] = [
  "pid_t pid = fork();",
  "if (pid == 0) {",
  "  dup2(1, 2);",
  '  int fd = open("out.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);',
  "  dup2(fd, 1);",
  "  close(fd);",
  '  execvp("cmd", argv);',
  "}",
  "waitpid(pid, &status, 0);",
];

export const PIPE_CODE: readonly string[] = [
  "int p[2];",
  "pipe(p);",
  "if (fork() == 0) {",
  "  dup2(p[1], 1);",
  "  close(p[0]); close(p[1]);",
  '  execvp("ls", argv1);',
  "}",
  "if (fork() == 0) {",
  "  dup2(p[0], 0);",
  "  close(p[0]); close(p[1]);",
  '  execvp("wc", argv2);',
  "}",
  "close(p[0]); close(p[1]);",
  "wait(NULL); wait(NULL);",
];

export const CODE: Record<FdScenario, readonly string[]> = {
  outErr: OUT_ERR_CODE,
  errOut: ERR_OUT_CODE,
  pipe: PIPE_CODE,
};

export const COMMAND: Record<FdScenario, string> = {
  outErr: "$ cmd > out.txt 2>&1",
  errOut: "$ cmd 2>&1 > out.txt",
  pipe: "$ ls | wc -l",
};

/** 예시 cmd 는 표준 출력에 OUT, 표준 오류에 ERR 를 한 줄씩 쓴다. 예시 ls 는 파일 세 개를 쓴다 */
export const LS_LINES = ["a.txt", "b.txt", "notes"] as const;

export interface Proc {
  /** 표 위 이름: sh, sh (자식), cmd, ls, wc */
  name: string;
  fds: (Target | null)[];
}

export type FdEvent =
  "start" | "fork" | "open" | "dup2" | "close" | "pipe" | "exec" | "write" | "eof" | "done";

export interface FdState {
  scenario: FdScenario;
  event: FdEvent;
  procs: Proc[];
  /** 이번 단계에 일한 프로세스 */
  active: number | null;
  /** 이번 단계에 바뀐 서술자 번호 (active 프로세스) */
  changed: number[];
  /** out.txt 가 만들어졌나 (O_TRUNC 로 비운 뒤) */
  outExists: boolean;
  /** 파이프가 있나 */
  pipeExists: boolean;
  /** 화면(터미널)에 나온 줄 */
  terminal: string[];
  /** out.txt 의 줄 */
  outFile: string[];
  /** 파이프에 들어 있는 줄 (아직 읽지 않음) */
  pipeBuf: string[];
}

const TEXT = {
  ko: {
    start: {
      outErr:
        "셸(sh)의 서술자 0, 1, 2 는 모두 터미널을 가리킨다. 셸은 리다이렉션을 왼쪽부터 처리한다: > out.txt 다음 2>&1",
      errOut: "같은 셸, 같은 기호인데 순서만 다르다: 2>&1 다음 > out.txt. 왼쪽부터 처리한다",
      pipe: "ls 의 출력을 wc -l 의 입력으로 잇는다. 셸은 파이프 하나를 만들고 자식 둘을 만든다",
    },
    fork: (k: 0 | 1 | 2) =>
      `fork: ${["자식", "첫째 자식", "둘째 자식"][k]}이 셸의 서술자 표를 그대로 복사해 받는다${k === 0 ? ". 리다이렉션은 자식 쪽에서만 한다" : ""}`,
    open: "open: out.txt 를 쓰기로 열고(O_TRUNC 로 비운다) 가장 작은 빈 번호 3 을 받는다",
    dup1: "dup2(fd, 1): 1 이 3 과 같은 곳, 곧 out.txt 를 가리킨다",
    close3: "close(3): 더 쓰지 않는 3 을 닫는다. out.txt 는 1 이 붙들고 있다",
    dup2to1Late:
      "dup2(1, 2): 2 가 지금 1 이 가리키는 곳을 가리킨다. 1 은 이미 out.txt 라 2 도 out.txt",
    dup2to1Early:
      "dup2(1, 2): 2 가 지금 1 이 가리키는 곳을 가리킨다. 아직 1 은 터미널이라 2 도 터미널 그대로",
    exec: (name: string) =>
      `execvp: 자식이 ${name} 프로그램으로 바뀐다. 서술자 표는 그대로 넘어간다(close-on-exec 가 아닌 서술자)`,
    writeOutErr:
      "cmd 가 1 에 OUT, 2 에 ERR 를 쓴다. 둘 다 out.txt 로 간다. 터미널에는 아무것도 안 나온다",
    writeErrOut: "cmd 가 1 에 OUT, 2 에 ERR 를 쓴다. OUT 은 out.txt 로, ERR 는 터미널로 간다",
    doneRedirect:
      "끝. 셸의 서술자 표는 처음 그대로라 다음 명령은 다시 터미널에 쓴다. 리다이렉션은 그 명령의 자식에게만 걸린다",
    pipe: "pipe(p): 파이프 하나에 끝이 둘. 읽는 쪽 p[0] = 3, 쓰는 쪽 p[1] = 4 (가장 작은 빈 번호부터)",
    dupW: "dup2(p[1], 1): ls 의 1 이 파이프의 쓰는 쪽을 가리킨다",
    dupR: "dup2(p[0], 0): wc 의 0 이 파이프의 읽는 쪽을 가리킨다",
    closeBoth: "close(3), close(4): 남은 파이프 끝 둘을 닫는다. 쓰지 않을 끝을 들고 있으면 안 된다",
    closeShell:
      "셸도 파이프 끝 둘을 닫는다. 셸이 쓰는 쪽(4)을 들고 있으면 wc 는 EOF 를 받지 못해 영원히 기다린다",
    writePipe: "ls 가 1 에 파일 이름 세 줄을 쓴다. 터미널이 아니라 파이프에 쌓인다",
    eof: "ls 가 끝나 마지막 쓰는 쪽이 닫혔다. wc 는 세 줄을 다 읽은 뒤 EOF 를 받고, 1 에 3 을 쓴다",
    donePipe: "끝. 두 자식은 동시에 돈다. 파이프의 쓰는 쪽이 모두 닫혀야 읽는 쪽이 EOF 를 본다",
  },
  en: {
    start: {
      outErr:
        "The shell (sh) has descriptors 0, 1 and 2 all on the terminal. It processes redirections left to right: > out.txt, then 2>&1",
      errOut:
        "Same shell, same symbols, different order: 2>&1, then > out.txt. Still left to right",
      pipe: "Connect the output of ls to the input of wc -l. The shell makes one pipe and two children",
    },
    fork: (k: 0 | 1 | 2) =>
      `fork: ${["the child", "the first child", "the second child"][k]} gets a copy of the shell's descriptor table${k === 0 ? ". Redirections happen in the child only" : ""}`,
    open: "open: out.txt is opened for writing (O_TRUNC empties it) and gets the lowest free number, 3",
    dup1: "dup2(fd, 1): 1 now points where 3 points, at out.txt",
    close3: "close(3): 3 is no longer needed. out.txt stays open through 1",
    dup2to1Late:
      "dup2(1, 2): 2 points where 1 points right now. 1 is already out.txt, so 2 is out.txt too",
    dup2to1Early:
      "dup2(1, 2): 2 points where 1 points right now. 1 is still the terminal, so 2 stays on the terminal",
    exec: (name: string) =>
      `execvp: the child becomes the ${name} program. The descriptor table carries over (descriptors not marked close-on-exec)`,
    writeOutErr:
      "cmd writes OUT to 1 and ERR to 2. Both go to out.txt. Nothing appears on the terminal",
    writeErrOut: "cmd writes OUT to 1 and ERR to 2. OUT goes to out.txt, ERR to the terminal",
    doneRedirect:
      "Done. The shell's table is unchanged, so the next command writes to the terminal again. A redirection only applies to that command's child",
    pipe: "pipe(p): one pipe, two ends. Read end p[0] = 3, write end p[1] = 4 (lowest free numbers first)",
    dupW: "dup2(p[1], 1): ls's 1 points at the write end of the pipe",
    dupR: "dup2(p[0], 0): wc's 0 points at the read end of the pipe",
    closeBoth:
      "close(3), close(4): both leftover pipe ends are closed. Holding an end you will not use is a bug",
    closeShell:
      "The shell closes both ends too. If it kept the write end (4), wc would never see EOF and would wait forever",
    writePipe: "ls writes three file names to 1. They pile up in the pipe, not on the terminal",
    eof: "ls exits, so the last write end is closed. wc reads all three lines, then gets EOF and writes 3 to 1",
    donePipe:
      "Done. The two children run at the same time. The read end sees EOF only when every write end is closed",
  },
} as const;

const TTY3: (Target | null)[] = ["tty", "tty", "tty", null, null];

export function fdFrames(scenario: FdScenario, locale: Locale): Frame<FdState>[] {
  const t = TEXT[locale];
  const frames: Frame<FdState>[] = [];
  const s: FdState = {
    scenario,
    event: "start",
    procs: [{ name: "sh", fds: [...TTY3] }],
    active: null,
    changed: [],
    outExists: false,
    pipeExists: false,
    terminal: [],
    outFile: [],
    pipeBuf: [],
  };
  const push = (event: FdEvent, caption: string, line?: number) => {
    s.event = event;
    frames.push({
      state: {
        ...s,
        procs: s.procs.map((p) => ({ ...p, fds: [...p.fds] })),
        changed: [...s.changed],
        terminal: [...s.terminal],
        outFile: [...s.outFile],
        pipeBuf: [...s.pipeBuf],
      },
      caption,
      line,
    });
    s.changed = [];
  };
  const lowestFree = (p: Proc) => p.fds.findIndex((f) => f === null);
  const dup2 = (p: Proc, from: number, to: number) => {
    p.fds[to] = p.fds[from];
  };
  // 서술자가 가리키는 곳에 한 줄 쓰기
  const write = (target: Target | null, line: string) => {
    if (target === "tty") s.terminal.push(line);
    if (target === "out") s.outFile.push(line);
    if (target === "pipeW") s.pipeBuf.push(line);
  };

  push("start", t.start[scenario]);

  if (scenario === "outErr" || scenario === "errOut") {
    const early = scenario === "errOut";
    s.procs.push({ name: "sh", fds: [...s.procs[0].fds] });
    s.active = 1;
    s.changed = [0, 1, 2];
    push("fork", t.fork(0), 1);
    const child = s.procs[1];
    const steps: (() => void)[] = [
      () => {
        const fd = lowestFree(child);
        child.fds[fd] = "out";
        s.outExists = true;
        s.changed = [fd];
        push("open", t.open, early ? 4 : 3);
      },
      () => {
        dup2(child, 3, 1);
        s.changed = [1];
        push("dup2", t.dup1, early ? 5 : 4);
      },
      () => {
        child.fds[3] = null;
        s.changed = [3];
        push("close", t.close3, early ? 6 : 5);
      },
    ];
    const dupErr = () => {
      dup2(child, 1, 2);
      s.changed = [2];
      push("dup2", early ? t.dup2to1Early : t.dup2to1Late, early ? 3 : 6);
    };
    if (early) dupErr();
    for (const step of steps) step();
    if (!early) dupErr();
    child.name = "cmd";
    s.changed = [];
    push("exec", t.exec("cmd"), 7);
    write(child.fds[1], "OUT");
    write(child.fds[2], "ERR");
    s.changed = [1, 2];
    push("write", early ? t.writeErrOut : t.writeOutErr);
    s.procs.pop();
    s.active = 0;
    push("done", t.doneRedirect, 9);
    return frames;
  }

  // 파이프: ls | wc -l
  const sh = s.procs[0];
  sh.fds[3] = "pipeR";
  sh.fds[4] = "pipeW";
  s.pipeExists = true;
  s.active = 0;
  s.changed = [3, 4];
  push("pipe", t.pipe, 2);

  const lsProc: Proc = { name: "sh", fds: [...sh.fds] };
  s.procs.push(lsProc);
  s.active = 1;
  s.changed = [0, 1, 2, 3, 4];
  push("fork", t.fork(1), 3);
  dup2(lsProc, 4, 1);
  s.changed = [1];
  push("dup2", t.dupW, 4);
  lsProc.fds[3] = null;
  lsProc.fds[4] = null;
  s.changed = [3, 4];
  push("close", t.closeBoth, 5);
  lsProc.name = "ls";
  push("exec", t.exec("ls"), 6);

  const wcProc: Proc = { name: "sh", fds: [...sh.fds] };
  s.procs.push(wcProc);
  s.active = 2;
  s.changed = [0, 1, 2, 3, 4];
  push("fork", t.fork(2), 8);
  dup2(wcProc, 3, 0);
  s.changed = [0];
  push("dup2", t.dupR, 9);
  wcProc.fds[3] = null;
  wcProc.fds[4] = null;
  s.changed = [3, 4];
  push("close", t.closeBoth, 10);
  wcProc.name = "wc";
  push("exec", t.exec("wc"), 11);

  s.active = 0;
  sh.fds[3] = null;
  sh.fds[4] = null;
  s.changed = [3, 4];
  push("close", t.closeShell, 13);

  s.active = 1;
  for (const line of LS_LINES) write(lsProc.fds[1], line);
  s.changed = [1];
  push("write", t.writePipe);

  // ls 가 끝나 쓰는 쪽이 모두 닫힘 -> wc 가 다 읽고 EOF, 결과를 1(터미널)에
  s.procs.splice(1, 1);
  const lines = s.pipeBuf.length;
  s.pipeBuf = [];
  s.active = 1;
  write(wcProc.fds[1], String(lines));
  s.changed = [0, 1];
  push("eof", t.eof, 14);
  s.procs.splice(1, 1);
  s.active = 0;
  push("done", t.donePipe);
  return frames;
}

/** 파이프의 쓰는 쪽을 들고 있는 프로세스 수 (EOF 조건 검사에 쓴다) */
export function writersOf(state: FdState): number {
  return state.procs.filter((p) => p.fds.includes("pipeW")).length;
}
