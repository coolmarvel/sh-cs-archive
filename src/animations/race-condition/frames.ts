// 경쟁 상태와 임계 구역 (OS-011). 세 시나리오:
//   space    주소 공간 하나에 코드와 전역 데이터는 하나, 스택은 스레드마다. 지역 변수 r 은 제 스택에만 있고 count 는 모두가 본다
//   order    count = 1 에서 T1 은 count = count * 2, T2 는 count = count + 1. 한 줄을 통째로 돌려도 차례에 따라 3 또는 4
//   overlap  둘 다 쓰기 전에 읽으면 2. 끝 단계에서 세 결과(2, 3, 4)를 모은다
// 작은 기계(Sim)가 읽기와 쓰기를 실제로 하며 단계마다 모습을 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2";
export type Order = "T1T2" | "T2T1" | "overlap";
export const WHO: readonly Who[] = ["T1", "T2"];

export interface RcState {
  mode: "space" | "order";
  count: number;
  /** 스레드마다 제 스택의 지역 변수 r. 아직 없으면 null */
  r: Record<Who, number | null>;
  /** 이번 단계에 움직인 스레드와 한 일: 읽기(count 에서 r 로), 제 r 고치기, 쓰기(r 에서 count 로), 한 줄 통째로 */
  touch: { who: Who; kind: "read" | "local" | "write" | "line" } | null;
  /** 지금까지 끝난 차례와 그 결과 */
  results: { order: Order; value: number }[];
  /** 끝 단계의 정리 */
  summary: boolean;
}

/** T1 은 두 배, T2 는 하나 더하기 */
export const apply = (who: Who, r: number) => (who === "T1" ? r * 2 : r + 1);

class Sim {
  s: RcState;
  out: RcState[] = [];
  constructor(mode: RcState["mode"], count: number) {
    this.s = { mode, count, r: { T1: null, T2: null }, touch: null, results: [], summary: false };
  }
  private snap(touch: RcState["touch"]) {
    this.s.touch = touch;
    this.out.push(structuredClone(this.s));
  }
  start() {
    this.snap(null);
  }
  /** r = count */
  read(who: Who) {
    this.s.r[who] = this.s.count;
    this.snap({ who, kind: "read" });
  }
  /** 제 스택의 r 만 고친다: T1 은 r = r * 2 */
  local(who: Who) {
    this.s.r[who] = apply(who, this.s.r[who]!);
    this.snap({ who, kind: "local" });
  }
  /** count = 읽어 둔 r 로 계산한 값 */
  write(who: Who, computed = true) {
    this.s.count = computed ? apply(who, this.s.r[who]!) : this.s.r[who]!;
    this.snap({ who, kind: "write" });
  }
  /** 한 줄을 끼어들 틈 없이 통째로: r = count; count = 계산 */
  line(who: Who) {
    this.s.r[who] = this.s.count;
    this.s.count = apply(who, this.s.r[who]!);
    this.snap({ who, kind: "line" });
  }
  record(order: Order) {
    this.s.results.push({ order, value: this.s.count });
  }
  reset(count: number) {
    this.s.count = count;
    this.s.r = { T1: null, T2: null };
  }
  finish(results?: RcState["results"]) {
    if (results) this.s.results = results;
    this.s.summary = true;
    this.snap(null);
  }
}

/** 두 줄을 읽기(R)와 쓰기(W)로 나눠 모든 끼워 넣기를 돌려 나올 수 있는 결과를 모은다. locked 면 스레드마다 R 과 W 를 한 잠금으로 감싼다 */
export function allOutcomes(locked = false): number[] {
  const seen = new Set<number>();
  // 스레드마다 R 이 W 보다 앞인 여섯 가지 차례
  const orders = ["1R1W2R2W", "1R2R1W2W", "1R2R2W1W", "2R1R1W2W", "2R1R2W1W", "2R2W1R1W"];
  for (const o of orders) {
    // 한 스레드의 읽기와 쓰기를 한 잠금으로 감싸면 그 R 과 W 사이에 남이 끼지 못한다
    if (locked && !/^(.)R\1W(.)R\2W$/.test(o)) continue;
    let count = 1;
    const r: Record<string, number> = {};
    for (let k = 0; k < o.length; k += 2) {
      const who = o[k] === "1" ? "T1" : "T2";
      if (o[k + 1] === "R") r[who] = count;
      else count = apply(who, r[who]);
    }
    seen.add(count);
  }
  return [...seen].sort((a, b) => a - b);
}

