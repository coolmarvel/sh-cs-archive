// n 은 얼마까지 될까 (DSA-011). 1초에 10억 걸음을 걷는 컴퓨터로 여섯 모양이 1초 안에 다룰 수 있는 가장 큰 n 과,
// n 이 정해졌을 때 걸리는 시간을 셈한다. 재어 본 값이 아니라 걸음을 10억으로 나눈 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export const SHAPES = ["n", "n log n", "n²", "n³", "2ⁿ", "n!"] as const;
export type Shape = (typeof SHAPES)[number];

/** 1초에 걷는 걸음: 10억, 그리고 열 배 빠른 컴퓨터의 100억 (10 의 몇 제곱인지) */
export const SPEED = 9;
export const FASTER = 10;

/** log10(n!). 큰 n 은 스털링의 식으로 어림한다 */
function factorialLog(n: number): number {
  if (n > 200)
    return ((n + 0.5) * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * n)) / Math.LN10;
  let sum = 0;
  for (let i = 2; i <= n; i++) sum += Math.log10(i);
  return sum;
}

/** 걸음 수가 10 의 몇 제곱인가. 2ⁿ 과 n! 은 수로는 넘치므로 처음부터 로그로 셈한다 */
export function stepsLog(shape: Shape, n: number): number {
  if (shape === "2ⁿ") return n * Math.log10(2);
  if (shape === "n!") return factorialLog(n);
  if (shape === "n log n") return Math.log10(Math.max(n * Math.log2(n), 1));
  return Math.log10(n) * (shape === "n" ? 1 : shape === "n²" ? 2 : 3);
}

/** 10^budget 걸음 안에 다룰 수 있는 가장 큰 n */
export function largest(shape: Shape, budget: number): number {
  let [low, high] = [1, 10 ** budget + 1];
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (stepsLog(shape, middle) <= budget + 1e-12) low = middle;
    else high = middle;
  }
  return low;
}

export const num = (n: number) => n.toLocaleString("en-US");
const digits = (n: number, places: number) => num(Number(n.toPrecision(places)));

/** 10^log 걸음에 드는 시간을 사람의 말로 */
export function lasts(log: number, ko: boolean): string {
  const seconds = 10 ** (log - SPEED);
  const years = seconds / (365.25 * 86_400);
  if (seconds < 1e-5) return `${num(Math.round(seconds * 1e9))} ns`;
  if (seconds < 0.9995) return `${digits(seconds * 1000, 2)} ms`;
  if (seconds < 60) return ko ? `${digits(seconds, 2)}초` : `${digits(seconds, 2)} s`;
  if (seconds < 3_600)
    return ko ? `${digits(seconds / 60, 2)}분` : `${digits(seconds / 60, 2)} min`;
  if (seconds < 86_400)
    return ko ? `${digits(seconds / 3_600, 2)}시간` : `${digits(seconds / 3_600, 2)} h`;
  if (years < 1)
    return ko ? `${digits(seconds / 86_400, 3)}일` : `${digits(seconds / 86_400, 3)} days`;
  if (years < 1e6) return ko ? `${digits(years, 3)}년` : `${digits(years, 3)} years`;
  return ko ? "100만 년 넘게" : "over 1M years";
}

/** 1초 안에 다룰 수 있는 n */
export interface ReachState {
  kind: "reach";
  /** 지금까지 보인 줄과, 그 가운데 방금 보인 줄의 수 */
  shown: number;
  fresh: number;
  /** 열 배 빠른 컴퓨터로 바꿔 본 줄의 수. null 이면 바꾸지 않았다 */
  faster: number | null;
  done: boolean;
}
/** n 이 정해졌을 때 걸리는 시간 */
export interface TimeState {
  kind: "time";
  n: number;
  shown: number;
  done: boolean;
}
export type SizeState = ReachState | TimeState;

