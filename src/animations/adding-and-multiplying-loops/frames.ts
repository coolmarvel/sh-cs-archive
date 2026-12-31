// 반복이 이어지면 더하고 겹치면 곱한다 (DSA-011). 칸 하나가 한 걸음, 줄 하나가 반복 한 번이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { plural, times } from "@/lib/josa";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

/** 이어진 반복 둘. big 이면 칸을 두 배로 늘린 아래 그림까지 */
export interface AfterState {
  kind: "after";
  loops: number;
  big: boolean;
  done: boolean;
}
/** 겹친 반복. half 면 뒤의 것하고만 견줘 줄마다 한 칸씩 짧아진다 */
export interface NestState {
  kind: "nest";
  half: boolean;
  /** 끝난 바깥 반복의 수 */
  passes: number;
  /** 뒤집으면 같은 짝이 되는 칸도 보이나 */
  mirror: boolean;
  big: boolean;
  done: boolean;
}
/** 직접 입력: 바깥 반복 rows 번, 안쪽 반복 cells 칸 */
export interface OwnState {
  kind: "own";
  rows: number;
  cells: number;
  passes: number;
  done: boolean;
}
export type LoopState = AfterState | NestState | OwnState;

/** 이어진 반복의 칸 수와 두 배 */
export const LINE = 8;
/** 겹친 반복의 n 과 두 배 */
export const SIDE = 6;
export const BIG = SIDE * 2;
/** 서로 다른 둘을 고르는 짝의 수 */
export const pairs = (n: number) => (n * (n - 1)) / 2;
/** 한 칸씩 짧아지는 반복에서 count 줄까지의 걸음 */
export const shrinking = (n: number, count: number) =>
  Array.from({ length: count }, (_, i) => n - 1 - i).reduce((a, b) => a + b, 0);

/** 그림 아래에 적는 셈 */
export function formula(s: LoopState): string {
  if (s.kind === "own") {
    if (s.passes === 0) return "0";
    return `${s.passes} × ${s.cells} = ${s.passes * s.cells}`;
  }
  if (s.kind === "after") {
    if (s.done) return "n + n = 2n";
    if (s.big) return `${LINE * 2} + ${LINE * 2} = ${LINE * 4}`;
    return s.loops < 2 ? String(LINE) : `${LINE} + ${LINE} = ${LINE * 2}`;
  }
  const row = (i: number) => (s.half ? SIDE - 1 - i : SIDE);
  if (s.done) return s.half ? "n(n - 1) ÷ 2" : "n × n = n²";
  if (s.big) return s.half ? `(144 - 12) ÷ 2 = ${pairs(BIG)}` : `${BIG} × ${BIG} = ${BIG * BIG}`;
  if (s.mirror) return `(36 - 6) ÷ 2 = ${pairs(SIDE)}`;
  if (s.passes === 1) return String(row(0));
  if (!s.half && s.passes === SIDE) return `${SIDE} × ${SIDE} = ${SIDE * SIDE}`;
  const terms = Array.from({ length: s.passes }, (_, i) => row(i)).filter((n) => n > 0);
  return `${terms.join(" + ")} = ${terms.reduce((a, b) => a + b, 0)}`;
}

