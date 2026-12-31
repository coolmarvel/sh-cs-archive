// 시계 대신 일을 센다 (DSA-011). 가장 큰 카드를 찾으며 견준 횟수를 센다. 두 컴퓨터는 견줌 한 번에 드는 시간만 다르다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, plural, times } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

/** 견줌 한 번에 드는 시간(ns). 보기로 정한 값이다 */
export const FAST = 1;
export const SLOW = 3;

export interface CountState {
  values: readonly number[];
  /** 방금 견준 카드의 자리. 시작과 끝에는 null */
  at: number | null;
  /** 지금까지 본 것 가운데 가장 큰 카드의 자리 */
  best: number;
  /** 견준 횟수 */
  count: number;
  done: boolean;
}

export const EIGHT: readonly number[] = [23, 41, 12, 58, 35, 67, 29, 50];
export const SIXTEEN: readonly number[] = [...EIGHT, 14, 38, 71, 9, 62, 46, 80, 27];
export const LARGEST_FIRST: readonly number[] = [67, 23, 41, 12, 58, 35, 29, 50];

/** 0번부터 i번까지의 카드 가운데 가장 큰 것의 자리. 같으면 먼저 본 것 */
export const bestUpTo = (values: readonly number[], i: number) =>
  values.slice(0, i + 1).reduce((best, value, k) => (value > values[best] ? k : best), 0);

/** 첫 카드를 들고 count 번 견준 모습 */
const after = (values: readonly number[], count: number, done = false): CountState => ({
  values,
  at: done || count === 0 ? null : count,
  best: bestUpTo(values, count),
  count,
  done,
});

/** 견줌 한 번의 설명 */
function told(values: readonly number[], i: number, ko: boolean) {
  const value = values[i];
  const best = values[bestUpTo(values, i - 1)];
  if (value > best)
    return ko
      ? `${josa(value, "은", "는")} ${best} 보다 큽니다. 이제 ${josa(value, "이", "가")} 가장 큰 카드입니다.`
      : `${value} is greater than ${best}, so it is now the largest so far.`;
  if (value === best)
    return ko
      ? `또 ${value} 입니다. 더 크지는 않으니 가장 큰 카드는 그대로입니다.`
      : `Another ${value}. It is not greater, so the largest so far stays.`;
  return ko
    ? `${josa(value, "은", "는")} ${best} 보다 작습니다. 가장 큰 카드는 그대로입니다.`
    : `${value} is less than ${best}. The largest so far stays.`;
}

const start = (values: readonly number[], ko: boolean): Frame<CountState> => ({
  state: after(values, 0),
  caption: ko
    ? `첫 카드 ${josa(values[0], "을", "를")} 가장 큰 카드로 두고 시작합니다. 아직 견준 적이 없습니다.`
    : `The first card, ${values[0]}, is the largest so far. Nothing has been compared yet.`,
});

/** 한 장씩 견주어 끝까지 간다 */
export function countFrames(values: readonly number[], locale: Locale): Frame<CountState>[] {
  const ko = locale === "ko";
  const n = values.length;
  const count = n - 1;
  return [
    start(values, ko),
    ...values.slice(1).map((_, i) => ({
      state: after(values, i + 1),
      caption: told(values, i + 1, ko),
    })),
    {
      state: after(values, count, true),
      caption: ko
        ? `${n}장에 ${times(count)} 견줬습니다. 걸린 시간은 달라도 견준 횟수는 두 컴퓨터에서 같습니다.`
        : `${n} cards took ${plural(count, "comparison")}. The times differ, but the count is the same on both computers.`,
    },
  ];
}

export function scenarios(locale: Locale): Scenario<CountState>[] {
  const ko = locale === "ko";
  const at = (
    values: readonly number[],
    count: number,
    caption: string,
    done = false,
  ): Frame<CountState> => ({ state: after(values, count, done), caption });
  return [
    { label: ko ? "카드 여덟 장" : "Eight cards", frames: countFrames(EIGHT, locale) },
    {
      label: ko ? "두 배로 늘리면" : "Twice as many",
      frames: [
        at(
          SIXTEEN,
          0,
          ko
            ? "이번에는 열여섯 장입니다. 첫 카드를 들고 시작해 다섯 장씩 묶어 넘기겠습니다."
            : "Now there are sixteen cards. We hold the first one and move on five comparisons at a time.",
        ),
        at(
          SIXTEEN,
          5,
          ko
            ? "다섯 번 견줬습니다. 지금까지는 67 이 가장 큽니다."
            : "Five comparisons made. The largest so far is 67.",
        ),
        at(
          SIXTEEN,
          10,
          ko
            ? "열 번 견줬습니다. 71 이 나와 가장 큰 카드가 바뀌었습니다."
            : "Ten comparisons made. A 71 has turned up and is now the largest so far.",
        ),
        at(
          SIXTEEN,
          15,
          ko
            ? "마지막 카드까지 열다섯 번 견줬습니다. 가장 큰 카드는 80 입니다."
            : "Fifteen comparisons bring us to the last card. The largest is 80.",
        ),
        at(
          SIXTEEN,
          15,
          ko
            ? "카드가 두 배가 되자 견줌이 7번에서 15번으로, 두 시간도 모두 두 배쯤으로 늘었습니다."
            : "Twice the cards took 15 comparisons instead of 7, and both times are about twice as long.",
          true,
        ),
      ],
    },
    {
      label: ko ? "큰 카드가 먼저" : "Largest first",
      frames: [
        at(
          LARGEST_FIRST,
          0,
          ko
            ? "가장 큰 67 이 맨 앞에 있습니다. 이번에는 더 빨리 끝날까요?"
            : "The largest card, 67, comes first. Will it be over sooner this time?",
        ),
        at(
          LARGEST_FIRST,
          1,
          ko
            ? "23 은 67 보다 작습니다. 하지만 뒤에 더 큰 카드가 있는지는 아직 모릅니다."
            : "23 is less than 67. But a greater card may still be waiting further on.",
        ),
        at(
          LARGEST_FIRST,
          4,
          ko
            ? "네 번 견주는 동안 가장 큰 카드가 한 번도 바뀌지 않았습니다. 그래도 멈출 수 없습니다."
            : "Four comparisons, and the largest so far has never changed. Still, we cannot stop.",
        ),
        at(
          LARGEST_FIRST,
          7,
          ko
            ? "마지막 카드까지 보고서야 67 이 가장 크다고 말할 수 있습니다."
            : "Only after the last card can we say that 67 is the largest.",
        ),
        at(
          LARGEST_FIRST,
          7,
          ko
            ? "이번에도 일곱 번입니다. 카드가 어떤 차례로 놓여도 이 방법은 늘 장수보다 한 번 적게 견줍니다."
            : "Seven again. Whatever the order of the cards, this way always takes one less than their number.",
          true,
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024) */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "카드", en: "Cards" },
      start: "8 3 9 2 7",
      count: [2, 16],
      range: [0, 99],
    }),
  ],
  samples: [["5 5"], ["1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16"], ["99 98 97 1 0"]],
  frames: (locale, values) => countFrames(values, locale),
});

export function describe(s: CountState): string {
  const now = s.at === null ? "" : `, 방금 ${s.values[s.at]}`;
  return `${s.values.length}장 가운데 ${s.count}번 견줌${now}, 가장 큰 카드 ${s.values[s.best]}${s.done ? ", 끝" : ""}`;
}
