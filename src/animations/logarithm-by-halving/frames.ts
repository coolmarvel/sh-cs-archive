// 로그: 몇 번 접으면 하나가 되나 (DSA-011). 64 를 반으로 접어 1 이 될 때까지, 거꾸로 1 을 두 배로 늘려 64 가 될 때까지 센다.
// 셋째 시나리오는 반으로 접을 때와 10분의 1로 줄일 때의 횟수를 견준다. 그 횟수는 소수점 아래까지 셈한 로그다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, times } from "@/lib/josa";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export interface FoldState {
  kind: "fold";
  /** 위에서 아래로 놓인 길이. 접을 때는 줄고 늘릴 때는 는다 */
  sizes: readonly number[];
  /** 끝까지 갔을 때의 줄 수. 줄의 자리를 처음부터 잡아 둔다 */
  rows: number;
  way: "halve" | "double";
  done: boolean;
}

export interface BaseState {
  kind: "base";
  n: number;
  /** 10분의 1로 줄인 횟수도 보이나 */
  tenth: boolean;
  /** 두 횟수의 비를 적나 */
  ratio: boolean;
  done: boolean;
}

export type LogState = FoldState | BaseState;

export const num = (n: number) => n.toLocaleString("en-US");

/** 1 이 될 때까지 반으로 접은 길이들. 홀수면 남는 하나를 버린다 */
export function halvings(n: number): number[] {
  const sizes = [n];
  while (sizes[sizes.length - 1] > 1) sizes.push(Math.floor(sizes[sizes.length - 1] / 2));
  return sizes;
}

const fold = (
  sizes: readonly number[],
  rows: number,
  way: FoldState["way"] = "halve",
  done = false,
): FoldState => ({ kind: "fold", sizes, rows, way, done });

/** 반으로 접어 하나가 될 때까지 */
export function foldFrames(n: number, locale: Locale): Frame<LogState>[] {
  const ko = locale === "ko";
  const all = halvings(n);
  const folds = all.length - 1;
  return [
    {
      state: fold(all.slice(0, 1), all.length),
      caption: ko
        ? `길이가 ${num(n)} 인 띠입니다. 몇 번을 반으로 접으면 1 이 될까요?`
        : `A strip ${num(n)} long. How many times must we fold it in half to get down to 1?`,
    },
    ...all.slice(1).map((size, i): Frame<LogState> => {
      const before = all[i];
      const odd = before % 2 === 1;
      const nth = i === 0 ? "첫 번째" : `${i + 1}번째`;
      return {
        state: fold(all.slice(0, i + 2), all.length),
        caption: ko
          ? odd
            ? `${nth}: ${josa(before, "은", "는")} 홀수라 하나를 버리고 반으로 접습니다. ${josa(size, "이", "가")} 됩니다.`
            : `${nth}로 접으니 ${num(before)} 의 반인 ${josa(size, "이", "가")} 됩니다.`
          : odd
            ? `Fold ${i + 1}: ${before} is odd, so one is dropped, and half of the rest is ${size}.`
            : `Fold ${i + 1}: half of ${num(before)} is ${size}.`,
      };
    }),
    {
      state: fold(all, all.length, "halve", true),
      caption: ko
        ? `${times(folds)} 접어 1 이 됐습니다. 이 횟수가 ${num(n)} 의 로그${Number.isInteger(Math.log2(n)) ? "입니다" : "에서 소수점 아래를 버린 수입니다"}.`
        : `It took ${folds} ${folds === 1 ? "fold" : "folds"} to get down to 1. That count is the logarithm of ${num(n)}${Number.isInteger(Math.log2(n)) ? "" : ", rounded down"}.`,
    },
  ];
}

/** 견주는 두 크기 */
export const SMALL = 1_000;
export const LARGE = 1_000_000;
/** 반으로 접을 때의 횟수가 10분의 1로 줄일 때의 몇 배인가 */
export const RATIO = Math.log2(10);

