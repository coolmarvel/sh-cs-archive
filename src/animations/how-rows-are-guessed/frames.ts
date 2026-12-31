// 몇 줄이 나올지 어떻게 어림할까 (DB-011): 뽑아 센 줄에서 흔한 값의 목록과 같은 수로 나눈 칸을 만들고, 조건마다 그것으로 줄 수를 셈한다.
// 몫과 경계는 PostgreSQL 19.0 의 통계에 적힌 것이다. 어림은 여기서 셈하고 계획에 적힌 수와 맞춰 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
export const SAMPLE = 30_000;
/** 흔한 값과 몫. 셋 말고도 셋이 더 적혀 있다 */
export const COMMON = [
  { value: "home", share: 0.30346668, real: 299_472 },
  { value: "search", share: 0.0992 },
  { value: "cart", share: 0.049966667, real: 49_537 },
] as const;
export const LISTED = { count: 6, share: 0.4554333 } as const;
export const KINDS = 1_000;
export const homeGuess = Math.round(COMMON[0].share * ROWS);
/** 목록에 없는 값 하나의 몫 */
export const otherShare = (1 - LISTED.share) / (KINDS - LISTED.count);
export const otherGuess = Math.round(otherShare * ROWS);
export const OTHER_REAL = 575;

/** 통화 시간(초)의 경계. 이웃한 두 경계 사이에 줄이 같은 수만큼 들어 있다 */
export const BOUNDS = [0, 20.7, 45, 71.4, 101.5, 137.5, 181.6, 239, 319.1, 453.8, 1874.9];
export const BINS = BOUNDS.length - 1;
/** 값보다 작은 쪽에 드는 칸의 수. 걸친 칸은 폭의 몫만큼만 센다 */
export function binsBelow(value: number): number {
  const i = BOUNDS.findIndex((_, k) => value < BOUNDS[k + 1]);
  return i + (value - BOUNDS[i]) / (BOUNDS[i + 1] - BOUNDS[i]);
}
export const SHORT = { secs: 120, guess: 451_340, real: 451_177 } as const;
export const LONG = { secs: 1_000, guess: 61_566, real: 6_714 } as const;

export interface CommonState {
  kind: "common";
  at: "sample" | "list" | "ask" | "guess" | "real";
}
export interface OtherState {
  kind: "other";
  at: "listed" | "shared" | "one" | "none";
}
export interface BinState {
  kind: "bins";
  at: "split" | "whole" | "part" | "guess" | "tail";
}
export type GuessState = CommonState | OtherState | BinState;

export function describe(s: GuessState): string {
  if (s.kind === "common")
    return {
      sample: `${SAMPLE} of ${ROWS} rows`,
      list: COMMON.map((c) => `${c.value} ${c.share.toFixed(4)}`).join(", "),
      ask: `home ${COMMON[0].share.toFixed(4)}`,
      guess: `home about ${homeGuess}`,
      real: `home about ${homeGuess}, really ${COMMON[0].real}`,
    }[s.at];
  if (s.kind === "other")
    return {
      listed: `${LISTED.count} values hold ${LISTED.share}`,
      shared: `the rest among ${KINDS - LISTED.count} values`,
      one: `item-500 about ${otherGuess}, really ${OTHER_REAL}`,
      none: `no-such-page about ${otherGuess}, really 0`,
    }[s.at];
  return {
    split: `${BINS} boxes: ${BOUNDS.join(" ")}`,
    whole: `below ${SHORT.secs}: ${Math.floor(binsBelow(SHORT.secs))} whole boxes`,
    part: `below ${SHORT.secs}: ${binsBelow(SHORT.secs).toFixed(2)} boxes`,
    guess: `below ${SHORT.secs}: about ${SHORT.guess}, really ${SHORT.real}`,
    tail: `above ${LONG.secs}: about ${LONG.guess}, really ${LONG.real}`,
  }[s.at];
}

