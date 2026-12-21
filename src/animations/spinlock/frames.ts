// 스핀락: 기다리며 도는 잠금 (OS-019 이웃). CPU 하나를 두 스레드가 라운드 로빈으로 나눠 쓰고, 둘 다 같은 잠금이 필요하다.
//   T1: 잠금을 잡고 임계 구역 7 칸, T2: 임계 구역 2 칸. 타임 슬라이스는 3 칸. 잠금 잡기 자체는 칸을 쓰지 않는다(모형의 단순화)
//   잠금이 잡혀 있을 때 세 가지 대처:
//     spin : 슬라이스가 끝날 때까지 돌며 다시 확인한다 (칸마다 낭비)
//     yield: 한 번 확인한 칸을 쓰고 sched_yield 로 준비 줄 끝에 선다
//     sleep: 한 번 확인한 칸을 쓰고 잠든다. 잠금을 놓는 쪽이 하나를 깨워 준비 줄에 넣는다 (futex 의 대기와 깨우기)
// 단계는 스케줄러가 CPU 를 한 번 내준 차례(turn)마다 하나. 칸은 그림을 위한 시간 단위이고 실측값이 아니다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Name = "T1" | "T2";
export type Strategy = "spin" | "yield" | "sleep";
export type CellKind = "cs" | "spin" | "try";

export const QUANTUM = 3;
export const NEED: Record<Name, number> = { T1: 7, T2: 2 };
/** 세 시나리오가 같은 폭의 시간 줄을 쓴다 (가장 긴 spin 의 칸 수) */
export const HORIZON = 15;

export interface Cell {
  who: Name;
  kind: CellKind;
}

export interface SpinState {
  strategy: Strategy;
  t: number;
  cells: readonly (Cell | null)[];
  running: Name | null;
  ready: readonly Name[];
  asleep: readonly Name[];
  done: readonly Name[];
  holder: Name | null;
  /** 임계 구역에 남은 칸 */
  left: Record<Name, number>;
  /** 돌거나 확인만 하고 버린 칸 */
  wasted: number;
  /** CPU 가 다른 스레드로 넘어간 횟수 */
  switches: number;
  /** 차례가 바뀐 시각들 */
  marks: readonly number[];
  summary: boolean;
}

export type TurnEnd = "preempt" | "yield" | "sleep" | "done";

export interface Turn {
  who: Name;
  from: number;
  to: number;
  kinds: CellKind[];
  end: TurnEnd;
  woke: Name | null;
}

export function describe(s: SpinState): string {
  const row = s.cells.map((c) => (c ? `${c.who[1]}${c.kind[0]}` : "--")).join(" ");
  return `${s.strategy} | t ${s.t} | cpu ${s.running ?? "-"} | ready ${s.ready.join(",") || "-"} | asleep ${
    s.asleep.join(",") || "-"
  } | done ${s.done.join(",") || "-"} | lock ${s.holder ?? "-"} | left T1 ${s.left.T1} T2 ${s.left.T2} | wasted ${
    s.wasted
  } | switches ${s.switches} | ${row}${s.summary ? " | summary" : ""}`;
}

/** CPU 하나, 라운드 로빈, 잠금 하나 */
export class Sim {
  t = 0;
  cells: (Cell | null)[] = Array.from({ length: HORIZON }, () => null);
  ready: Name[] = ["T1", "T2"];
  asleep: Name[] = [];
  done: Name[] = [];
  holder: Name | null = null;
  left: Record<Name, number> = { ...NEED };
  wasted = 0;
  switches = 0;
  marks: number[] = [0];
  last: Name | null = null;

  constructor(readonly strategy: Strategy) {}

  private put(who: Name, kind: CellKind) {
    if (this.t >= HORIZON) throw new Error("time line too short");
    this.cells[this.t] = { who, kind };
    this.t += 1;
  }

