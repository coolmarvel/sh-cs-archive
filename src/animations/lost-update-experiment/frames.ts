// 두 스레드가 백만 번씩: 얼마나 잃나 (OS-011). 두 스레드가 count = count + 1 을 되풀이할 때 언제 증가를 잃는지 시간 줄로 본다.
//   before  CPU 하나. T1 이 읽고 1 을 더한 뒤 쓰기 전에 시간 조각이 끝난다. T2 의 조각 전체가 지워진다
//   after   CPU 하나. 쓰기를 마친 뒤에 조각이 끝나면 잃지 않는다
//   two     CPU 둘. 두 스레드가 같은 때에 읽으면 조각과 상관없이 하나씩 잃는다
// 수는 설명을 위한 작은 수다(실험의 수는 글의 표). 작은 기계(Machine)가 읽기와 쓰기를 실제로 하며 단계마다 모습을 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2";
export const WHO: readonly Who[] = ["T1", "T2"];

/** 시간 줄의 조각 하나. 같은 열(col)에 놓인 조각은 같은 때에 돈 것이다 */
export interface Bar {
  key: string;
  who: Who;
  col: number;
  /** run: 읽고 쓰기를 n 번 다 함. read: n 을 읽음(1 을 더해 쥔다). write: n 을 씀 */
  kind: "run" | "read" | "write";
  n: number;
  /** 옛 값을 쓰는 바람에 지워진 증가가 있다(쓰기) 또는 이 조각의 증가가 지워졌다(run) */
  lost?: boolean;
}

export interface LuState {
  cpus: 1 | 2;
  count: number;
  done: Record<Who, number>;
  /** 읽고 1 을 더해 레지스터에 쥐고 아직 쓰지 않은 값 */
  held: Record<Who, number | null>;
  /** 시나리오 전체의 열 차례: 열마다 가장 많이 더한 수(run) 또는 0(읽기, 쓰기). 열의 폭을 정한다 */
  cols: number[];
  bars: Bar[];
  /** 이번 단계에 더한 조각의 key */
  fresh: string[];
  summary: boolean;
}

export const totalDone = (s: LuState) => s.done.T1 + s.done.T2;
export const lost = (s: LuState) => totalDone(s) - s.count;

/** 이번 단계에 같은 열의 두 쓰기가 같은 값을 써서 하나를 잃었다 (CPU 둘). 어느 쪽이 덮었는지 가릴 수 없어 조각 대신 count 를 칠한다 */
export function clashed(s: LuState): boolean {
  const writes = s.fresh
    .map((k) => s.bars.find((b) => b.key === k))
    .filter((b): b is Bar => b !== undefined && b.kind === "write");
  return writes.length > 1 && new Set(writes.map((b) => b.n)).size < writes.length;
}

class Machine {
  s: LuState;
  out: LuState[] = [];
  private col = 0;
  private fresh: string[] = [];
  /** 스레드가 읽은 열 (아직 쓰지 않았을 때) */
  private readAt: Record<Who, number | null> = { T1: null, T2: null };
  constructor(cpus: 1 | 2) {
    this.s = {
      cpus,
      count: 0,
      done: { T1: 0, T2: 0 },
      held: { T1: null, T2: null },
      cols: [],
      bars: [],
      fresh: [],
      summary: false,
    };
  }
  private bar(b: Omit<Bar, "key" | "col">) {
    const key = `${b.who}-${this.col}`;
    this.s.bars.push({ ...b, key, col: this.col });
    this.fresh.push(key);
  }
  private nextCol() {
    this.col++;
  }
  snap() {
    this.s.fresh = this.fresh;
    this.fresh = [];
    this.out.push(structuredClone(this.s));
  }
  /** who 가 끼어들기 없이 n 번 읽고 1 을 더하고 쓴다 */
  run(who: Who, n: number, ownCol = true) {
    if (this.s.held[who] !== null) throw new Error(`${who} holds a value`);
    for (let k = 0; k < n; k++) {
      const r = this.s.count;
      this.s.count = r + 1;
      this.s.done[who]++;
    }
    this.bar({ who, kind: "run", n });
    if (ownCol) this.nextCol();
  }
  /** 읽고 1 을 더해 쥔다. 쓰기는 아직 */
  read(whos: readonly Who[]) {
    for (const who of whos) {
      if (this.s.held[who] !== null) throw new Error(`${who} already holds`);
      this.bar({ who, kind: "read", n: this.s.count });
      this.s.held[who] = this.s.count + 1;
      this.readAt[who] = this.col;
    }
    this.nextCol();
  }
  /** 쥐고 있던 값을 쓴다. 읽은 뒤에 남이 더한 증가는 덮여 사라진다 */
  write(whos: readonly Who[]) {
    for (const who of whos) {
      const v = this.s.held[who];
      if (v === null) throw new Error(`${who} holds nothing`);
      const before = this.s.count;
      this.s.count = v;
      this.s.done[who]++;
      // 덮인 것: 이 스레드가 읽은 뒤 쓰기 전까지 남이 끝낸 run 조각
      const wiped = before + 1 - v;
      if (wiped > 0) {
        for (const b of this.s.bars)
          if (b.who !== who && b.kind === "run" && b.col > this.readAt[who]!) b.lost = true;
      }
      this.bar({ who, kind: "write", n: v, lost: wiped > 0 && whos.length === 1 });
      this.s.held[who] = null;
      this.readAt[who] = null;
    }
    this.nextCol();
  }
  finish() {
    this.s.summary = true;
    this.snap();
  }
}

