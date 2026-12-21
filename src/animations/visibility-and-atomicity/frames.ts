// 보이는 것과 끼어들지 못하는 것 (OS-011). CPU 둘과 메모리 하나의 작은 모형으로 세 경우를 돌린다.
//   plain : 멈춤 깃발 stop 을 평범하게 읽는 반복문. 컴파일러가 읽기를 반복문 앞으로 옮겨(gcc 14 -O2 에서 실측) 2 번 줄이 제자리로 돈다
//   atomic: 같은 반복문에서 stop 의 읽기와 쓰기를 원자적으로. 2 번 줄이 1 번 줄(읽기)로 돌아가 돌 때마다 메모리를 읽는다
//   split : count = count + 1 을 원자적 읽기 한 번과 원자적 쓰기 한 번으로. 둘 다 온전하지만 사이에 남이 끼어 증가 하나를 잃는다
// 명령은 낱말(op)로만 담고 글자는 장면이 언어별로 만든다. 그래서 두 언어의 상태가 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type VisMode = "plain" | "atomic" | "split";

/** 한 줄의 명령. to 는 돌아갈 줄 번호(1 부터) */
export type Line =
  | { op: "sleep" }
  | { op: "set"; name: string; value: number }
  | { op: "load"; reg: string; name: string }
  | { op: "loop"; to: number }
  | { op: "store-inc"; name: string; reg: string };

export interface ThreadView {
  thread: string;
  lines: readonly Line[];
  /** 끝낸 줄 수 (반복문 안에서는 늘지 않는다) */
  done: number;
  /** 이 단계에 실행한 줄. 없으면 -1 */
  at: number;
  reg: { name: string; value: number | null } | null;
  /** 잠든 채 기다린다 (잠자기 줄을 시작했고 다음 줄은 아직) */
  sleeping: boolean;
  /** 반복문을 나와 끝났다 */
  finished: boolean;
  /** 제자리를 영원히 돈다 */
  stuck: boolean;
}

export interface VisState {
  mode: VisMode;
  threads: readonly [ThreadView, ThreadView];
  memory: readonly { name: string; value: number }[];
  changed: readonly string[];
  /** 이 단계에 메모리에서 읽은 스레드 */
  read: 0 | 1 | null;
  /** 이 단계에 메모리에 쓴 스레드 */
  wrote: 0 | 1 | null;
  /** T2 가 메모리에서 stop 을 읽은 횟수 (깃발 시나리오) */
  loads: number | null;
  /** 끝 단계의 판정 */
  verdict: "forever" | "stopped" | "lost" | null;
}

export function describe(s: VisState): string {
  const line = (l: Line) =>
    l.op === "sleep"
      ? "sleep"
      : l.op === "set"
        ? `${l.name}=${l.value}`
        : l.op === "load"
          ? `${l.reg}=load ${l.name}`
          : l.op === "loop"
            ? `loop to ${l.to}`
            : `${l.name}=${l.reg}+1`;
  const th = (t: ThreadView) =>
    `${t.thread} [${t.lines.map(line).join("; ")}] done ${t.done}${t.at >= 0 ? ` at ${t.at + 1}` : ""}${
      t.reg ? ` ${t.reg.name}=${t.reg.value ?? "?"}` : ""
    }${t.sleeping ? " sleeping" : ""}${t.finished ? " finished" : ""}${t.stuck ? " stuck" : ""}`;
  return `${s.mode} | ${s.threads.map(th).join(" | ")} | memory ${s.memory
    .map((p) => `${p.name}=${p.value}`)
    .join(" ")}${s.read !== null ? ` | T${s.read + 1} loads` : ""}${
    s.wrote !== null ? ` | T${s.wrote + 1} stores` : ""
  }${s.loads !== null ? ` | loads of stop ${s.loads}` : ""}${s.verdict ? ` | ${s.verdict}` : ""}`;
}

/** 두 스레드와 메모리. 줄을 하나씩 실행하며 모습을 찍는다 */
class Run {
  readonly frames: Frame<VisState>[] = [];
  readonly memory = new Map<string, number>();
  readonly threads: ThreadView[];
  loads: number | null;

  constructor(
    readonly mode: VisMode,
    plans: readonly { thread: string; lines: readonly Line[]; reg: string | null }[],
    init: Record<string, number>,
    readonly say: (ko: string, en: string) => string,
  ) {
    for (const [k, v] of Object.entries(init)) this.memory.set(k, v);
    this.threads = plans.map((p) => ({
      thread: p.thread,
      lines: p.lines,
      done: 0,
      at: -1,
      reg: p.reg ? { name: p.reg, value: null } : null,
      sleeping: false,
      finished: false,
      stuck: false,
    }));
    this.loads = mode === "split" ? null : 0;
  }

