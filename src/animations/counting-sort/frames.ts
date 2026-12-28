// 세어서 정렬하기 (DSA-005). 카드끼리 견주지 않고 값마다 몇 장인지 세어 자리를 구한다. 자리마다 나눠 하기와 값의 폭.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { nameOf, type Card } from "../insertion-sort/cards";

const named = (label: string): Card => ({ id: `c${label}`, key: parseInt(label, 10), label });
export const SMALL_RANGE: readonly Card[] = ["2A", "0A", "3", "0B", "2B", "1"].map(named);
export const TWO_DIGITS: readonly Card[] = [42, 17, 45, 12, 47, 15].map((key) => ({
  id: `n${key}`,
  key,
}));

/** 값마다 몇 장인가 */
export function countsOf(cards: readonly Card[], width: number, digit = (c: Card) => c.key) {
  const counts = Array<number>(width).fill(0);
  for (const c of cards) counts[digit(c)]++;
  return counts;
}
/** 값마다 첫 카드가 놓일 칸: 앞 값들의 장수를 더한 것 */
export function startsOf(counts: readonly number[]) {
  let sum = 0;
  return counts.map((n) => {
    const start = sum;
    sum += n;
    return start;
  });
}

/** 앞에서부터 한 장씩 놓는다. steps[k] 는 k + 1 장을 놓은 뒤다 */
export function countingSort(cards: readonly Card[], width: number, digit = (c: Card) => c.key) {
  const next = startsOf(countsOf(cards, width, digit));
  const out = Array<Card | null>(cards.length).fill(null);
  const steps = cards.map((c) => {
    out[next[digit(c)]++] = c;
    return { out: [...out], next: [...next] };
  });
  return { line: out as Card[], steps };
}

export const ones = (c: Card) => c.key % 10;
export const tens = (c: Card) => Math.floor(c.key / 10);

/** 값의 폭마다 세는 칸이 몇인가. digits 가 있으면 자리마다 열 칸씩 여러 번 한다 */
export interface RangeRow {
  most: number;
  digits: number | null;
}
export const RANGES: readonly RangeRow[] = [
  { most: 3, digits: null },
  { most: 99, digits: null },
  { most: 999_999, digits: null },
  { most: 999_999, digits: 6 },
];
export const cellsOf = (r: RangeRow) => (r.digits === null ? r.most + 1 : 10);

export type CountState =
  | {
      view: "count";
      /** 아직 놓지 않은 카드. 놓은 자리는 비어 있다 */
      line: readonly (Card | null)[];
      cells: readonly number[] | null;
      /** 칸에 적힌 것이 장수인가 다음 자리인가 */
      meaning: "count" | "next";
      out: readonly (Card | null)[];
      /** 방금 놓은 카드들 */
      placed: readonly string[];
    }
  | { view: "digits"; line: readonly Card[]; by: "ones" | "tens" | null; done: boolean }
  | { view: "ranges"; rows: number };