  /** 준비 줄 맨 앞 스레드에게 CPU 를 한 번 준다. 차례가 끝나면 그 스레드를 제자리로 보낸다 */
  turn(): Turn {
    const who = this.ready.shift();
    if (!who) throw new Error("no thread is ready");
    if (this.last !== null && this.last !== who) this.switches += 1;
    this.last = who;
    const from = this.t;
    const kinds: CellKind[] = [];
    let woke: Name | null = null;
    let end: TurnEnd;
    for (;;) {
      if (this.holder !== who) {
        if (this.holder === null) {
          this.holder = who;
        } else if (this.strategy === "spin") {
          this.put(who, "spin");
          kinds.push("spin");
          this.wasted += 1;
          if (kinds.length === QUANTUM) {
            end = "preempt";
            break;
          }
          continue;
        } else {
          this.put(who, "try");
          kinds.push("try");
          this.wasted += 1;
          end = this.strategy;
          break;
        }
      }
      this.put(who, "cs");
      kinds.push("cs");
      this.left[who] -= 1;
      if (this.left[who] === 0) {
        this.holder = null;
        if (this.strategy === "sleep" && this.asleep.length) {
          woke = this.asleep.shift()!;
          this.ready.push(woke);
        }
        end = "done";
        break;
      }
      if (kinds.length === QUANTUM) {
        end = "preempt";
        break;
      }
    }
    this.marks.push(this.t);
    return { who, from, to: this.t, kinds, end, woke };
  }

  /** 차례를 마친 스레드를 보낸다: 준비 줄 끝, 잠듦, 끝남 */
  settle(turn: Turn) {
    if (turn.end === "done") this.done.push(turn.who);
    else if (turn.end === "sleep") this.asleep.push(turn.who);
    else this.ready.push(turn.who);
  }

  /** running 은 방금 차례를 쓴 스레드. 아직 제자리로 보내기 전의 모습이다 */
  state(running: Name | null, summary = false): SpinState {
    return {
      strategy: this.strategy,
      t: this.t,
      cells: [...this.cells],
      running,
      ready: [...this.ready],
      asleep: [...this.asleep],
      done: [...this.done],
      holder: this.holder,
      left: { ...this.left },
      wasted: this.wasted,
      switches: this.switches,
      marks: [...this.marks],
      summary,
    };
  }
}

