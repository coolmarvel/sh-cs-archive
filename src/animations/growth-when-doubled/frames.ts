// 두 배로 늘리면 일은 몇 배가 되나 (DSA-011). 걸음의 수를 네모의 넓이로 그려 n 을 두 배로 늘릴 때마다 무엇이 붙는지 본다.
// 둘째 시나리오의 시간은 삽입 정렬을 실제로 재어 얻은 값이다 (레슨의 출처 절).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, ro } from "@/lib/josa";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export const SHAPES = ["one", "log", "line", "nlog", "square"] as const;
export type Shape = (typeof SHAPES)[number];

/** n 일 때의 걸음 수 */
export function work(shape: Shape, n: number): number {
  if (shape === "one") return 1;
  if (shape === "log") return Math.log2(n);
  if (shape === "line") return n;
  return shape === "nlog" ? n * Math.log2(n) : n * n;
}

export interface ShapeState {
  kind: "shape";
  n: number;
  /** 두 배로 늘리기 전의 n */
  before: number | null;
  /** 이 시나리오에서 가장 큰 n. 네모의 배율을 정한다 */
  most: number;
  /** 지금 보는 모양들. 없으면 모두 */
  focus: readonly Shape[] | null;
  done: boolean;
}

/** 재어 본 한 줄: n 과 걸린 시간(ms) */
export type Timing = readonly [n: number, ms: number];
export const TIMINGS: readonly Timing[] = [
  [10_000, 9.13],
  [20_000, 36.62],
  [40_000, 147.63],
  [80_000, 589.33],
  [160_000, 2376.42],
];
export const factor = (i: number) => TIMINGS[i][1] / TIMINGS[i - 1][1];
/** 앞의 네 줄로 짐작한 다섯째 시간 */
export const GUESS = TIMINGS[3][1] * 4;

export interface TimingState {
  kind: "timing";
  /** 재어 본 줄의 수와, 그 가운데 방금 잰 줄의 수 */
  seen: number;
  fresh: number;
  /** 마지막 줄을 짐작으로 적었나 */
  guess: boolean;
  done: boolean;
}
export type GrowthState = ShapeState | TimingState;

const shape = (
  n: number,
  most: number,
  more: Partial<Pick<ShapeState, "before" | "focus" | "done">> = {},
): ShapeState => ({ kind: "shape", n, most, before: null, focus: null, done: false, ...more });

/** 소수점 아래 한 자리까지. 떨어지면 정수로 */
const round = (n: number) => Math.round(n * 10) / 10;
export const short = (n: number) => round(n).toLocaleString("en-US");