/** 시나리오의 모든 단계에 열 차례를 채운다 */
function withCols(out: LuState[]): LuState[] {
  const end = out[out.length - 1];
  const cols: number[] = [];
  for (const b of end.bars) cols[b.col] = Math.max(cols[b.col] ?? 0, b.kind === "run" ? b.n : 0);
  return out.map((s) => ({ ...s, cols }));
}

export const describe = (s: LuState) =>
  `cpus ${s.cpus} | count ${s.count} | done ${s.done.T1}+${s.done.T2} lost ${lost(s)} | held T1 ${
    s.held.T1 ?? "-"
  } T2 ${s.held.T2 ?? "-"} | ${s.bars
    .map((b) => `${b.who}:${b.kind}${b.n}${b.lost ? "!" : ""}@${b.col}`)
    .join(" ")}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<LuState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames = (out: LuState[], lines: [string, string][]): Frame<LuState>[] => {
    if (out.length !== lines.length)
      throw new Error(`frames ${out.length} vs captions ${lines.length}`);
    return withCols(out).map((state, k) => ({ state, caption: say(...lines[k]) }));
  };

  // 1. 쓰기 전에 시간 조각이 끝남
  const a = new Machine(1);
  a.snap();
  a.run("T1", 3);
  a.snap();
  a.read(["T1"]);
  a.snap();
  a.run("T2", 4);
  a.snap();
  a.write(["T1"]);
  a.snap();
  a.finish();
  const before = frames(a.out, [
    [
      "CPU 하나에 count 0. 두 스레드가 count = count + 1 을 되풀이합니다.",
      "One CPU, count 0. Two threads repeat count = count + 1.",
    ],
    [
      "T1 의 시간 조각. 세 번 더해 count 는 3.",
      "T1's time slice: three increments, so count is 3.",
    ],
    [
      "T1 이 3 을 읽고 1 을 더해 4 를 쥔 채, 쓰기 전에 조각이 끝납니다.",
      "T1 reads 3 and holds 4 in a register, but its slice ends before the store.",
    ],
    ["T2 의 시간 조각. 네 번 더해 count 는 7.", "T2's time slice: four increments, so count is 7."],
    [
      "다시 T1. 쥐고 있던 4 를 씁니다. T2 가 더한 넷이 지워졌습니다.",
      "Back to T1. It stores the 4 it held, wiping out T2's four increments.",
    ],
    [
      "더하기는 8 번, count 는 4. 쓰기 전에 밀리면 남의 조각을 통째로 잃습니다.",
      "8 increments, count 4. A thread cut off before its store erases a whole slice of the other's work.",
    ],
  ]);

  // 2. 쓰기를 마친 뒤에 조각이 끝남
  const b = new Machine(1);
  b.snap();
  b.run("T1", 3);
  b.snap();
  b.run("T1", 1);
  b.snap();
  b.run("T2", 4);
  b.snap();
  b.run("T1", 1);
  b.snap();
  b.finish();
  const after = frames(b.out, [
    [
      "다시 count 0. 이번에는 쓰기를 마친 뒤에 조각이 끝납니다.",
      "count is 0 again. This time the slice ends after a store.",
    ],
    ["T1 이 세 번 더해 count 는 3.", "T1 adds three times, so count is 3."],
    [
      "T1 이 넷째 더하기를 다 쓴 뒤에 조각이 끝납니다. count = 4.",
      "T1 finishes its fourth increment, store included, then its slice ends. count = 4.",
    ],
    [
      "T2 가 4 에서 시작해 네 번 더합니다. count = 8.",
      "T2 starts from 4 and adds four times. count = 8.",
    ],
    ["T1 이 돌아와 8 을 읽고 9 를 씁니다.", "T1 comes back, reads 8 and stores 9."],
    [
      "더하기 9 번, count 9. 읽기와 쓰기 사이에서 끊기지 않으면 잃지 않습니다.",
      "9 increments, count 9. Nothing is lost unless the cut falls between a read and its store.",
    ],
  ]);

  // 3. CPU 둘: 같은 때에 읽기
  const c = new Machine(2);
  c.snap();
  c.read(["T1", "T2"]);
  c.snap();
  c.write(["T1", "T2"]);
  c.snap();
  c.run("T1", 1);
  c.run("T2", 1);
  c.snap();
  c.read(["T1", "T2"]);
  c.snap();
  c.write(["T1", "T2"]);
  c.snap();
  c.finish();
  const two = frames(c.out, [
    [
      "이번에는 CPU 둘. T1 과 T2 가 정말로 같은 때에 돕니다.",
      "Now two CPUs. T1 and T2 really run at the same time.",
    ],
    ["같은 순간에 둘 다 count 0 을 읽습니다.", "At the same moment both read count 0."],
    [
      "둘 다 1 을 씁니다. 두 번 더했는데 1, 하나를 잃었습니다.",
      "Both store 1. Two increments, yet count is 1: one is lost.",
    ],
    [
      "때가 엇갈리면 잃지 않습니다. T1 다음 T2 가 더해 3.",
      "When the timing differs nothing is lost: T1, then T2, makes 3.",
    ],
    ["또 같은 순간에 둘 다 3 을 읽습니다.", "Again both read 3 at the same moment."],
    [
      "둘 다 4 를 씁니다. 잃은 증가가 2 로 늘었습니다.",
      "Both store 4. The lost increments grow to 2.",
    ],
    [
      "CPU 가 여럿이면 조각이 끝나지 않아도 겹칠 때마다 하나씩 잃습니다.",
      "With several CPUs, every overlap loses one increment, no slice end needed.",
    ],
  ]);

  return [
    { label: say("쓰기 전에 밀림", "Cut before store"), frames: before },
    { label: say("쓴 뒤에 밀림", "Cut after store"), frames: after },
    { label: say("CPU 둘", "Two CPUs"), frames: two },
  ];
}