export function scenarios(locale: Locale): Scenario<GuessState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const common = (at: CommonState["at"], caption: string): Frame<GuessState> => ({
    state: { kind: "common", at },
    caption,
  });
  const commons = [
    common(
      "sample",
      say(
        "통계는 표를 다 세지 않고 만듭니다. 100만 줄에서 30,000줄만 뽑습니다.",
        "Statistics are made without counting the whole table. Only 30,000 of 1,000,000 rows are drawn.",
      ),
    ),
    common(
      "list",
      say(
        "뽑은 줄에 유난히 자주 나온 값은, 차지한 몫과 함께 목록에 적어 둡니다.",
        "Values that turn up unusually often go on a list, each with its share.",
      ),
    ),
    common(
      "ask",
      say(
        "page 가 home 인 줄을 묻습니다. 목록에 몫이 0.3035 로 적혀 있습니다.",
        "We ask for rows where page is home. The list says its share is 0.3035.",
      ),
    ),
    common(
      "guess",
      say(
        "이 몫을 100만 줄에 곱해 303,467줄로 어림합니다.",
        "Multiplied by 1,000,000 rows, that share gives a guess of 303,467.",
      ),
    ),
    common(
      "real",
      say(
        "세어 보니 299,472줄이었습니다. 1.3% 어긋났으니 방법을 고르기에는 넉넉합니다.",
        "Counting finds 299,472. The guess is off by 1.3%, good enough to pick a method.",
      ),
    ),
  ];

  const other = (at: OtherState["at"], caption: string): Frame<GuessState> => ({
    state: { kind: "other", at },
    caption,
  });
  const others = [
    other(
      "listed",
      say(
        "item-500 은 목록에 없습니다. 목록의 여섯 값이 전체의 45.54% 를 차지합니다.",
        "item-500 is not on the list. The six listed values hold 45.54% of all rows.",
      ),
    ),
    other(
      "shared",
      say(
        "남은 54.46% 는 나머지 994가지가 똑같이 나눠 가졌다고 봅니다.",
        "The other 54.46% is taken to be shared equally by the remaining 994 values.",
      ),
    ),
    other(
      "one",
      say(
        "한 가지의 몫은 548줄입니다. item-500 은 실제로 575줄이었습니다.",
        "One share comes to 548 rows. There were really 575 rows with item-500.",
      ),
    ),
    other(
      "none",
      say(
        "표에 없는 값을 물어도 548줄입니다. 통계만으로는 없다는 것을 알 수 없습니다.",
        "Ask for a value the table does not have, and it is 548 again. Statistics cannot tell it is missing.",
      ),
    ),
  ];

  const bins = (at: BinState["at"], caption: string): Frame<GuessState> => ({
    state: { kind: "bins", at },
    caption,
  });
  const boxes = [
    bins(
      "split",
      say(
        "통화 시간은 값이 저마다 다릅니다. 같은 수의 줄이 들도록 열 칸으로 나눠 둡니다.",
        "Call lengths are all different. They are split into ten boxes with equally many rows.",
      ),
    ),
    bins(
      "whole",
      say(
        "120초보다 짧은 통화를 묻습니다. 앞의 네 칸은 통째로 들어갑니다.",
        "We ask for calls shorter than 120 seconds. The first four boxes fit whole.",
      ),
    ),
    bins(
      "part",
      say(
        "다섯째 칸은 102초부터 138초까지입니다. 120초는 가운데쯤이라 반만 칩니다.",
        "The fifth box runs from 102 to 138 seconds. 120 is about halfway, so half of it counts.",
      ),
    ),
    bins(
      "guess",
      say(
        "모두 4.51칸이니 451,340줄로 어림합니다. 실제는 451,177줄입니다.",
        "That makes 4.51 boxes, a guess of 451,340 rows. The real count is 451,177.",
      ),
    ),
    bins(
      "tail",
      say(
        "끝 칸은 454초부터 1,875초까지로 넓습니다. 1,000초를 넘는 통화는 아홉 배로 어림했습니다.",
        "The last box is wide, 454 to 1,875 seconds. Calls over 1,000 are guessed nine times too high.",
      ),
    ),
  ];

  return [
    { label: say("흔한 값의 목록", "A list of common values"), frames: commons },
    { label: say("목록에 없는 값", "A value not on the list"), frames: others },
    { label: say("범위를 물으면", "Asking for a range"), frames: boxes },
  ];
}