export function scenarios(locale: Locale): Scenario<GrowthState>[] {
  const ko = locale === "ko";
  const at = (state: GrowthState, caption: string): Frame<GrowthState> => ({ state, caption });
  const timing = (seen: number, more: Partial<TimingState> = {}): TimingState => ({
    kind: "timing",
    seen,
    fresh: 1,
    guess: false,
    done: false,
    ...more,
  });
  return [
    {
      label: ko ? "두 배로 늘리기" : "Doubling n",
      frames: [
        at(
          shape(4, 16),
          ko
            ? "n 이 4 일 때 다섯 방법이 하는 일입니다. 네모의 넓이가 걸음의 수입니다."
            : "Five methods with n at 4. The area of each shape is the number of steps it takes.",
        ),
        at(
          shape(8, 16, { before: 4 }),
          ko
            ? "n 을 8 로 늘렸습니다. 파랑은 앞에서 하던 일, 주황은 새로 는 일입니다."
            : "Now n is 8. Blue is the work from before, and orange is the work that was added.",
        ),
        at(
          shape(8, 16, { before: 4, focus: ["one", "log"] }),
          ko
            ? "1 은 그대로입니다. log n 은 n 이 두 배가 되어도 한 걸음만 늡니다."
            : "1 has not changed. log n takes just one more step when n doubles.",
        ),
        at(
          shape(8, 16, { before: 4, focus: ["line", "nlog"] }),
          ko
            ? "n 은 두 배입니다. n log n 은 두 배가 된 위에 n 걸음짜리 줄이 하나 더 붙습니다."
            : "n has doubled. n log n has doubled too, with one more row of n steps on top.",
        ),
        at(
          shape(8, 16, { before: 4, focus: ["square"] }),
          ko
            ? "n² 은 가로와 세로가 함께 두 배라 네 배입니다."
            : "n² doubles in width and in height, so it is four times as large.",
        ),
        at(
          shape(16, 16, { before: 8 }),
          ko
            ? "한 번 더 두 배로 늘려도 같습니다. log n 은 또 한 걸음, n² 은 또 네 배입니다."
            : "Double it again and the same happens: one more step for log n, four times as much for n².",
        ),
        at(
          shape(16, 16, { before: 8, done: true }),
          ko
            ? "n 을 두 배로 늘렸을 때 일이 몇 배가 되는지를 보면 어느 모양인지 알 수 있습니다."
            : "Double n, see by what factor the work grows, and you know which shape it is.",
        ),
      ],
    },
    {
      label: ko ? "재서 알아내기" : "By measuring",
      frames: [
        at(
          timing(1),
          ko
            ? "속을 모르는 프로그램에 카드 10,000장을 넣으니 9 ms 걸렸습니다. 이것만으로는 아무것도 모릅니다."
            : "A program we know nothing about takes 9 ms for 10,000 cards. That alone tells us nothing.",
        ),
        at(
          timing(2),
          ko
            ? "카드를 두 배로 늘리니 37 ms 입니다. 네 배쯤 걸렸습니다."
            : "With twice as many cards it takes 37 ms, about four times as long.",
        ),
        at(
          timing(4, { fresh: 2 }),
          ko
            ? "두 번 더 늘려도 저마다 네 배입니다. 두 배에 네 배이니 n² 모양입니다."
            : "Two more doublings, four times as long each time. Twice the cards, four times the time: that is n².",
        ),
        at(
          timing(4, { fresh: 0, guess: true }),
          ko
            ? "그러면 재기 전에 짐작해 봅니다. 160,000장은 589 ms 의 네 배인 2,357 ms 쯤입니다."
            : "Now we can guess before measuring. 160,000 cards should take four times 589 ms, about 2,357 ms.",
        ),
        at(
          timing(5, { done: true }),
          ko
            ? "재어 보니 2,376 ms 입니다. 짐작과 1% 도 다르지 않습니다. 이 프로그램은 삽입 정렬이었습니다."
            : "It measures 2,376 ms, less than 1% off the guess. The program was insertion sort.",
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024): n 을 넣으면 두 배로 늘려 견준다 */
export const input = sceneInput({
  fields: [number({ label: { ko: "n", en: "n" }, start: "5", range: [2, 10] })],
  samples: [["2"], ["10"], ["7"]],
  frames: (locale, n): Frame<GrowthState>[] => {
    const ko = locale === "ko";
    const most = n * 2;
    const of = (kind: Shape, count: number) => short(work(kind, count));
    const twice = (more: Partial<Pick<ShapeState, "focus" | "done">> = {}) =>
      shape(most, most, { before: n, ...more });
    return [
      {
        state: shape(n, most),
        caption: ko
          ? `n 이 ${n} 일 때입니다. n 은 ${n} 걸음, n² 은 ${n * n} 걸음입니다.`
          : `With n at ${n}, the shape n takes ${n} steps and n² takes ${n * n}.`,
      },
      {
        state: twice(),
        caption: ko
          ? `n 을 두 배인 ${ro(most)} 늘렸습니다. 파랑은 앞에서 하던 일, 주황은 새로 는 일입니다.`
          : `Now n is ${most}. Blue is the work from before, and orange is the work that was added.`,
      },
      {
        state: twice({ focus: ["one", "log"] }),
        caption: ko
          ? `1 은 그대로입니다. log n 은 ${of("log", n)} 에서 ${ro(round(work("log", most)))} 한 걸음만 늡니다.`
          : `1 has not changed. log n goes from ${of("log", n)} to ${of("log", most)}, just one step more.`,
      },
      {
        state: twice({ focus: ["line", "nlog"] }),
        caption: ko
          ? `n 은 두 배입니다. n log n 은 두 배가 된 위에 ${most} 걸음이 더 붙어 ${of("nlog", most)} 걸음입니다.`
          : `n has doubled. n log n has doubled too, plus ${most} more steps, for ${of("nlog", most)} in all.`,
      },
      {
        state: twice({ focus: ["square"] }),
        caption: ko
          ? `n² 은 ${n * n} 에서 네 배인 ${josa(most * most, "이", "가")} 됩니다.`
          : `n² goes from ${n * n} to ${most * most}, four times as much.`,
      },
      {
        state: twice({ done: true }),
        caption: ko
          ? "n 이 얼마였든 두 배로 늘리면 log n 은 한 걸음, n 은 두 배, n² 은 네 배입니다."
          : "Whatever n was, doubling it adds one step to log n, doubles n and makes n² four times as large.",
      },
    ];
  },
});

export function describe(s: GrowthState): string {
  if (s.kind === "timing")
    return `재어 본 줄 ${s.seen}${s.guess ? `, 짐작 ${Math.round(GUESS)}ms` : ""}${s.done ? ", 끝" : ""}`;
  return `n ${s.n}${s.before === null ? "" : ` (앞은 ${s.before})`}: ${SHAPES.map((k) => short(work(k, s.n))).join(" / ")}${s.focus ? `, 보는 것 ${s.focus.join(" ")}` : ""}${s.done ? ", 끝" : ""}`;
}
