// "이 아카이브 읽는 법" 의 예제 장면: 수를 차례로 더하기. 재생기를 눌러 보기 위한 가장 작은 장면이다.
// 실제로 하나씩 더하면서 그 순간의 합을 Frame 으로 남긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, ro } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export interface SumState {
  values: readonly number[];
  /** 지금 더하는 수의 자리, 0부터. 시작과 끝에는 null */
  at: number | null;
  /** 지금까지 더한 수의 개수 */
  added: number;
  sum: number;
}

export const FIVE: readonly number[] = [3, 1, 4, 1, 5];
export const WITH_NEGATIVE: readonly number[] = [10, -4, 6];

const TEXT = {
  ko: {
    start: "합을 0 으로 두고 시작합니다. 회색은 아직 더하지 않은 수입니다.",
    add: (no: number, v: number, sum: number) =>
      v < 0
        ? `${no}번째 수 ${josa(v, "을", "를")} 더합니다. 합은 ${ro(sum)} 줄어듭니다.`
        : `${no}번째 수 ${josa(v, "을", "를")} 더합니다. 합은 ${sum} 입니다.`,
    done: (n: number, sum: number) => `수 ${n}개를 모두 더했습니다. 답은 ${sum} 입니다.`,
  },
  en: {
    start: "The sum starts at 0. Gray numbers have not been added yet.",
    add: (no: number, v: number, sum: number) =>
      v < 0
        ? `Add number ${no}, which is ${v}. The sum goes down to ${sum}.`
        : `Add number ${no}, which is ${v}. The sum is now ${sum}.`,
    done: (n: number, sum: number) =>
      `${n === 2 ? "Both" : `All ${n}`} numbers are added. The answer is ${sum}.`,
  },
} satisfies Record<Locale, unknown>;

export function sumFrames(values: readonly number[], locale: Locale): Frame<SumState>[] {
  const t = TEXT[locale];
  let sum = 0;
  return [
    { state: { values, at: null, added: 0, sum }, caption: t.start },
    ...values.map((v, at) => {
      sum += v;
      return { state: { values, at, added: at + 1, sum }, caption: t.add(at + 1, v, sum) };
    }),
    {
      state: { values, at: null, added: values.length, sum },
      caption: t.done(values.length, sum),
    },
  ];
}

export function scenarios(locale: Locale): Scenario<SumState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "다섯 수" : "Five numbers", frames: sumFrames(FIVE, locale) },
    { label: ko ? "음수가 섞이면" : "With a negative", frames: sumFrames(WITH_NEGATIVE, locale) },
  ];
}

/** 직접 입력 (ADR-0024, CASE-842). 사용법 레슨에서 처음 만져 보는 칸이라 수 몇 개만 받는다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "더할 수", en: "Numbers" },
      start: "2 7 1",
      count: [2, 6],
      range: [0, 99],
    }),
  ],
  samples: [["0 0"], ["99 98 97 96 95 94"], ["5 5 5"]],
  frames: (locale, values) => sumFrames(values, locale),
});

export function describe(s: SumState): string {
  const list = s.values.map((v, i) => (i === s.at ? `[${v}]` : String(v))).join(", ");
  return `수 ${list} 가운데 ${s.added}개를 더함, 합 ${s.sum}`;
}