export function scenarios(locale: Locale): Scenario<SizeState>[] {
  const ko = locale === "ko";
  const reach = (shown: number, caption: string, fresh = 1): Frame<SizeState> => ({
    state: { kind: "reach", shown, fresh, faster: null, done: fresh === 0 },
    caption,
  });
  const faster = (count: number, caption: string, done = false): Frame<SizeState> => ({
    state: { kind: "reach", shown: SHAPES.length, fresh: 0, faster: count, done },
    caption,
  });
  const time = (shown: number, caption: string, done = false): Frame<SizeState> => ({
    state: { kind: "time", n: 100_000, shown, done },
    caption,
  });
  return [
    {
      label: ko ? "1초 안에" : "Within a second",
      frames: [
        reach(
          1,
          ko
            ? "1초에 10억 걸음을 걷는 컴퓨터입니다. 일이 n 걸음이면 n 은 10억까지 됩니다."
            : "This computer takes a billion steps a second. If the work is n steps, n can go up to a billion.",
        ),
        reach(
          2,
          ko
            ? "일이 n log n 이면 n 은 4천만 가까이 됩니다. 아직 넉넉합니다."
            : "If the work is n log n, n can be nearly 40 million. Still plenty.",
        ),
        reach(
          3,
          ko
            ? "일이 n² 이면 3만 남짓으로 뚝 떨어집니다. 31,622 의 제곱이 10억에 조금 못 미칩니다."
            : "If the work is n², n drops to a little over 30,000. The square of 31,622 is just under a billion.",
        ),
        reach(
          6,
          ko
            ? "n³ 이면 1,000, 2ⁿ 이면 29, n! 이면 12 가 고작입니다."
            : "With n³ it is 1,000, with 2ⁿ only 29, and with n! no more than 12.",
          3,
        ),
        reach(
          6,
          ko
            ? "그래서 n 이 얼마까지 올지 알면 어느 모양까지 써도 되는지 먼저 가늠할 수 있습니다."
            : "So once you know how large n can get, you can tell in advance which shapes will do.",
          0,
        ),
      ],
    },
    {
      label: ko ? "열 배 빠른 컴퓨터" : "Ten times faster",
      frames: [
        faster(
          0,
          ko
            ? "컴퓨터를 열 배 빠른 것으로 바꿉니다. 1초에 100억 걸음입니다. n 은 얼마나 커질까요?"
            : "We switch to a computer ten times as fast: ten billion steps a second. How much larger can n get?",
        ),
        faster(
          2,
          ko
            ? "n 은 꼭 열 배, n log n 은 아홉 배쯤 커집니다."
            : "For n it is exactly ten times larger, and for n log n about nine times.",
        ),
        faster(
          4,
          ko
            ? "n² 은 세 배 남짓, n³ 은 두 배 남짓입니다."
            : "For n² it is a little over three times larger, and for n³ a little over twice.",
        ),
        faster(
          6,
          ko
            ? "2ⁿ 은 29 에서 33, n! 은 12 에서 13 입니다. 열 배 빨라도 거의 그대로입니다."
            : "2ⁿ goes from 29 to 33 and n! from 12 to 13. Ten times faster, and almost nothing changes.",
        ),
        faster(
          6,
          ko
            ? "빠르게 느는 모양은 컴퓨터를 바꿔도 소용이 적습니다. 모양을 바꿔야 합니다."
            : "When the work grows this fast, a faster computer hardly helps. The method has to change.",
          true,
        ),
      ],
    },
    {
      label: ko ? "n 이 100,000 이면" : "With n at 100,000",
      frames: [
        time(
          0,
          ko
            ? "거꾸로 n 이 100,000 으로 정해졌습니다. 빨간 선이 1초입니다. 어느 모양이 선 안에 들까요?"
            : "Now the other way around: n is fixed at 100,000. The red line is one second. Which shapes fit?",
        ),
        time(
          2,
          ko
            ? "n 은 0.1 ms, n log n 은 1.7 ms 입니다. 둘 다 선에 한참 못 미칩니다."
            : "n takes 0.1 ms and n log n takes 1.7 ms. Both stay well short of the line.",
        ),
        time(
          4,
          ko
            ? "n² 은 10초입니다. n³ 은 11.6일이나 걸립니다."
            : "n² takes 10 seconds, and n³ takes 11.6 days.",
        ),
        time(
          6,
          ko
            ? "2ⁿ 과 n! 은 100만 년이 지나도 끝나지 않습니다."
            : "2ⁿ and n! would not be over after a million years.",
        ),
        time(
          6,
          ko
            ? "1초 안에 끝내야 한다면 n 과 n log n 만 남습니다."
            : "If it has to be over within a second, only n and n log n are left.",
          true,
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024) */
export const input = sceneInput({
  fields: [number({ label: { ko: "n", en: "n" }, start: "20", range: [2, 1_000_000] })],
  samples: [["2"], ["12"], ["1000"], ["1000000"]],
  frames: (locale, n): Frame<SizeState>[] => {
    const ko = locale === "ko";
    const of = (shown: number, done = false): TimeState => ({ kind: "time", n, shown, done });
    const inside = SHAPES.filter((shape) => stepsLog(shape, n) <= SPEED + 1e-12);
    const pair = (i: number) => {
      const [a, b] = SHAPES.slice(i, i + 2).map(
        (shape) => [shape, lasts(stepsLog(shape, n), ko)] as const,
      );
      if (a[1] === b[1])
        return ko
          ? `${a[0]} 과 ${b[0]} 은 둘 다 ${a[1]} 걸립니다.`
          : `${a[0]} and ${b[0]} both take ${a[1]}.`;
      return ko
        ? `${a[0]} 은 ${a[1]}, ${b[0]} 은 ${b[1]} 걸립니다.`
        : `${a[0]} takes ${a[1]}, and ${b[0]} takes ${b[1]}.`;
    };
    return [
      {
        state: of(0),
        caption: ko
          ? `n 이 ${num(n)} 일 때 여섯 모양에 걸리는 시간입니다. 빨간 선이 1초입니다.`
          : `How long the six shapes take with n at ${num(n)}. The red line is one second.`,
      },
      ...[0, 2, 4].map((i) => ({ state: of(i + 2), caption: pair(i) })),
      {
        state: of(6, true),
        caption:
          inside.length === SHAPES.length
            ? ko
              ? "여섯 모양이 모두 1초 안에 끝납니다. n 이 작으면 어떤 모양이든 괜찮습니다."
              : "All six are over within a second. With a small n, any shape will do."
            : ko
              ? `1초 안에 끝나는 것은 여섯 가운데 ${inside.length}개입니다: ${inside.join(", ")}.`
              : `Within a second, ${inside.length} of the six are over: ${inside.join(", ")}.`,
      },
    ];
  },
});

export function describe(s: SizeState): string {
  const end = s.done ? ", 끝" : "";
  if (s.kind === "time")
    return `n ${s.n}: ${SHAPES.slice(0, s.shown)
      .map((shape) => `${shape} ${lasts(stepsLog(shape, s.n), true)}`)
      .join(", ")}${s.shown ? "" : "아직"}${end}`;
  return `1초 안에 ${SHAPES.slice(0, s.shown)
    .map((shape, i) => `${shape} ${num(largest(shape, i < (s.faster ?? 0) ? FASTER : SPEED))}`)
    .join(", ")}${s.faster === null ? "" : `, 열 배 빠름 ${s.faster}줄`}${end}`;
}
