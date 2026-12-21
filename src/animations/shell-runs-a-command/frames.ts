// 셸이 명령 한 줄을 돌리는 순서 (OS-019). 잡 제어를 켠 bash 가 `uname > out.txt` 를 돌리는 열두 단계.
// glibc 설명서 Launching Jobs 의 순서와 bash 를 strace 로 본 순서(setpgid 둘, 자식의 TIOCSPGRP, openat, dup2, execve, wait4,
// 셸의 TIOCSPGRP)를 작은 모형으로 돌린다. 자바로 치면 ProcessBuilder.redirectOutput(file).start() 다음 waitFor() 가
// 안에서 하는 일을 셸이 손으로 하는 셈이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Doing = "read" | "wait" | "prompt";

export interface ChildView {
  pid: number;
  pgid: number;
  program: "bash" | "uname";
  /** 1번이 가리키는 곳 */
  fd1: "tty" | "out.txt";
  /** 3번 (파일을 열면 생기고 dup2 뒤 닫는다) */
  fd3: "out.txt" | null;
  state: "running" | "zombie";
}

export type ShellStep =
  | "read"
  | "fork"
  | "setpgid"
  | "tcsetpgrp"
  | "open"
  | "dup2"
  | "exec"
  | "write"
  | "exit"
  | "reap"
  | "back";

export interface ShellState {
  step: ShellStep;
  doing: Doing;
  /** 셸의 $?. 아직 없으면 null */
  status: number | null;
  child: ChildView | null;
  /** 터미널의 앞쪽(포그라운드) 프로세스 그룹 */
  fg: number;
  /** out.txt 의 내용. 아직 없으면 null */
  file: string | null;
  done: boolean;
}

/** 셸 하나, 자식 하나, 터미널 하나, 파일 하나만 있는 작은 커널 */
export class Mini {
  readonly shell = 100;
  doing: Doing = "read";
  status: number | null = null;
  child: ChildView | null = null;
  fg = 100;
  file: string | null = null;
  /** 자식이 exit 에 넘긴 값. 셸이 거둘 때 $? 가 된다 */
  private pending = 0;

  fork() {
    this.child = { pid: 200, pgid: 100, program: "bash", fd1: "tty", fd3: null, state: "running" };
    this.doing = "wait";
  }

  /** 셸과 자식이 둘 다 부른다. 누가 먼저든 결과는 같다 */
  setpgid(caller: "shell" | "child") {
    const c = this.must();
    if (caller === "shell" && c.program !== "bash")
      throw new Error("EACCES: child already did execve");
    c.pgid = c.pid;
  }

  tcsetpgrp(pgid: number) {
    this.fg = pgid;
  }

  open() {
    const c = this.must();
    this.file = "";
    c.fd3 = "out.txt";
  }

  dup2() {
    const c = this.must();
    if (c.fd3 === null) throw new Error("EBADF");
    c.fd1 = c.fd3;
    c.fd3 = null;
  }

  execve() {
    const c = this.must();
    c.program = "uname";
  }

  write(text: string) {
    const c = this.must();
    if (c.fd1 === "out.txt") this.file = (this.file ?? "") + text;
  }

  exit(code: number) {
    const c = this.must();
    c.state = "zombie";
    this.status = null;
    this.pending = code;
  }

  waitpid() {
    const c = this.must();
    if (c.state !== "zombie") throw new Error("would block");
    this.status = this.pending;
    this.child = null;
    this.doing = "prompt";
  }

  snapshot(step: ShellStep, done = false): ShellState {
    return {
      step,
      doing: this.doing,
      status: this.status,
      child: this.child ? { ...this.child } : null,
      fg: this.fg,
      file: this.file,
      done,
    };
  }

  private must(): ChildView {
    if (!this.child) throw new Error("no child");
    return this.child;
  }
}