export function scenarios(locale: Locale): Scenario<CountState>[] {
  const ko = locale === "ko";
  const cards = SMALL_RANGE;
  const counts = countsOf(cards, 4);
  const { steps } = countingSort(cards, 4);
  const empty = cards.map(() => null);
  const f = (
    caption: string,
    s: Partial<Extract<CountState, { view: "count" }>> = {},
  ): Frame<CountState> => ({
    state: {
      view: "count",
      line: cards,
      cells: null,
      meaning: "count",
      out: empty,
      placed: [],
      ...s,
    },
    caption,
  });
  /** k 장까지 놓은 모습. fresh 장이 방금 놓은 것이다 */
  const placed = (k: number, fresh: number, caption: string) =>
    f(caption, {
      line: cards.map((c, i) => (i < k ? null : c)),
      cells: steps[k - 1].next,
      meaning: "next",
      out: steps[k - 1].out,
      placed: cards.slice(k - fresh, k).map((c) => c.id),
    });
  const byOnes = countingSort(TWO_DIGITS, 10, ones).line;
  const byTens = countingSort(byOnes, 10, tens).line;
  const digits = (
    line: readonly Card[],
    by: "ones" | "tens" | null,
    caption: string,
    done = false,
  ): Frame<CountState> => ({ state: { view: "digits", line, by, done }, caption });
  const ranges = (rows: number, caption: string): Frame<CountState> => ({
    state: { view: "ranges", rows },
    caption,
  });
  return [
    {
      label: ko ? "세어서 놓기" : "Count and place",
      frames: [
        f(
          ko
            ? "값이 0 부터 3 까지뿐인 여섯 장입니다. 값마다 세는 칸을 하나씩 둡니다."
            : "Six cards whose values are only 0 to 3. We set up one counter for each value.",
        ),
        f(
          ko
            ? "한 번 훑으며 셉니다. 0 이 두 장, 1 이 한 장, 2 가 두 장, 3 이 한 장입니다."
            : "We go through them once and count: two 0s, one 1, two 2s and one 3.",
          { cells: counts },
        ),
        f(
          ko
            ? "앞의 장수를 더해 놓을 자리로 바꿉니다. 0 이 두 장이니 1 은 2번 칸부터입니다."
            : "Adding up the counts before each value gives its place. With two 0s, the 1s start at cell 2.",
          { cells: startsOf(counts), meaning: "next" },
        ),
        placed(
          1,
          1,
          ko
            ? "앞에서부터 놓습니다. 2A 는 3번 칸으로 가고, 다음 2 의 자리는 4번이 됩니다."
            : "Now we place them from the front. 2A goes to cell 3, and the next 2 will go to cell 4.",
        ),
        placed(
          4,
          3,
          ko
            ? "0A 는 0번, 3 은 5번, 0B 는 1번 칸으로 갑니다."
            : "0A goes to cell 0, the 3 to cell 5 and 0B to cell 1.",
        ),
        placed(
          6,
          2,
          ko
            ? "2B 와 1 까지 놓으면 끝입니다. 카드끼리 견준 적은 없고, 2A 는 2B 앞에 있습니다."
            : "2B and the 1 finish it. No two cards were compared, and 2A is still in front of 2B.",
        ),
      ],
    },
    {
      label: ko ? "자리마다" : "Digit by digit",
      frames: [
        digits(
          TWO_DIGITS,
          null,
          ko
            ? "두 자리 수 여섯 장입니다. 한 자리씩 보면 세는 칸은 열 개면 됩니다."
            : "Six two-digit numbers. If we look at one digit at a time, ten counters are enough.",
        ),
        digits(
          byOnes,
          "ones",
          ko
            ? "일의 자리로 먼저 정렬합니다. 2, 5, 7 의 차례가 되었습니다."
            : "First we sort by the ones digit. Now the ones run 2, 5, 7.",
        ),
        digits(
          byTens,
          "tens",
          ko
            ? "그 줄을 십의 자리로 다시 정렬합니다. 1 로 시작하는 셋이 앞으로 왔습니다."
            : "We sort that line again by the tens digit. The three that start with 1 come to the front.",
        ),
        digits(
          byTens,
          "tens",
          ko
            ? "십의 자리가 같은 것끼리는 일의 자리 차례가 남아 있습니다. 정렬이 끝났습니다."
            : "Among equal tens, the order by ones is still there. The line is sorted.",
          true,
        ),
      ],
    },
    {
      label: ko ? "값의 폭" : "Range of values",
      frames: [
        ranges(
          1,
          ko
            ? "여섯 장의 값이 0 부터 3 까지면 세는 칸은 네 개입니다."
            : "If the values of our six cards go from 0 to 3, four counters are enough.",
        ),
        ranges(
          2,
          ko
            ? "값이 99 까지면 백 칸입니다. 여섯 장을 세려고 백 칸을 훑습니다."
            : "With values up to 99, it takes a hundred. We go through all of them for just six cards.",
        ),
        ranges(
          3,
          ko
            ? "값이 999,999 까지면 백만 칸입니다. 카드보다 빈칸을 보는 일이 훨씬 많습니다."
            : "Up to 999,999, it is a million. Almost all the work is looking at empty counters.",
        ),
        ranges(
          4,
          ko
            ? "같은 값을 한 자리씩 나눠 정렬하면 열 칸을 여섯 번 쓰면 됩니다."
            : "Sort the same values one digit at a time, and ten counters used six times will do.",
        ),
      ],
    },
  ];
}

export function describe(s: CountState): string {
  if (s.view === "ranges")
    return RANGES.slice(0, s.rows)
      .map((r) => `0 to ${r.most}: ${cellsOf(r)} counters${r.digits ? `, ${r.digits} times` : ""}`)
      .join("; ");
  if (s.view === "digits")
    return `${s.line.map(nameOf).join(", ")}${s.by ? `, sorted by ${s.by}` : ""}${s.done ? ", done" : ""}`;
  const row = (cards: readonly (Card | null)[]) =>
    cards.map((c) => (c ? nameOf(c) : "-")).join(" ");
  const cells = s.cells ? `${s.meaning} ${s.cells.join(" ")}` : "counters empty";
  return `${row(s.line)}; ${cells}; ${row(s.out)}`;
}