  shot(
    ko: string,
    en: string,
    extra: Partial<Pick<VisState, "changed" | "read" | "wrote" | "verdict">> = {},
  ) {
    this.frames.push({
      state: {
        mode: this.mode,
        threads: this.threads.map((t) => ({
          ...t,
          reg: t.reg ? { ...t.reg } : null,
        })) as unknown as [ThreadView, ThreadView],
        memory: [...this.memory].map(([name, value]) => ({ name, value })),
        changed: extra.changed ?? [],
        read: extra.read ?? null,
        wrote: extra.wrote ?? null,
        loads: this.loads,
        verdict: extra.verdict ?? null,
      },
      caption: this.say(ko, en),
    });
    for (const t of this.threads) t.at = -1;
  }

  /** 스레드 i 의 다음 줄을 실행한다. 반복문이면 돌아갈 줄로 간다. 무엇을 했는지 돌려준다 */
  exec(i: 0 | 1): { read?: boolean; wrote?: string; jumped?: boolean } {
    const t = this.threads[i];
    const line = t.lines[t.done];
    t.at = t.done;
    t.sleeping = false;
    switch (line.op) {
      case "sleep":
        t.done += 1;
        t.sleeping = true;
        return {};
      case "set":
        this.memory.set(line.name, line.value);
        t.done += 1;
        return { wrote: line.name };
      case "load": {
        t.reg = { name: line.reg, value: this.memory.get(line.name)! };
        if (this.loads !== null && line.name === "stop") this.loads += 1;
        t.done += 1;
        return { read: true };
      }
      case "loop": {
        if (t.reg?.value === 0) {
          t.done = line.to - 1;
          return { jumped: true };
        }
        t.done += 1;
        t.finished = true;
        return {};
      }
      case "store-inc": {
        this.memory.set(line.name, (t.reg?.value ?? 0) + 1);
        t.done += 1;
        return { wrote: line.name };
      }
    }
  }
}

