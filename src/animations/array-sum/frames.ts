// 재생기 동작을 보여 주는 가장 작은 예제: 배열의 합 구하기.
// 실제 알고리즘을 한 줄씩 실행하면서 그 순간의 변수 값을 Frame 으로 남긴다.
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

export const ARRAY_SUM_PRESETS: readonly { label: string; values: readonly number[] }[] = [
  { label: "입력 1", values: [3, 1, 4, 1, 5] },
  { label: "입력 2", values: [2, 7, 1, 8] },
  { label: "입력 3", values: [10, -4, 6] },
];

export function arraySumFrames(values: readonly number[]): Frame<ArraySumState>[] {
  const frames: Frame<ArraySumState>[] = [
    {
      state: { values, index: null, sum: 0, done: false },
      caption: "합계 sum 을 0 으로 두고 시작한다",
      line: 1,
    },
  ];
  let sum = 0;
  values.forEach((value, index) => {
    sum += value;
    frames.push({
      state: { values, index, sum, done: false },
      caption: `a[${index}] = ${value} 을 더해 sum 은 ${sum}`,
      line: 3,
    });
  });
  frames.push({
    state: { values, index: null, sum, done: true },
    caption: `반복이 끝나 합계 ${sum} 을 돌려준다`,
    line: 5,
  });
  return frames;
}