export function scenarios(locale: Locale): Scenario<LogState>[] {
  const ko = locale === "ko";
  const at = (state: LogState, caption: string): Frame<LogState> => ({ state, caption });
  const base = (n: number, more: Partial<Omit<BaseState, "kind" | "n">> = {}): BaseState => ({
    kind: "base",
    n,
    tenth: true,
    ratio: false,
    done: false,
    ...more,
  });
  const twos = [1, 2, 4, 8, 16, 32, 64];
  return [
    { label: ko ? "64 를 반으로" : "Halving 64", frames: foldFrames(64, locale) },
    {
      label: ko ? "1 을 두 배로" : "Doubling 1",
      frames: [
        at(
          fold(twos.slice(0, 1), twos.length, "double"),
          ko
            ? "거꾸로 길이가 1 인 띠에서 시작합니다. 몇 번을 두 배로 늘리면 64 가 될까요?"
            : "Now the other way around: a strip of length 1. How many doublings does it take to reach 64?",
        ),
        at(
          fold(twos.slice(0, 2), twos.length, "double"),
          ko ? "한 번 늘리면 2 입니다." : "One doubling makes 2.",
        ),
        at(
          fold(twos.slice(0, 4), twos.length, "double"),
          ko
            ? "세 번이면 8 입니다. 2 를 세 번 곱한 수입니다."
            : "Three doublings make 8, which is three 2s multiplied together.",
        ),
        at(
          fold(twos, twos.length, "double"),
          ko
            ? "여섯 번 만에 64 가 됩니다. 접을 때의 길이를 거꾸로 밟아 올라왔습니다."
            : "The sixth doubling reaches 64. We have climbed back up through the same lengths.",
        ),
        at(
          fold(twos, twos.length, "double", true),
          ko
            ? "2 를 몇 번 곱해야 64 가 되나를 묻는 것도 로그입니다. 답은 똑같이 6 입니다."
            : "How many 2s must be multiplied to make 64? That question is the logarithm too, and the answer is again 6.",
        ),
      ],
    },
    {
      label: ko ? "10분의 1로 줄이면" : "Tenths instead",
      frames: [
        at(
          base(SMALL, { tenth: false }),
          ko
            ? "1,000 은 아홉 번 접으면 2 에 가깝고 열 번이면 1 보다 작습니다. 그 사이의 값이 9.97 입니다."
            : "Nine folds bring 1,000 close to 2, and ten take it below 1. The exact value in between is 9.97.",
        ),
        at(
          base(SMALL),
          ko
            ? "반이 아니라 10분의 1로 줄이면 1,000, 100, 10, 1 로 세 번입니다."
            : "Cutting to a tenth instead of a half goes 1,000, 100, 10, 1. That is three times.",
        ),
        at(
          base(LARGE),
          ko
            ? "길이가 1,000배가 되어도 횟수는 둘 다 두 배가 될 뿐입니다."
            : "Make the strip 1,000 times as long, and both counts merely double.",
        ),
        at(
          base(LARGE, { ratio: true }),
          ko
            ? "앞은 9.97 을 3 으로, 여기는 19.93 을 6 으로 나눕니다. 둘 다 3.32 입니다."
            : "Divide 9.97 by 3 before, and 19.93 by 6 here. Both give 3.32.",
        ),
        at(
          base(LARGE, { ratio: true, done: true }),
          ko
            ? "얼마로 나누며 줄이든 횟수는 늘 같은 배수만큼만 다릅니다. 느는 모양은 같습니다."
            : "Whatever we divide by, the counts differ only by a fixed factor. They grow in the same way.",
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024). 몇 번을 접는지 끝까지 세어 준다 */
export const input = sceneInput({
  fields: [number({ label: { ko: "길이", en: "Length" }, start: "100", range: [2, 1000] })],
  samples: [["2"], ["1000"], ["7"], ["512"], ["511"]],
  frames: (locale, n) => foldFrames(n, locale),
});

export function describe(s: LogState): string {
  if (s.kind === "base")
    return `n ${s.n}: 반으로 ${Math.log2(s.n).toFixed(2)}번${s.tenth ? `, 10분의 1로 ${Math.log10(s.n).toFixed(2)}번` : ""}${s.ratio ? `, ${RATIO.toFixed(2)}배` : ""}${s.done ? ", 끝" : ""}`;
  return `${s.way === "halve" ? "접기" : "늘리기"} ${s.sizes.join(" ")} (${s.sizes.length - 1}번)${s.done ? ", 끝" : ""}`;
}
