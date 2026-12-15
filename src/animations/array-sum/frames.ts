// 재생기 동작을 보여 주는 가장 작은 예제: 배열의 합 구하기.
// 실제 알고리즘을 한 줄씩 실행하면서 그 순간의 변수 값을 Frame 으로 남긴다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface ArraySumState {
  values: readonly number[];
  /** 지금 더하고 있는 칸. 반복 전후에는 null */
  index: number | null;
  sum: number;
  done: boolean;
}

/** 코드 패널에 보여 줄 Java 코드. Frame.line 이 이 배열의 줄 번호(1부터)를 가리킨다 */
export const ARRAY_SUM_CODE: readonly string[] = [
  "int sum = 0;",
  "for (int i = 0; i < a.length; i++) {",
  "    sum += a[i];",
  "}",
  "return sum;",
];

export const ARRAY_SUM_PRESETS: readonly (readonly number[])[] = [
  [3, 1, 4, 1, 5],
  [2, 7, 1, 8],
  [10, -4, 6],
];

const CAPTIONS = {
  ko: {
    start: "합계 sum 을 0 으로 두고 시작한다",
    add: (i: number, v: number, sum: number) => `a[${i}] = ${v} 을 더해 sum 은 ${sum}`,
    done: (sum: number) => `반복이 끝나 합계 ${sum} 을 돌려준다`,
  },
  en: {
    start: "Start with sum = 0",
    add: (i: number, v: number, sum: number) => `Add a[${i}] = ${v}, so sum is ${sum}`,
    done: (sum: number) => `The loop ends and returns sum = ${sum}`,
  },
} satisfies Record<Locale, unknown>;

export function arraySumFrames(
  values: readonly number[],
  locale: Locale = "ko",
): Frame<ArraySumState>[] {
  const t = CAPTIONS[locale];
  const frames: Frame<ArraySumState>[] = [
    {
      state: { values, index: null, sum: 0, done: false },
      caption: t.start,
      line: 1,
    },
  ];
  let sum = 0;
  values.forEach((value, index) => {
    sum += value;
    frames.push({
      state: { values, index, sum, done: false },
      caption: t.add(index, value, sum),
      line: 3,
    });
  });
  frames.push({
    state: { values, index: null, sum, done: true },
    caption: t.done(sum),
    line: 5,
  });
  return frames;
}