export function scenarios(locale: Locale): Scenario<VisState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const setter = {
    thread: "T1",
    lines: [{ op: "sleep" }, { op: "set", name: "stop", value: 1 }] as const,
    reg: null,
  };

  // 1. 평범한 깃발: 읽기가 반복문 밖으로 나가 2 번 줄이 제자리를 돈다
  const plain = (): Frame<VisState>[] => {
    const r = new Run(
      "plain",
      [
        setter,
        {
          thread: "T2",
          lines: [
            { op: "load", reg: "r", name: "stop" },
            { op: "loop", to: 2 },
          ],
          reg: "r",
        },
      ],
      { stop: 0 },
      say,
    );
    r.shot(
      "stop 은 0 입니다. 컴파일러가 T2 의 읽기를 반복문 앞으로 옮겼습니다.",
      "stop is 0. The compiler has moved T2's load of stop to before the loop.",
    );
    r.exec(0);
    r.exec(1);
    r.shot(
      "T1 은 잠들고, T2 는 1 번 줄에서 stop 을 한 번 읽어 r 에 0 을 둡니다.",
      "T1 goes to sleep. T2 loads stop once, on line 1, and keeps 0 in register r.",
      { read: 1 },
    );
    r.exec(1);
    r.shot(
      "2 번 줄은 r 이 0 이면 다시 2 번 줄입니다. 메모리는 다시 읽지 않습니다.",
      "Line 2 goes back to line 2 while r is 0. Memory is not read again.",
    );
    r.exec(0);
    r.exec(1);
    r.shot(
      "100 ms 뒤 T1 이 stop = 1 을 씁니다. 메모리의 stop 이 1 이 됩니다.",
      "After 100 ms T1 writes stop = 1, and stop in memory becomes 1.",
      { changed: ["stop"], wrote: 0 },
    );
    r.exec(1);
    r.threads[1].stuck = true;
    r.shot(
      "T2 는 레지스터의 0 만 보며 돕니다. 읽은 횟수는 1 에서 늘지 않습니다.",
      "T2 keeps looking only at the 0 in its register. Its count of loads stays at 1.",
    );
    r.shot(
      "실험에서도 이 반복문은 stop = 1 뒤 1 초가 지나도 돌고 있었습니다.",
      "In the experiment this loop was still running 1 s after stop = 1.",
      { verdict: "forever" },
    );
    return r.frames;
  };

  // 2. 원자적 깃발: 읽기와 쓰기가 원자적. 2 번 줄이 1 번 줄로 돌아가 돌 때마다 읽는다
  const atomic = (): Frame<VisState>[] => {
    const r = new Run(
      "atomic",
      [
        setter,
        {
          thread: "T2",
          lines: [
            { op: "load", reg: "r", name: "stop" },
            { op: "loop", to: 1 },
          ],
          reg: "r",
        },
      ],
      { stop: 0 },
      say,
    );
    r.shot(
      "stop 의 읽기와 쓰기를 원자적으로 바꾸면 2 번 줄이 1 번 줄로 돌아갑니다.",
      "With an atomic load and an atomic store of stop, line 2 jumps back to line 1.",
    );
    r.exec(0);
    r.exec(1);
    r.shot(
      "T1 은 잠들고, T2 는 stop 을 읽어 r 에 0 을 둡니다.",
      "T1 goes to sleep. T2 loads stop and puts 0 in r.",
      { read: 1 },
    );
    r.exec(1);
    r.shot(
      "r 이 0 이라 1 번 줄, 곧 읽기로 돌아갑니다.",
      "r is 0, so it goes back to line 1, the load.",
    );
    r.exec(1);
    r.shot(
      "메모리에서 stop 을 다시 읽습니다. 아직 0 이고, 읽은 횟수는 2 입니다.",
      "It loads stop from memory again. Still 0, and the load count is now 2.",
      { read: 1 },
    );
    r.exec(1);
    r.exec(0);
    r.shot(
      "T2 가 1 번 줄로 돌아가는 사이 T1 이 stop = 1 을 원자적으로 씁니다.",
      "While T2 heads back to line 1, T1 writes stop = 1 with an atomic store.",
      { changed: ["stop"], wrote: 0 },
    );
    r.exec(1);
    r.shot("다음 읽기에서 T2 가 1 을 봅니다.", "On its next load T2 sees 1.", { read: 1 });
    r.exec(1);
    r.shot(
      "r 이 1 이라 반복문을 나옵니다. 실험에서는 0.13 ms 안에 멈췄습니다.",
      "r is 1, so the loop ends. In the experiment it stopped within 0.13 ms.",
    );
    r.shot(
      "보이려면 읽기가 실제로 일어나야 합니다. 원자적 읽기로 그렇게 됐습니다.",
      "A write can be seen only by a load that really happens. The atomic load made sure of that.",
      { verdict: "stopped" },
    );
    return r.frames;
  };

  // 3. 원자적 읽기 + 원자적 쓰기: 각각은 온전하지만 증가 하나를 잃는다
  const split = (): Frame<VisState>[] => {
    const inc = (thread: string) => ({
      thread,
      lines: [
        { op: "load", reg: "r", name: "count" },
        { op: "store-inc", name: "count", reg: "r" },
      ] as const,
      reg: "r",
    });
    const r = new Run("split", [inc("T1"), inc("T2")], { count: 0 }, say);
    r.shot(
      "count 는 0. 두 스레드가 원자적 읽기와 원자적 쓰기로 1 씩 더합니다.",
      "count is 0. Both threads add 1 with an atomic load and then an atomic store.",
    );
    r.exec(0);
    r.shot("T1 이 count 를 읽어 r 에 0 을 둡니다.", "T1 loads count and puts 0 in r.", {
      read: 0,
    });
    r.exec(1);
    r.shot(
      "T2 도 0 을 읽습니다. 두 읽기 모두 온전하고 그때의 최신 값입니다.",
      "T2 also loads 0. Both loads are whole and were the latest value at the time.",
      { read: 1 },
    );
    r.exec(0);
    r.shot("T1 이 0 + 1 = 1 을 씁니다.", "T1 stores 0 + 1 = 1.", {
      changed: ["count"],
      wrote: 0,
    });
    r.exec(1);
    r.shot(
      "T2 도 0 + 1 = 1 을 씁니다. T1 의 증가가 덮였습니다.",
      "T2 also stores 0 + 1 = 1, overwriting T1's increment.",
      { changed: ["count"], wrote: 1 },
    );
    r.shot(
      "읽기와 쓰기가 각각 원자적이어도 그 사이에 남이 끼어듭니다.",
      "Each load and store was atomic, yet the other thread got in between them.",
      { verdict: "lost" },
    );
    return r.frames;
  };

  return [
    { label: say("평범한 깃발", "Plain flag"), frames: plain() },
    { label: say("원자적 깃발", "Atomic flag"), frames: atomic() },
    { label: say("읽기 + 쓰기", "Load + store"), frames: split() },
  ];
}
