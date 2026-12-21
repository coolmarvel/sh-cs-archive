// wait 와 상태 값 (OS-019). 두 시나리오:
//   reap  부모가 두 자식을 waitpid 로 거둔다. WNOHANG 는 0, 끝난 자식은 좀비로 상태 값을 맡기고, 자식이 없으면 ECHILD
//   bits  상태 값 16비트를 glibc 의 매크로처럼 읽는다 (bits/waitstatus.h 와 같은 계산)
// 자바로 치면 waitpid 는 Process.waitFor() 이고, 상태 값을 읽는 매크로는 exitValue() 가 안에서 하는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 정상 종료면 낮은 7비트가 0 */
export const WIFEXITED = (s: number) => (s & 0x7f) === 0;
/** 높은 8비트 (종료 코드, 멈춤이면 멈춘 시그널) */
export const WEXITSTATUS = (s: number) => (s & 0xff00) >> 8;
/** 낮은 7비트가 1 ~ 0x7e 이면 시그널로 죽었다. glibc 는 (signed char)((s & 0x7f) + 1) >> 1 > 0 으로 쓴다 */
export const WIFSIGNALED = (s: number) => ((((s & 0x7f) + 1) << 24) >> 24) >> 1 > 0;
export const WTERMSIG = (s: number) => s & 0x7f;
/** 7번 비트: 코어 파일을 남겼나 */
export const WCOREDUMP = (s: number) => (s & 0x80) !== 0;
/** 낮은 바이트가 0x7f 면 멈춤 */
export const WIFSTOPPED = (s: number) => (s & 0xff) === 0x7f;
export const WSTOPSIG = WEXITSTATUS;
export const WIFCONTINUED = (s: number) => s === 0xffff;

/** 커널이 상태 값을 만드는 방식: 종료 코드는 8비트만 남기고 높은 바이트에, 시그널은 낮은 7비트에 */
export const exitStatus = (code: number) => (code & 0xff) << 8;
export const signalStatus = (sig: number, core = false) => (sig & 0x7f) | (core ? 0x80 : 0);
export const hex = (s: number) => `0x${s.toString(16).padStart(4, "0")}`;

export interface ChildRow {
  pid: number;
  state: "running" | "zombie";
  status: number | null;
}

/** 부모 하나의 자식 표. 끝난 자식은 waitpid 가 거둘 때까지 좀비로 남는다 */
export class ChildTable {
  private rows = new Map<number, ChildRow>();

  spawn(pid: number) {
    this.rows.set(pid, { pid, state: "running", status: null });
  }

  private end(pid: number, status: number) {
    const row = this.rows.get(pid);
    if (!row || row.state !== "running") throw new Error(`no running child ${pid}`);
    this.rows.set(pid, { pid, state: "zombie", status });
  }

  exit(pid: number, code: number) {
    this.end(pid, exitStatus(code));
  }

  kill(pid: number, sig: number) {
    this.end(pid, signalStatus(sig));
  }

  /** pid 가 -1 이면 아무 자식이나. 맞는 자식이 없으면 -1 과 ECHILD */
  waitpid(
    pid: number,
    nohang: boolean,
  ): { ret: number; status: number | null; errno: "ECHILD" | null } {
    const match = [...this.rows.values()].filter((r) => pid === -1 || r.pid === pid);
    if (match.length === 0) return { ret: -1, status: null, errno: "ECHILD" };
    const zombie = match.find((r) => r.state === "zombie");
    if (!zombie) {
      if (nohang) return { ret: 0, status: null, errno: null };
      throw new Error("would block");
    }
    this.rows.delete(zombie.pid);
    return { ret: zombie.pid, status: zombie.status, errno: null };
  }

  list(): ChildRow[] {
    return [...this.rows.values()];
  }
}

export type WaitState =
  | {
      mode: "reap";
      children: readonly ChildRow[];
      /** 방금 부른 함수 */
      call: string | null;
      ret: number | null;
      status: number | null;
      errno: "ECHILD" | null;
      /** 이 단계에서 바뀐 자식 */
      focus: number | null;
      done: boolean;
    }
  | {
      mode: "bits";
      /** 자식이 어떻게 끝났나 (코드 조각) */
      cause: string;
      status: number;
      /** 이 단계에서 읽는 칸 */
      focus: "low" | "high" | "core" | "all" | "check";
    };

export function describe(s: WaitState): string {
  if (s.mode === "reap") {
    const rows = s.children.map(
      (c) => `${c.pid}:${c.state}${c.status === null ? "" : `/${hex(c.status)}`}`,
    );
    return `${rows.join(" ") || "no children"} | ${s.call ?? "-"} = ${s.ret ?? "-"} st ${s.status === null ? "-" : hex(s.status)} ${s.errno ?? ""}`;
  }
  return `${s.cause} st ${hex(s.status)} high ${WEXITSTATUS(s.status)} core ${WCOREDUMP(s.status) ? 1 : 0} low ${WTERMSIG(s.status)} | ${s.focus}`;
}