export function describe(s: ShellState): string {
  const c = s.child;
  const child = c
    ? `${c.pid} pg ${c.pgid} ${c.program} fd1 ${c.fd1} fd3 ${c.fd3 ?? "-"} ${c.state}`
    : "no child";
  return `${s.step} | shell ${s.doing} $? ${s.status ?? "-"} | ${child} | fg ${s.fg} | out.txt ${s.file ?? "none"}`;
}

export function scenarios(locale: Locale): Scenario<ShellState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const k = new Mini();
  const frames: Frame<ShellState>[] = [];
  const push = (step: ShellStep, ko: string, en: string, done = false) =>
    frames.push({ state: k.snapshot(step, done), caption: say(ko, en) });

  push(
    "read",
    "셸(100)이 uname > out.txt 를 읽고 나눕니다. uname 은 내장이 아닌 바깥 명령입니다.",
    "The shell (100) reads uname > out.txt and splits it. uname is an outside program, not a builtin.",
  );
  k.fork();
  push(
    "fork",
    "fork 로 자식 200 을 만듭니다. 자식은 셸의 복사본이고 아직 그룹 100 에 있습니다.",
    "fork makes child 200, a copy of the shell, still in group 100.",
  );
  k.setpgid("shell");
  k.setpgid("child");
  push(
    "setpgid",
    "셸과 자식이 둘 다 setpgid 를 불러 자식을 새 그룹 200 에 넣습니다.",
    "Both the shell and the child call setpgid, putting the child in a new group, 200.",
  );
  k.tcsetpgrp(200);
  push(
    "tcsetpgrp",
    "자식이 터미널의 앞쪽 그룹을 200 으로 바꿉니다. 이제 Ctrl+C 는 200 에게 갑니다.",
    "The child makes 200 the terminal's foreground group. Ctrl+C now goes to 200.",
  );
  k.open();
  push(
    "open",
    "> out.txt 를 위해 자식이 out.txt 를 쓰기로 열어 3번을 받습니다.",
    "For > out.txt the child opens out.txt for writing and gets descriptor 3.",
  );
  k.dup2();
  push(
    "dup2",
    "dup2(3, 1) 로 1번이 out.txt 를 가리키게 하고 3번은 닫습니다.",
    "dup2(3, 1) points descriptor 1 at out.txt, then 3 is closed.",
  );
  k.execve();
  push(
    "exec",
    "execve 로 uname 이 됩니다. 서술자는 남으니 1번은 여전히 out.txt 입니다.",
    "execve turns it into uname. Descriptors stay, so 1 still points at out.txt.",
  );
  k.write("Linux");
  push(
    "write",
    "uname 이 1번에 Linux 를 씁니다. 화면이 아니라 out.txt 로 갑니다.",
    "uname writes Linux to descriptor 1. It goes to out.txt, not the screen.",
  );
  k.exit(0);
  push(
    "exit",
    "uname 이 exit(0) 으로 끝나 좀비가 됩니다. 그동안 셸은 waitpid 에서 잤습니다.",
    "uname ends with exit(0) and becomes a zombie. The shell slept in waitpid all along.",
  );
  k.waitpid();
  push(
    "reap",
    "셸이 깨어 자식을 거두고 상태 값에서 읽은 0 을 $? 에 둡니다.",
    "The shell wakes, reaps the child and puts the 0 read from its status into $?.",
  );
  k.tcsetpgrp(100);
  push(
    "back",
    "셸이 터미널의 앞쪽 그룹을 100 으로 되찾고 다음 프롬프트를 찍습니다.",
    "The shell takes the foreground group back to 100 and prints the next prompt.",
  );
  push(
    "back",
    "fork 에서 waitpid 까지, 호출들이 차례로 맞물려 한 줄이 끝났습니다.",
    "From fork to waitpid, the calls fit together in order and the line is done.",
    true,
  );
  return [{ label: say("uname > out.txt", "uname > out.txt"), frames }];
}
