// 출력이 두 번 나오는 까닭: 버퍼도 복사된다 (OS-019). printf 한 번, fork 두 번.
// stdio 버퍼를 작은 모형으로 돌린다: 줄 버퍼(터미널)는 줄이 끝나면 비우고, 완전 버퍼(파일, 파이프)는 끝날 때 비운다.
// 자바로 치면 BufferedWriter 를 든 객체를 통째로 복제한 뒤 둘이 저마다 close() 하는 모양이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Sink = "file" | "tty";

export interface BufProc {
  pid: number;
  ppid: number;
  /** 아직 커널로 넘기지 않은 글 */
  buffer: readonly string[];
  alive: boolean;
}

export interface BufferState {
  sink: Sink;
  procs: readonly BufProc[];
  /** 파일이나 터미널에 실제로 닿은 줄과, 그 줄을 비운 프로세스 */
  lines: readonly { text: string; by: number }[];
  focus: readonly number[];
  /** 이 단계에 일어난 일 */
  event: "start" | "printf" | "flush" | "fork" | "exit" | "sum";
}

/** 프로세스 표와 stdio 버퍼 */
export class Machine {
  private readonly table = new Map<number, BufProc>();
  readonly lines: { text: string; by: number }[] = [];
  private next = 200;

  constructor(readonly sink: Sink) {
    this.table.set(100, { pid: 100, ppid: 50, buffer: [], alive: true });
  }

  get(pid: number): BufProc {
    const p = this.table.get(pid);
    if (!p) throw new Error(`no process ${pid}`);
    return p;
  }

  /** printf: 버퍼에 넣는다. 줄 버퍼이고 줄이 끝났으면 곧바로 비운다 */
  printf(pid: number, text: string): boolean {
    const p = this.get(pid);
    this.table.set(pid, { ...p, buffer: [...p.buffer, text] });
    return this.sink === "tty" && text.endsWith("\n");
  }

  flush(pid: number) {
    const p = this.get(pid);
    for (const text of p.buffer) this.lines.push({ text: text.trim(), by: pid });
    this.table.set(pid, { ...p, buffer: [] });
  }

  /** fork: 버퍼는 프로세스 메모리 안에 있으므로 함께 복사된다 */
  fork(pid: number): number {
    const p = this.get(pid);
    const child = { ...p, pid: this.next, ppid: pid };
    this.next += 100;
    this.table.set(child.pid, child);
    return child.pid;
  }

  /** exit: 끝나기 전에 stdio 버퍼를 비운다 (_exit 는 비우지 않는다) */
  exit(pid: number) {
    this.flush(pid);
    this.table.set(pid, { ...this.get(pid), alive: false });
  }

  list(): readonly BufProc[] {
    return [...this.table.values()];
  }
}

export function describe(s: BufferState): string {
  const procs = s.procs
    .map((p) => `${p.pid}${p.alive ? "" : "(ended)"}[${p.buffer.map((b) => b.trim()).join(",")}]`)
    .join(" ");
  return `${s.sink === "file" ? "out.txt" : "terminal"} ${s.lines.length} lines | ${procs}`;
}