export function scenarios(locale: Locale): Scenario<LoopState>[] {
  const ko = locale === "ko";
  const after = (more: Partial<AfterState>, caption: string): Frame<LoopState> => ({
    state: { kind: "after", loops: 2, big: false, done: false, ...more },
    caption,
  });
  const nest = (more: Partial<NestState>, caption: string): Frame<LoopState> => ({
    state: {
      kind: "nest",
      half: false,
      passes: SIDE,
      mirror: false,
      big: false,
      done: false,
      ...more,
    },
    caption,
  });
  return [
    {
      label: ko ? "이어진 반복" : "One after another",
      frames: [
        after(
          { loops: 1 },
          ko
            ? "칸 여덟 개를 처음부터 끝까지 한 번 봅니다. 여덟 걸음입니다."
            : "We go through eight cells once, from start to end. That is eight steps.",
        ),
        after(
          {},
          ko
            ? "끝난 뒤에 처음부터 한 번 더 봅니다. 여덟 걸음이 더해집니다."
            : "When that is over, we go through them once more. Eight more steps are added.",
        ),
        after(
          { big: true },
          ko
            ? "칸을 두 배로 늘리면 열여섯 걸음이 두 번입니다. 32 걸음이니 일도 두 배입니다."
            : "With twice as many cells it is sixteen steps, twice. That is 32, so the work doubles too.",
        ),
        after(
          { big: true, done: true },
          ko
            ? "이어진 반복은 걸음을 더합니다. n + n 은 2n 이고, 앞의 2 를 떼면 O(n) 입니다."
            : "Loops that follow each other add up. n + n is 2n, and without the 2 in front it is O(n).",
        ),
      ],
    },
    {
      label: ko ? "겹친 반복" : "One inside another",
      frames: [
        nest(
          { passes: 1 },
          ko
            ? "바깥 반복이 한 번 도는 동안 안쪽 반복은 여섯 칸을 모두 봅니다."
            : "While the outer loop goes around once, the inner loop visits all six cells.",
        ),
        nest(
          { passes: 2 },
          ko
            ? "바깥이 두 번째 돌면 안쪽은 처음부터 다시 여섯 칸을 봅니다."
            : "On the second pass of the outer loop, the inner loop visits the six cells all over again.",
        ),
        nest(
          {},
          ko
            ? "바깥이 여섯 번 돌았습니다. 여섯 칸짜리 줄이 여섯이라 36 걸음입니다."
            : "The outer loop has gone around six times. Six rows of six cells make 36 steps.",
        ),
        nest(
          { big: true },
          ko
            ? "n 을 두 배로 늘리면 줄도 두 배, 칸도 두 배입니다. 144 걸음이니 네 배입니다."
            : "Double n and there are twice the rows, each twice as long. 144 steps is four times as many.",
        ),
        nest(
          { big: true, done: true },
          ko
            ? "겹친 반복은 걸음을 곱합니다. n × n 은 n² 이니 O(n²) 입니다."
            : "Loops inside each other multiply. n × n is n², so this is O(n²).",
        ),
      ],
    },
    {
      label: ko ? "안쪽이 줄면" : "A shrinking inner loop",
      frames: [
        nest(
          { half: true, passes: 1 },
          ko
            ? "카드 여섯 장의 모든 짝을 견줍니다. A 는 나머지 다섯 장과 견줍니다."
            : "We compare every pair of six cards. A is compared with the other five.",
        ),
        nest(
          { half: true, passes: 2 },
          ko
            ? "B 는 A 와 이미 견줬으니 네 장만 남습니다."
            : "B has already met A, so only four are left for it.",
        ),
        nest(
          { half: true, passes: SIDE - 1 },
          ko
            ? "한 장씩 줄어 마지막에는 E 와 F 만 남습니다. 모두 15번입니다."
            : "One fewer each time, until only E and F are left. That makes 15 in all.",
        ),
        nest(
          { half: true, mirror: true },
          ko
            ? "자기 자신과 만나는 여섯 칸을 빼면 30칸입니다. 뒤집으면 같은 짝이니 그 절반입니다."
            : "Take away the six cells where a card meets itself. Of the other 30, half are the same pairs flipped.",
        ),
        nest(
          { half: true, mirror: true, big: true },
          ko
            ? "카드를 두 배로 늘리면 66번입니다. 절반만 하는데도 네 배 넘게 늘었습니다."
            : "With twice as many cards there are 66. Even at half the work, it is over four times as many.",
        ),
        nest(
          { half: true, mirror: true, big: true, done: true },
          ko
            ? "n² 의 절반쯤입니다. 절반도 앞에 곱한 수라 떼어 내고 똑같이 O(n²) 이라고 적습니다."
            : "It is about half of n². A half is just a number in front, so we drop it and still write O(n²).",
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024) */
export const input = sceneInput({
  fields: [
    number({ label: { ko: "바깥 반복", en: "Outer loop" }, start: "4", range: [1, 8] }),
    number({ label: { ko: "안쪽 반복", en: "Inner loop" }, start: "5", range: [1, 10] }),
  ],
  samples: [
    ["1", "1"],
    ["8", "10"],
    ["1", "10"],
    ["8", "1"],
  ],
  frames: (locale, rows, cells): Frame<LoopState>[] => {
    const ko = locale === "ko";
    const of = (passes: number, done = false): OwnState => ({
      kind: "own",
      rows,
      cells,
      passes,
      done,
    });
    const all = rows * cells;
    return [
      {
        state: of(0),
        caption: ko
          ? `바깥은 ${times(rows)}, 안쪽은 ${cells}칸입니다. 모두 몇 걸음일까요?`
          : `The outer loop goes around ${rows === 1 ? "once" : `${rows} times`} and the inner loop visits ${plural(cells, "cell")}. How many steps?`,
      },
      ...Array.from({ length: rows }, (_, i) => ({
        state: of(i + 1),
        caption: ko
          ? `바깥 ${i + 1}번째에 안쪽 ${cells}칸을 봅니다. 지금까지 ${(i + 1) * cells} 걸음입니다.`
          : `Pass ${i + 1} of the outer loop: ${plural(cells, "cell")} inside. ${plural((i + 1) * cells, "step")} so far.`,
      })),
      {
        state: of(rows, true),
        caption: ko
          ? `겹치면 ${rows} × ${cells} = ${all} 걸음입니다. 이어졌다면 ${rows} + ${cells} = ${rows + cells} 걸음입니다.`
          : `Nested, that is ${rows} × ${cells} = ${all}. One after the other it would be ${rows} + ${cells} = ${rows + cells}.`,
      },
    ];
  },
});

export function describe(s: LoopState): string {
  const end = s.done ? ", 끝" : "";
  if (s.kind === "after")
    return `이어진 반복 ${s.loops}${s.big ? ", 두 배" : ""}: ${formula(s)}${end}`;
  if (s.kind === "own") return `바깥 ${s.passes}/${s.rows}, 안쪽 ${s.cells}: ${formula(s)}${end}`;
  return `겹친 반복 ${s.half ? "절반" : "모두"} ${s.passes}${s.mirror ? ", 뒤집은 쪽" : ""}${s.big ? ", 두 배" : ""}: ${formula(s)}${end}`;
}
