// "이 아카이브 읽는 법" 의 예제 장면: 수를 차례로 더하기. 재생기를 눌러 보기 위한 가장 작은 장면이다.
// 실제로 하나씩 더하면서 그 순간의 합을 Frame 으로 남긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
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

/** 숫자를 소리 내어 읽었을 때 받침이 있는가 (영, 일, 삼, 육, 칠, 팔) */
const hasFinal = (n: number) => "013678".includes(String(n).at(-1)!);
const eul = (n: number) => `${n}${hasFinal(n) ? "을" : "를"}`;
/** ㄹ 받침(일, 칠, 팔) 뒤에는 "로" */
const ro = (n: number) =>
  `${n}${hasFinal(n) && !"178".includes(String(n).at(-1)!) ? "으로" : "로"}`;

const TEXT = {
  ko: {
    start: "합을 0으로 두고 시작합니다. 회색은 아직 더하지 않은 수입니다.",
    add: (no: number, v: number, sum: number) =>
      v < 0
        ? `${no}번째 수 ${eul(v)} 더합니다. 합은 ${ro(sum)} 줄어듭니다.`
        : `${no}번째 수 ${eul(v)} 더합니다. 합은 ${sum}입니다.`,
    done: (n: number, sum: number) => `수 ${n}개를 모두 더했습니다. 답은 ${sum}입니다.`,
  },
  en: {
    start: "The sum starts at 0. Gray numbers have not been added yet.",
    add: (no: number, v: number, sum: number) =>
      v < 0
        ? `Add number ${no}, which is ${v}. The sum goes down to ${sum}.`
        : `Add number ${no}, which is ${v}. The sum is now ${sum}.`,
    done: (n: number, sum: number) => `All ${n} numbers are added. The answer is ${sum}.`,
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

export function describe(s: SumState): string {
  const list = s.values.map((v, i) => (i === s.at ? `[${v}]` : String(v))).join(", ");
  return `수 ${list} 가운데 ${s.added}개를 더함, 합 ${s.sum}`;
}