export const describe = (s: RcState) =>
  `${s.mode} | count ${s.count} | r T1 ${s.r.T1 ?? "-"} T2 ${s.r.T2 ?? "-"}${
    s.touch ? ` | ${s.touch.who} ${s.touch.kind}` : ""
  } | results ${s.results.map((x) => `${x.order}=${x.value}`).join(",") || "-"}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<RcState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames = (out: RcState[], lines: [string, string][]): Frame<RcState>[] => {
    if (out.length !== lines.length)
      throw new Error(`frames ${out.length} vs captions ${lines.length}`);
    return out.map((state, k) => ({ state, caption: say(...lines[k]) }));
  };

  // 1. 무엇을 함께 쓰나
  const a = new Sim("space", 1);
  a.start();
  a.read("T1");
  a.read("T2");
  a.local("T1");
  a.write("T1", false);
  a.finish();
  const space = frames(a.out, [
    [
      "한 프로세스의 두 스레드. 코드와 전역 count 는 하나, 스택은 둘입니다.",
      "Two threads in one process: one copy of the code and the global count, two stacks.",
    ],
    [
      "T1 이 count 를 읽어 제 스택의 지역 변수 r 에 둡니다. r = 1.",
      "T1 reads count into the local variable r on its own stack. r = 1.",
    ],
    [
      "T2 도 count 를 읽어 r 에 둡니다. 이름은 같아도 다른 칸입니다.",
      "T2 also reads count into r. Same name, but a different slot.",
    ],
    [
      "T1 이 제 r 을 두 배로 바꿉니다. T2 의 r 은 1 그대로입니다.",
      "T1 doubles its own r. T2's r stays 1.",
    ],
    [
      "T1 이 r 을 count 에 씁니다. 함께 쓰는 count 는 이제 2 입니다.",
      "T1 writes r to count. The shared count is now 2.",
    ],
    [
      "T2 의 r 은 아직 옛 값 1. count 를 만지는 두 줄이 임계 구역입니다.",
      "T2's r still holds the old 1. The two lines that touch count are the critical section.",
    ],
  ]);

  // 2. 한 줄씩 통째로 돌아도 차례가 결과를 바꾼다
  const b = new Sim("order", 1);
  b.start();
  b.line("T1");
  b.line("T2");
  b.record("T1T2");
  b.reset(1);
  b.start();
  b.line("T2");
  b.line("T1");
  b.record("T2T1");
  b.finish();
  const order = frames(b.out, [
    [
      "count 는 1. T1 은 두 배로, T2 는 하나 더하는 줄을 한 번씩 돕니다.",
      "count is 1. T1 runs a line that doubles it, T2 a line that adds one, once each.",
    ],
    [
      "T1 이 먼저 줄을 통째로 돕니다. 1 을 읽어 2 를 씁니다.",
      "T1 goes first and runs its whole line: it reads 1 and writes 2.",
    ],
    [
      "이어서 T2 가 2 를 읽어 3 을 씁니다. 결과는 3 입니다.",
      "Then T2 reads 2 and writes 3. The result is 3.",
    ],
    ["처음부터 다시. 이번에는 T2 가 먼저 돕니다.", "Start over. This time T2 goes first."],
    ["T2 가 1 을 읽어 2 를 씁니다.", "T2 reads 1 and writes 2."],
    ["T1 이 2 를 읽어 4 를 씁니다. 결과는 4 입니다.", "T1 reads 2 and writes 4. The result is 4."],
    [
      "같은 두 줄인데 차례에 따라 3 또는 4. 이것이 경쟁 상태입니다.",
      "The same two lines give 3 or 4 depending on the order. That is a race condition.",
    ],
  ]);

  // 3. 둘 다 쓰기 전에 읽으면
  const c = new Sim("order", 1);
  c.start();
  c.read("T1");
  c.read("T2");
  c.write("T1");
  c.write("T2");
  c.record("overlap");
  c.finish([{ order: "T1T2", value: 3 }, { order: "T2T1", value: 4 }, ...c.s.results]);
  const overlap = frames(c.out, [
    [
      "다시 count 는 1. 이번에는 두 줄을 읽기와 쓰기로 나눠 봅니다.",
      "count is 1 again. This time each line is split into its read and its write.",
    ],
    ["T1 이 count 를 읽습니다. r = 1.", "T1 reads count. r = 1."],
    [
      "T1 이 쓰기 전에 T2 도 읽습니다. 역시 r = 1.",
      "Before T1 writes, T2 reads too. Its r is also 1.",
    ],
    ["T1 이 1 의 두 배 2 를 씁니다.", "T1 writes 2, double of 1."],
    [
      "T2 가 1 에 하나 더한 2 를 씁니다. T1 이 쓴 값을 덮었습니다.",
      "T2 writes 2, one more than 1, overwriting T1's write.",
    ],
    [
      "앞의 3, 4 와 함께 결과는 셋. 잠금으로 감싸도 3 과 4 는 남습니다.",
      "With the earlier 3 and 4 there are three results. A lock around each line still leaves 3 and 4.",
    ],
  ]);

  return [
    { label: say("함께와 따로", "Shared and private"), frames: space },
    { label: say("차례 둘", "Two orders"), frames: order },
    { label: say("읽기가 겹침", "Reads overlap"), frames: overlap },
  ];
}