export function scenarios(locale: Locale): Scenario<SpinState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const run = (strategy: Strategy, intro: [string, string], lines: [string, string][]) => {
    const sim = new Sim(strategy);
    const frames: Frame<SpinState>[] = [{ state: sim.state(null), caption: say(...intro) }];
    const turns: Turn[] = [];
    for (const [ko, en] of lines) {
      const turn = sim.turn();
      turns.push(turn);
      frames.push({ state: sim.state(turn.who), caption: say(ko, en) });
      sim.settle(turn);
    }
    if (sim.ready.length || sim.asleep.length) throw new Error("threads left over");
    return { sim, frames, turns };
  };

  const spin = run(
    "spin",
    [
      "CPU 하나를 T1 과 T2 가 3 칸씩 번갈아 씁니다. 둘 다 같은 잠금이 필요합니다.",
      "T1 and T2 take turns on one CPU, 3 cells each. Both need the same lock.",
    ],
    [
      [
        "T1 이 잠금을 잡고 임계 구역을 3 칸 하다가 타이머에 밀려납니다.",
        "T1 takes the lock, works 3 cells in its critical section, and is preempted by the timer.",
      ],
      [
        "T2 는 잠금이 잡혀 있어 3 칸 내내 돌며 확인만 합니다.",
        "The lock is taken, so T2 spins for all 3 cells, just checking.",
      ],
      [
        "T1 이 돌아와 3 칸 더 하고 또 밀려납니다. 잠금은 여전히 T1 의 것입니다.",
        "T1 comes back, works 3 more cells, and is preempted again. It still holds the lock.",
      ],
      [
        "T2 가 또 한 슬라이스를 통째로 돕니다. 쥔 쪽이 CPU 에 없으니 풀릴 수 없습니다.",
        "T2 spins away another whole slice. The holder is off the CPU, so the lock cannot be freed.",
      ],
      [
        "T1 이 남은 1 칸을 마치고 잠금을 놓은 뒤 끝납니다.",
        "T1 finishes its last cell, releases the lock and exits.",
      ],
      [
        "T2 가 잠금을 잡아 2 칸 일하고 놓습니다.",
        "T2 takes the lock, works 2 cells and releases it.",
      ],
    ],
  );
  spin.frames.push({
    state: spin.sim.state(null, true),
    caption: say(
      `모두 ${spin.sim.t} 칸 가운데 ${spin.sim.wasted} 칸을 돌며 버렸습니다. CPU 가 하나면 도는 동안 풀리지 않습니다.`,
      `${spin.sim.wasted} of ${spin.sim.t} cells were burned spinning. With one CPU the lock never frees while you spin.`,
    ),
  });

  const yielding = run(
    "yield",
    [
      "이번에는 잠금이 잡혀 있으면 sched_yield 로 CPU 를 내놓습니다.",
      "This time a thread that finds the lock taken gives up the CPU with sched_yield.",
    ],
    [
      [
        "T1 이 잠금을 잡고 3 칸 일하다가 밀려납니다.",
        "T1 takes the lock, works 3 cells and is preempted.",
      ],
      [
        "T2 는 한 번 확인하고 바로 양보합니다. 1 칸만 씁니다.",
        "T2 checks once and yields right away, using only 1 cell.",
      ],
      [
        "T1 이 3 칸 더 일합니다. 남은 일은 1 칸입니다.",
        "T1 works 3 more cells. One cell of work is left.",
      ],
      [
        "T2 가 또 확인하고 양보합니다. 다시 1 칸입니다.",
        "T2 checks again and yields again: 1 cell.",
      ],
      ["T1 이 마지막 1 칸을 하고 잠금을 놓습니다.", "T1 does its last cell and releases the lock."],
      ["T2 가 잠금을 잡아 2 칸 일합니다.", "T2 takes the lock and works 2 cells."],
    ],
  );
  yielding.frames.push({
    state: yielding.sim.state(null, true),
    caption: say(
      `모두 ${yielding.sim.t} 칸, 버린 칸은 ${yielding.sim.wasted} 칸입니다. 그래도 문맥 교환은 ${yielding.sim.switches} 번 그대로입니다.`,
      `${yielding.sim.t} cells, only ${yielding.sim.wasted} wasted. The context switches are still ${yielding.sim.switches}, as with spinning.`,
    ),
  });

  const sleeping = run(
    "sleep",
    [
      "이번에는 잠금이 잡혀 있으면 잠듭니다. 리눅스에서는 futex 가 이 일을 돕습니다.",
      "This time a thread that finds the lock taken goes to sleep. On Linux, futex helps with this.",
    ],
    [
      [
        "T1 이 잠금을 잡고 3 칸 일하다가 밀려납니다.",
        "T1 takes the lock, works 3 cells and is preempted.",
      ],
      [
        "T2 는 1 칸 동안 한 번 확인하고, 잠금이 잡혀 있어 잠들기로 합니다.",
        "T2 checks once during its 1 cell, finds the lock taken, and goes to sleep.",
      ],
      [
        "T1 이 3 칸 일해 타임 슬라이스가 끝나지만, 준비 줄은 비고 T2 는 잠들어 있습니다.",
        "T1 works 3 cells and its slice ends, but the ready queue is empty and T2 is asleep.",
      ],
      [
        "그래서 바로 T1 이 이어 갑니다. 1 칸을 마치고 잠금을 놓으며 T2 를 깨웁니다.",
        "So T1 runs again at once. It finishes its last cell, releases the lock and wakes T2.",
      ],
      ["깨어난 T2 가 잠금을 잡아 2 칸 일합니다.", "The woken T2 takes the lock and works 2 cells."],
    ],
  );
  sleeping.frames.push({
    state: sleeping.sim.state(null, true),
    caption: say(
      `모두 ${sleeping.sim.t} 칸, 버린 칸 ${sleeping.sim.wasted}, 문맥 교환 ${sleeping.sim.switches} 번. 잠든 스레드는 CPU 를 받지 않습니다.`,
      `${sleeping.sim.t} cells, ${sleeping.sim.wasted} wasted, ${sleeping.sim.switches} context switches. A sleeping thread is never given the CPU.`,
    ),
  });

  return [
    { label: say("돌기", "Spin"), frames: spin.frames },
    { label: say("양보", "Yield"), frames: yielding.frames },
    { label: say("잠들기", "Sleep"), frames: sleeping.frames },
  ];
}