export function scenarios(locale: Locale): Scenario<BufferState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const run = (sink: Sink): Frame<BufferState>[] => {
    const m = new Machine(sink);
    const frames: Frame<BufferState>[] = [];
    const push = (event: BufferState["event"], focus: number[], ko: string, en: string) =>
      frames.push({
        state: { sink, procs: m.list(), lines: [...m.lines], focus, event },
        caption: say(ko, en),
      });

    if (sink === "file") {
      push(
        "start",
        [100],
        "./twobuf > out.txt 로 띄운 PID 100. 표준 출력이 파일이라 완전 버퍼입니다.",
        "PID 100 started as ./twobuf > out.txt. Standard output is a file, so it is fully buffered.",
      );
      m.printf(100, "x\n");
      push(
        "printf",
        [100],
        "printf 의 x 는 파일로 가지 않고 버퍼에 남습니다. 줄이 끝나도 그대로입니다.",
        "The x from printf stays in the buffer instead of going to the file, even after the newline.",
      );
    } else {
      push(
        "start",
        [100],
        "터미널에서 띄운 PID 100. 표준 출력이 터미널이면 줄 버퍼입니다.",
        "PID 100 started from a terminal. Standard output on a terminal is line buffered.",
      );
      const now = m.printf(100, "x\n");
      push(
        "printf",
        [100],
        "printf 의 x 가 먼저 버퍼에 들어갑니다.",
        "The x from printf goes into the buffer first.",
      );
      if (now) m.flush(100);
      push(
        "flush",
        [100],
        "줄이 끝났으니 바로 비워 터미널에 x 가 찍힙니다. 버퍼는 빕니다.",
        "The line has ended, so it is flushed at once and x appears. The buffer is empty again.",
      );
    }

    const a = m.fork(100);
    const b = m.fork(100);
    const c = m.fork(a);
    const all = [100, a, b, c];
    if (sink === "file") {
      // 그림에서는 두 fork 를 한 단계씩: 먼저 첫 fork 만 보인다
      frames.push({
        state: {
          sink,
          procs: m.list().filter((p) => p.pid === 100 || p.pid === a),
          lines: [...m.lines],
          focus: [a],
          event: "fork",
        },
        caption: say(
          `첫 fork. 버퍼는 메모리 안에 있어 자식 ${a} 에게 x 까지 복사됩니다.`,
          `The first fork. The buffer lives in memory, so child ${a} gets a copy of the x too.`,
        ),
      });
      push(
        "fork",
        [b, c],
        `둘째 줄에서 둘이 저마다 fork 해 넷이 됩니다. 넷 모두 버퍼에 x 가 있습니다.`,
        `On the second line both fork again, making four. All four hold an x in their buffer.`,
      );
    } else {
      push(
        "fork",
        [a, b, c],
        "fork 를 두 줄 지나 넷이 되어도, 버퍼는 모두 비어 있습니다.",
        "After two lines of fork there are four processes, and every buffer is empty.",
      );
    }

    // 끝나는 차례: 자식이 먼저, 기다리던 부모가 나중 (while (wait(NULL) > 0) ;)
    m.exit(c);
    if (sink === "file") {
      push(
        "exit",
        [c],
        `손자 ${c} 가 끝나며 exit 가 버퍼를 비웁니다. 파일에 첫 줄이 적힙니다.`,
        `Grandchild ${c} ends and exit flushes its buffer. The first line reaches the file.`,
      );
      m.exit(a);
      m.exit(b);
      push(
        "exit",
        [a, b],
        `${a} 와 ${b} 도 끝나며 저마다 비웁니다. 파일은 세 줄이 됩니다.`,
        `${a} and ${b} end too and each flushes its own copy. The file has three lines.`,
      );
      m.exit(100);
      push(
        "exit",
        [100],
        "마지막으로 100 이 끝나 넷째 줄. printf 는 한 번인데 x 가 네 줄입니다.",
        "Last, 100 ends: line four. printf ran once, yet the file has four x lines.",
      );
      push(
        "sum",
        all,
        "버퍼를 비우지 않고 fork 하면, 남은 글이 프로세스 수만큼 나갑니다.",
        "Fork with an unflushed buffer and the leftover text goes out once per process.",
      );
    } else {
      m.exit(a);
      m.exit(b);
      m.exit(100);
      push(
        "exit",
        all,
        "넷이 끝나도 비울 것이 없어, 터미널에는 x 한 줄뿐입니다.",
        "All four end with nothing left to flush, so the terminal shows a single x.",
      );
      push(
        "sum",
        all,
        "fork 앞에서 fflush(stdout) 을 부르면 파일로 보낼 때도 이처럼 한 줄입니다.",
        "Calling fflush(stdout) before fork gives the same single line when writing to a file.",
      );
    }
    return frames;
  };

  return [
    { label: say("파일로 보낼 때", "To a file"), frames: run("file") },
    { label: say("터미널일 때", "On a terminal"), frames: run("tty") },
  ];
}