export function scenarios(locale: Locale): Scenario<WaitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const reap = (): Frame<WaitState>[] => {
    const t = new ChildTable();
    const frames: Frame<WaitState>[] = [];
    let last: {
      call: string | null;
      ret: number | null;
      status: number | null;
      errno: "ECHILD" | null;
    } = {
      call: null,
      ret: null,
      status: null,
      errno: null,
    };
    const push = (focus: number | null, ko: string, en: string, done = false) =>
      frames.push({
        state: { mode: "reap", children: t.list(), ...last, focus, done },
        caption: say(ko, en),
      });
    const call = (text: string, pid: number, nohang: boolean) => {
      const r = t.waitpid(pid, nohang);
      last = { call: text, ret: r.ret, status: r.status, errno: r.errno };
    };

    t.spawn(301);
    t.spawn(302);
    push(
      null,
      "부모 300 이 자식 301 과 302 를 띄웠습니다. 둘 다 아직 실행 중입니다.",
      "Parent 300 has started children 301 and 302. Both are still running.",
    );
    call("waitpid(-1, &st, WNOHANG)", -1, true);
    push(
      null,
      "WNOHANG 를 주면 기다리지 않습니다. 끝난 자식이 없어 0 이 바로 옵니다.",
      "With WNOHANG it does not wait. No child has ended, so 0 comes back at once.",
    );
    t.exit(301, 3);
    push(
      301,
      "301 이 exit(3) 으로 끝납니다. 표에 좀비로 남아 상태 값 0x0300 을 맡깁니다.",
      "301 ends with exit(3). It stays in the table as a zombie, holding status 0x0300.",
    );
    t.kill(302, 15);
    push(
      302,
      "302 는 SIGTERM 을 받아 죽습니다. 이것도 좀비가 되고 상태 값은 0x000f 입니다.",
      "302 is killed by SIGTERM. It becomes a zombie too, with status 0x000f.",
    );
    call("waitpid(301, &st, 0)", 301, false);
    push(
      301,
      "waitpid(301) 이 301 을 돌려주며 st 에 0x0300 을 씁니다. 301 은 표에서 빠집니다.",
      "waitpid(301) returns 301 and writes 0x0300 into st. 301 leaves the table.",
    );
    call("waitpid(-1, &st, 0)", -1, false);
    push(
      302,
      "-1 은 아무 자식이나 뜻합니다. 남은 302 를 거두고 st 는 0x000f 입니다.",
      "-1 means any child. It reaps the remaining 302, and st is 0x000f.",
    );
    call("waitpid(-1, &st, 0)", -1, false);
    push(
      null,
      "자식이 더 없으면 -1 이 오고 errno 는 ECHILD 입니다. 기다릴 상대가 없습니다.",
      "With no children left it returns -1 with errno ECHILD: there is no one to wait for.",
    );
    push(
      null,
      "끝난 자식은 거둘 때까지 좀비로 남습니다. 상태 값을 넘겨받는 일이 거두기입니다.",
      "An ended child stays a zombie until reaped. Collecting its status is what reaping means.",
      true,
    );
    return frames;
  };

  const bits = (): Frame<WaitState>[] => {
    const frames: Frame<WaitState>[] = [];
    const push = (
      cause: string,
      status: number,
      focus: Extract<WaitState, { mode: "bits" }>["focus"],
      ko: string,
      en: string,
    ) => frames.push({ state: { mode: "bits", cause, status, focus }, caption: say(ko, en) });
    push(
      "exit(3)",
      exitStatus(3),
      "low",
      "exit(3) 이면 st 는 0x0300. 낮은 7비트가 0 이면 정상 종료입니다.",
      "With exit(3), st is 0x0300. When the low 7 bits are 0, the child exited normally.",
    );
    push(
      "exit(3)",
      exitStatus(3),
      "high",
      "그때 높은 8비트가 종료 코드입니다. WEXITSTATUS 가 꺼낸 값은 3 입니다.",
      "Then the high 8 bits are the exit code. WEXITSTATUS takes out 3.",
    );
    push(
      "exit(300)",
      exitStatus(300),
      "high",
      "exit(300) 은 0x2c00 입니다. 8비트에 들어가는 44 만 남습니다.",
      "exit(300) gives 0x2c00. Only 44, what fits in 8 bits, is kept.",
    );
    push(
      "kill(pid, SIGTERM)",
      signalStatus(15),
      "low",
      "SIGTERM 으로 죽으면 0x000f. 낮은 7비트가 시그널 번호 15 입니다.",
      "Killed by SIGTERM, st is 0x000f. The low 7 bits hold the signal number, 15.",
    );
    push(
      "*NULL = 1",
      signalStatus(11, true),
      "core",
      "코어 파일을 남기고 죽으면 7번 비트가 켜집니다. 0x008b, 시그널 11 입니다.",
      "When it dies leaving a core file, bit 7 is set: 0x008b, signal 11.",
    );
    push(
      "kill(pid, SIGSTOP)",
      0x137f,
      "low",
      "WUNTRACED 로 멈춤도 받으면 0x137f. 낮은 바이트 0x7f 가 멈춤 표시입니다.",
      "Asking for stops with WUNTRACED gives 0x137f. A low byte of 0x7f marks a stop.",
    );
    push(
      "kill(pid, SIGCONT)",
      0xffff,
      "all",
      "WCONTINUED 로 다시 돈 것도 받으면 0xffff 입니다. 비트가 모두 켜졌습니다.",
      "Asking for resumes with WCONTINUED gives 0xffff, every bit set.",
    );
    push(
      "kill(pid, SIGTERM)",
      signalStatus(15),
      "check",
      "갈래부터 묻고 값을 꺼냅니다. 시그널로 죽었는데 WEXITSTATUS 를 읽으면 0 입니다.",
      "Ask which case first, then take the value. WEXITSTATUS on a signal death reads 0.",
    );
    return frames;
  };

  return [
    { label: say("두 자식 거두기", "Reaping two children"), frames: reap() },
    { label: say("상태 값 읽기", "Reading the status"), frames: bits() },
  ];
}
