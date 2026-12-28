// 번호 한 바퀴와 얼리기 (DB-005): 얼리지 않으면, 얼리면, 막아서는 문턱.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  alarm,
  FORCE,
  isPast,
  isVisible,
  STOP,
  WARN,
  YOUNG,
  type Alarm,
  type Row,
} from "./xid-ring";

export interface RingState {
  kind: "ring";
  now: number;
  /** 앞 단계의 지금 번호. 고리가 돈 만큼을 그린다 */
  was: number;
  /** 과거와 미래를 갈라 보이나 */
  split: boolean;
  rows: readonly Row[];
  /** 이번 단계에 표시를 적은 줄 */
  marked: string | null;
}
export interface AgeState {
  kind: "age";
  age: number;
  alarm: Alarm;
  /** 얼리는 청소가 도는 중인가, 막 끝났나 */
  cleaning: "none" | "running" | "done";
}
export type WrapState = RingState | AgeState;

export function scenarios(locale: Locale): Scenario<WrapState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: WrapState[], captions: string[]): Scenario<WrapState> => ({
    label,
    frames: captions.map((caption, i): Frame<WrapState> => ({ state: states[i], caption })),
  });

  const a: Row = { name: "A", value: 100, by: 5, frozen: false };
  const ice: Row = { ...a, frozen: true };
  const b: Row = { name: "B", value: 70, by: 5, frozen: false };
  let last = 6;
  const ring = (now: number, rows: Row[], more: Partial<RingState> = {}): RingState => {
    const was = last;
    last = now;
    return { kind: "ring", now, was, split: true, rows, marked: null, ...more };
  };
  const bare = [
    ring(6, [], { split: false }),
    ring(6, []),
    ring(6, [a]),
    ring(10, [a]),
    ring(13, [a]),
    ring(14, [a]),
  ];
  last = 6;
  const frozen = [
    ring(6, [a]),
    ring(10, [ice], { marked: "A" }),
    ring(13, [ice]),
    ring(14, [ice]),
    ring(6, [ice, b]),
  ];
  const age = (n: number, cleaning: AgeState["cleaning"] = "none"): AgeState => ({
    kind: "age",
    age: n,
    alarm: alarm(n),
    cleaning,
  });
  const guard = [
    age(100_000_000),
    age(FORCE, "running"),
    age(YOUNG, "done"),
    age(WARN),
    age(STOP),
    age(YOUNG, "done"),
  ];

  return [
    make(ko ? "얼리지 않으면" : "Without freezing", bare, [
      ko
        ? "번호를 16개로 줄인 고리입니다. 15 다음은 다시 0 이고, 지금은 6번 차례입니다."
        : "A ring of only 16 numbers. After 15 comes 0 again. Right now it is number 6's turn.",
      ko
        ? "번호를 견주는 법입니다. 지금에서 뒤로 여덟은 과거, 앞으로 일곱은 미래입니다."
        : "How numbers compare: the eight behind the current one are the past, the seven ahead the future.",
      ko
        ? "줄 A 는 5번이 넣고 확정했습니다. 5번은 과거에 있으니 A 가 보입니다."
        : "Row A was added by number 5, which committed. The 5 is in the past, so A is visible.",
      ko
        ? "번호를 쓸 때마다 고리가 돕니다. 10번이 되어도 5번은 아직 과거입니다."
        : "The ring turns with every number used. At number 10, the 5 is still in the past.",
      ko
        ? "13번이 되었습니다. 5번은 과거의 맨 끝에 와 있습니다."
        : "Now it is number 13's turn. The 5 has reached the very end of the past.",
      ko
        ? "하나를 더 쓰자 5번이 미래로 넘어갑니다. 아무도 지우지 않은 A 가 안 보입니다."
        : "One more number, and the 5 crosses into the future. A is gone, though nobody deleted it.",
    ]),
    make(ko ? "얼리면" : "With freezing", frozen, [
      ko
        ? "같은 줄 A 입니다. 이번에는 청소(VACUUM)가 제때 다녀갑니다."
        : "The same row A. This time VACUUM comes by in time.",
      ko
        ? "10번이 되었을 때 청소가 A 에 '얼림' 을 표시합니다. 넣은 번호 5 는 그대로 둡니다."
        : "At number 10, VACUUM marks A as frozen. The number 5 stays where it is.",
      ko
        ? "13번이 되었습니다. 얼린 줄은 번호를 견주지 않고, 언제나 과거에 넣은 것으로 칩니다."
        : "Now it is number 13's turn. The number of a frozen row is not compared. It always counts as past.",
      ko
        ? "5번이 미래로 넘어갔습니다. 그래도 A 는 보입니다."
        : "The 5 has crossed into the future. A is still visible.",
      ko
        ? "한 바퀴를 돌아 다시 쓰인 5번이 B 를 넣었습니다. 얼린 A 와 헷갈리지 않습니다."
        : "One turn later, 5 has been used again and has added B. It is not mixed up with the frozen A.",
    ]),
    make(ko ? "막아서는 문턱" : "The guard rails", guard, [
      ko
        ? "이제 실제 수입니다. 막대는 얼리지 않은 가장 오래된 번호의 나이이고, 끝이 반 바퀴입니다."
        : "Now the real figures. The bar is the age of the oldest number not yet frozen. It ends at half a turn.",
      ko
        ? "나이가 2억에 이르면 얼리는 청소가 돕니다. 자동 청소를 꺼 두었어도 돕니다."
        : "At 200 million, a cleaning that freezes starts, even if autovacuum has been turned off.",
      ko
        ? "오래된 줄을 얼리니 나이가 도로 줄었습니다. 대개는 여기서 끝납니다."
        : "The old rows are frozen, and the age has dropped again. Usually that is all.",
      ko
        ? "그 청소가 끝내 막히면 나이가 계속 늡니다. 1억이 남으면 쓸 때마다 경고합니다."
        : "If that cleaning stays blocked, the age keeps growing. With 100 million left, writes bring warnings.",
      ko
        ? "3백만이 남으면 새 번호를 주지 않습니다. 읽기는 되지만 쓰기는 거절당합니다."
        : "With 3 million left, no new numbers are given out. Reads still work, but writes are refused.",
      ko
        ? "막던 것을 치우고 VACUUM 으로 얼리면, 다시 쓸 수 있습니다."
        : "Clear away what was in the way and let VACUUM freeze, and writes work again.",
    ]),
  ];
}

export function describe(s: WrapState): string {
  if (s.kind === "age") {
    const say = {
      calm: "읽기와 쓰기가 됨",
      force: "읽기와 쓰기가 됨",
      warn: "쓸 때마다 경고",
      stop: "쓰기를 거절함",
    };
    const clean = { none: "", running: ", 얼리는 청소가 도는 중", done: ", 얼리기를 마침" };
    return `얼리지 않은 가장 오래된 번호의 나이 ${s.age}, ${say[s.alarm]}${clean[s.cleaning]}`;
  }
  const rows = s.rows.map(
    (r) =>
      `${r.name} ${r.value} 넣은 번호 ${r.by}(${isPast(r.by, s.now) ? "과거" : "미래"})${r.frozen ? " 얼림" : ""} ${isVisible(r, s.now) ? "보임" : "안 보임"}`,
  );
  const split = s.split ? ", 뒤로 여덟은 과거, 앞으로 일곱은 미래" : "";
  return `지금 번호 ${s.now}${split}. ${rows.join(" / ") || "줄 없음"}`;
}
