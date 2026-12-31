// 최선, 최악, 평균 (DSA-011). 앞에서부터 찾기가 몇 장을 보는지는 찾는 값이 어디 있느냐에 달렸다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, plural, times } from "@/lib/josa";
import { number, numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export const CARDS: readonly number[] = [31, 8, 54, 27, 66, 12, 49, 73];
export const TARGETS: readonly number[] = [31, 73, 40];

/** 앞에서부터 찾을 때 보는 카드 수. 없으면 모두 본다 */
export function looked(cards: readonly number[], target: number): number {
  const at = cards.indexOf(target);
  return at < 0 ? cards.length : at + 1;
}

/** 막대 한 줄: 무엇을 찾아 몇 장을 봤나 */
export interface Look {
  name: string;
  count: number;
}
export interface SearchState {
  kind: "search";
  cards: readonly number[];
  target: number;
  /** 본 카드의 수 */
  seen: number;
  /** 찾은 자리. 아직이면 null */
  found: number | null;
  rows: readonly Look[];
  /** 방금 는 줄 */
  now: number;
  done: boolean;
}
export interface AverageState {
  kind: "average";
  looks: readonly Look[];
  shown: number;
  /** 평균선을 그었나 */
  line: boolean;
  /** 넘치는 몫을 모자란 줄로 옮겼나 */
  level: boolean;
  done: boolean;
}
export type CaseState = SearchState | AverageState;

export const mean = (looks: readonly Look[]) =>
  looks.reduce((sum, look) => sum + look.count, 0) / looks.length;

const lookFor = (target: number): Look => ({
  name: String(target),
  count: looked(CARDS, target),
});
/** 여덟 장을 한 번씩 찾기 */
export const EVEN: readonly Look[] = CARDS.map(lookFor);
/** 여덟 번 가운데 다섯 번이 맨 앞의 카드 */
export const OFTEN: readonly Look[] = [31, 31, 31, 31, 31, 8, 54, 73].map(lookFor);

export function scenarios(locale: Locale): Scenario<CaseState>[] {
  const ko = locale === "ko";
  const search = (count: number, caption: string, done = false): Frame<CaseState> => {
    const target = TARGETS[count - 1];
    const at = CARDS.indexOf(target);
    return {
      state: {
        kind: "search",
        cards: CARDS,
        target,
        seen: looked(CARDS, target),
        found: at < 0 ? null : at,
        rows: TARGETS.slice(0, count).map(lookFor),
        now: count - 1,
        done,
      },
      caption,
    };
  };
  const average = (
    looks: readonly Look[],
    more: Partial<AverageState>,
    caption: string,
  ): Frame<CaseState> => ({
    state: {
      kind: "average",
      looks,
      shown: looks.length,
      line: false,
      level: false,
      done: false,
      ...more,
    },
    caption,
  });
  return [
    {
      label: ko ? "맨 앞과 맨 끝" : "First and last",
      frames: [
        search(
          1,
          ko
            ? "카드 여덟 장을 앞에서부터 보며 31 을 찾습니다. 첫 장이 31 이라 한 장으로 끝납니다."
            : "We look for 31 in eight cards, from the front. The first card is 31, so one look is enough.",
        ),
        search(
          2,
          ko
            ? "73 은 맨 끝에 있습니다. 여덟 장을 모두 봐야 나옵니다."
            : "73 is at the very end. It takes all eight looks to get to it.",
        ),
        search(
          3,
          ko
            ? "40 은 없는 값입니다. 없다고 말하려면 이번에도 여덟 장을 모두 봐야 합니다."
            : "40 is not there at all. To say so, we have to look at all eight cards again.",
        ),
        search(
          3,
          ko
            ? "같은 방법인데 한 장에서 여덟 장까지입니다. 가장 적을 때가 최선, 가장 많을 때가 최악입니다."
            : "One way of searching, yet anywhere from one look to eight: the best case and the worst case.",
          true,
        ),
      ],
    },
    {
      label: ko ? "평균" : "The average",
      frames: [
        average(
          EVEN,
          { shown: 3 },
          ko
            ? "이번에는 여덟 장을 한 번씩 찾아 봅니다. 31 은 한 장, 8 은 두 장, 54 는 세 장입니다."
            : "Now we look for each of the eight cards once. 31 takes one look, 8 takes two and 54 takes three.",
        ),
        average(
          EVEN,
          {},
          ko
            ? "뒤에 있을수록 한 장씩 더 봅니다. 여덟 번에 모두 36장을 봤습니다."
            : "Each card further back takes one more look. The eight searches took 36 looks in all.",
        ),
        average(
          EVEN,
          { line: true },
          ko
            ? "36 을 8 로 나누면 4.5 입니다. 넷은 이 선을 넘고 넷은 모자랍니다."
            : "36 divided by 8 is 4.5. Four of the searches go past this line and four stay short of it.",
        ),
        average(
          EVEN,
          { line: true, level: true },
          ko
            ? "넘치는 몫을 모자란 줄로 옮기면 여덟 줄이 모두 4.5 로 같아집니다."
            : "Move what is past the line to the rows that fall short, and all eight come out at 4.5.",
        ),
        average(
          EVEN,
          { line: true, level: true, done: true },
          ko
            ? "평균은 절반쯤인 (n + 1) ÷ 2 입니다. 절반이어도 n 과 함께 늘어 O(n) 입니다."
            : "The average is (n + 1) ÷ 2, about half. Half still grows along with n, so it is O(n).",
        ),
      ],
    },
    {
      label: ko ? "자주 찾는 것이 앞에" : "Favorites in front",
      frames: [
        average(
          OFTEN,
          { shown: 5 },
          ko
            ? "여덟 번 가운데 다섯 번이 맨 앞의 31 을 찾습니다. 저마다 한 장입니다."
            : "Five of the next eight searches are for 31, right at the front. One look each.",
        ),
        average(
          OFTEN,
          {},
          ko
            ? "나머지 셋은 8, 54, 73 을 찾아 두 장, 세 장, 여덟 장을 봅니다."
            : "The other three are for 8, 54 and 73. They take two, three and eight looks.",
        ),
        average(
          OFTEN,
          { line: true },
          ko
            ? "모두 18장이라 평균은 2.25 입니다. 고르게 찾을 때의 4.5 에서 절반으로 줄었습니다."
            : "That is 18 looks, or 2.25 on average. It was 4.5 when every card was wanted equally often.",
        ),
        average(
          OFTEN,
          { line: true, done: true },
          ko
            ? "평균은 무엇을 얼마나 자주 찾느냐에 달렸습니다. 최악은 여전히 여덟 장입니다."
            : "The average depends on what we look for and how often. The worst case is still eight.",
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
      start: "14 6 35 9 21",
      count: [2, 8],
      range: [0, 99],
    }),
    number({ label: { ko: "찾는 값", en: "Look for" }, start: "9", range: [0, 99] }),
  ],
  samples: [
    ["5 6", "5"],
    ["1 2 3 4 5 6 7 8", "8"],
    ["10 20 30", "40"],
    ["7 7 7 7", "7"],
  ],
  frames: (locale, cards, target): Frame<CaseState>[] => {
    const ko = locale === "ko";
    const n = cards.length;
    const count = looked(cards, target);
    const at = cards.indexOf(target);
    // 있는 카드를 한 번씩 찾을 때의 평균. 같은 수가 여럿이면 앞의 것에서 끝나 (n + 1) / 2 보다 작다
    const even = cards.reduce((sum, card) => sum + looked(cards, card), 0) / n;
    const average = Math.round(even * 100) / 100;
    const rows = (seen: number): Look[] => [
      { name: ko ? "최선" : "best", count: 1 },
      { name: ko ? "이번" : "this one", count: seen },
      { name: ko ? "최악" : "worst", count: n },
    ];
    const of = (seen: number, done = false): SearchState => ({
      kind: "search",
      cards,
      target,
      seen,
      found: seen === count && at >= 0 ? at : null,
      rows: rows(seen),
      now: 1,
      done,
    });
    const told = (i: number) => {
      const value = cards[i];
      if (value === target)
        return ko
          ? `${i + 1}번째 카드가 ${target} 입니다. 찾았습니다.`
          : `Card ${i + 1} is ${target}. We have found it.`;
      const last = i === n - 1;
      return ko
        ? `${i + 1}번째 카드는 ${value} 입니다. ${last ? "더 볼 카드가 없으니 없는 값입니다." : "아니니 다음 장으로 갑니다."}`
        : `Card ${i + 1} is ${value}. ${last ? "There are no more cards, so it is not here." : "Not the one, so we go on."}`;
    };
    return [
      {
        state: of(0),
        caption: ko
          ? `카드 ${n}장에서 ${josa(target, "을", "를")} 앞에서부터 찾습니다.`
          : `We look for ${target} in ${n} cards, from the front.`,
      },
      ...cards.slice(0, count).map((_, i) => ({ state: of(i + 1), caption: told(i) })),
      {
        state: of(count, true),
        caption: ko
          ? `${times(count)} 봤습니다. 최선은 한 번, 최악은 ${times(n)}, 카드마다 한 번씩 찾으면 평균 ${average}번입니다.`
          : `${plural(count, "look")}. The best case is 1, the worst is ${n}, and looking for each card once averages ${average}.`,
      },
    ];
  },
});

export function describe(s: CaseState): string {
  const end = s.done ? ", 끝" : "";
  if (s.kind === "search")
    return `${s.cards.length}장에서 ${s.target} 찾기, ${s.seen}장 봄, ${s.found === null ? "아직 없음" : `${s.found + 1}번째`}, 줄 ${s.rows.map((r) => r.count).join(" ")}${end}`;
  return `찾기 ${s.shown}번: ${s.looks
    .slice(0, s.shown)
    .map((l) => l.count)
    .join(" ")}${s.line ? `, 평균 ${mean(s.looks)}` : ""}${s.level ? ", 고르게" : ""}${end}`;
}
