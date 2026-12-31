// 공간을 써서 시간을 줄이기 (DSA-011). 카드에 같은 숫자가 둘 있는지를 세 방법으로 알아본다: 모든 짝, 표시해 두기, 정렬한 뒤 이웃끼리.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, plural, times } from "@/lib/josa";
import { numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

export const CARDS: readonly number[] = [7, 3, 9, 1, 8, 2, 5, 5];
/** 숫자는 0 에서 9 까지라 칸 열 개면 된다 */
export const SLOTS = 10;

export interface PairState {
  kind: "pairs";
  cards: readonly number[];
  /** 뒤의 모두와 견주고 있는 카드의 자리 */
  at: number;
  /** 지금까지의 견줌 */
  count: number;
  /** 같은 두 장의 자리 */
  same: readonly [number, number] | null;
  done: boolean;
}
export interface NoteState {
  kind: "notes";
  cards: readonly number[];
  /** 본 카드의 수 */
  seen: number;
  /** 이미 표시가 있던 숫자 */
  same: number | null;
  done: boolean;
}
export interface SortState {
  kind: "sorted";
  /** 카드마다 처음 자리. 정렬해도 같은 카드로 움직이게 */
  order: readonly number[];
  count: number;
  same: boolean;
  done: boolean;
}
export type SpaceState = PairState | NoteState | SortState;

export const pairs = (n: number) => (n * (n - 1)) / 2;
/** 앞의 k 장을 저마다 뒤의 모두와 견준 횟수 */
export const pairsBy = (n: number, k: number) =>
  Array.from({ length: k }, (_, i) => n - 1 - i).reduce((a, b) => a + b, 0);
/** 작은 것부터 놓았을 때의 자리 차례. 같으면 앞의 것이 앞에 */
export const sortedOrder = (cards: readonly number[]) =>
  cards.map((_, i) => i).sort((a, b) => cards[a] - cards[b] || a - b);
/** 앞의 seen 장까지 본 뒤 표시가 있는 숫자들 */
export const marked = (cards: readonly number[], seen: number) => new Set(cards.slice(0, seen));
/** 앞에서 이미 나온 숫자가 처음 다시 나오는 자리. 없으면 -1 */
export const firstRepeat = (cards: readonly number[]) =>
  cards.findIndex((value, i) => cards.indexOf(value) < i);

export function scenarios(locale: Locale): Scenario<SpaceState>[] {
  const ko = locale === "ko";
  const n = CARDS.length;
  const pair = (at: number, caption: string, end: Partial<PairState> = {}): Frame<SpaceState> => ({
    state: {
      kind: "pairs",
      cards: CARDS,
      at,
      count: pairsBy(n, at + 1),
      same: null,
      done: false,
      ...end,
    },
    caption,
  });
  const note = (
    seen: number,
    caption: string,
    end: Partial<NoteState> = {},
  ): Frame<SpaceState> => ({
    state: { kind: "notes", cards: CARDS, seen, same: null, done: false, ...end },
    caption,
  });
  const sort = (more: Partial<SortState>, caption: string): Frame<SpaceState> => ({
    state: {
      kind: "sorted",
      order: sortedOrder(CARDS),
      count: 0,
      same: false,
      done: false,
      ...more,
    },
    caption,
  });
  return [
    {
      label: ko ? "모든 짝 보기" : "Every pair",
      frames: [
        pair(
          0,
          ko
            ? "같은 숫자가 둘 있을까요? 7 을 뒤의 일곱 장과 하나씩 견줍니다. 같은 것이 없습니다."
            : "Is any number here twice? We compare 7 with each of the seven cards after it. No match.",
        ),
        pair(
          1,
          ko
            ? "3 은 뒤의 여섯 장과 견줍니다. 벌써 13번입니다."
            : "3 is compared with the six cards after it. That is 13 comparisons already.",
        ),
        pair(
          5,
          ko
            ? "9, 1, 8, 2 도 저마다 뒤의 모두와 견줬습니다. 27번까지 같은 것이 없습니다."
            : "9, 1, 8 and 2 have each met all the cards after them. 27 comparisons and still no match.",
        ),
        pair(
          6,
          ko
            ? "마지막 짝에서 5 와 5 가 같습니다. 28번째 견줌입니다."
            : "In the very last pair, 5 equals 5. That was comparison number 28.",
          { same: [6, 7] },
        ),
        pair(
          6,
          ko
            ? "자리는 더 쓰지 않았지만 짝이 28개입니다. 카드가 두 배면 네 배 넘게 늡니다."
            : "No extra room was used, but there are 28 pairs. Twice the cards, over four times the pairs.",
          { same: [6, 7], done: true },
        ),
      ],
    },
    {
      label: ko ? "표시해 두기" : "Making a note",
      frames: [
        note(
          0,
          ko
            ? "카드 말고 칸 열 개를 더 마련했습니다. 0 부터 9 까지, 본 숫자의 칸에 표시할 자리입니다."
            : "Besides the cards we take ten more cells, one for each number from 0 to 9, to mark what we see.",
        ),
        note(
          1,
          ko
            ? "7 의 칸 하나만 봅니다. 비어 있으니 처음 보는 숫자입니다. 표시해 둡니다."
            : "We look at one cell, the one for 7. It is empty, so 7 is new. We mark it.",
        ),
        note(
          7,
          ko
            ? "3, 9, 1, 8, 2, 5 도 저마다 제 칸 하나만 봅니다. 모두 처음이라 표시했습니다."
            : "3, 9, 1, 8, 2 and 5 each take a look at their own cell only. All are new, so all are marked.",
        ),
        note(
          8,
          ko
            ? "마지막 5 의 칸에는 표시가 있습니다. 앞에서 본 숫자입니다. 여덟 번 만에 찾았습니다."
            : "The cell for the last 5 has a mark, so we have seen a 5 before. Eight looks were enough.",
          { same: 5 },
        ),
        note(
          8,
          ko
            ? "칸 열 개를 더 쓰고 28번을 8번으로 줄였습니다. 공간을 주고 시간을 얻은 것입니다."
            : "Ten extra cells brought 28 down to 8. We paid with space and got time back.",
          { same: 5, done: true },
        ),
      ],
    },
    {
      label: ko ? "정렬한 뒤 이웃끼리" : "Sort, then neighbors",
      frames: [
        sort(
          { order: CARDS.map((_, i) => i) },
          ko
            ? "세 번째 방법입니다. 작은 것부터 놓으면 같은 숫자는 반드시 나란히 섭니다."
            : "A third way. Once the cards are in order, equal numbers must stand side by side.",
        ),
        sort(
          {},
          ko
            ? "작은 것부터 놓았습니다. 이제 바로 옆의 카드하고만 견주면 됩니다."
            : "Now they are in order. Each card only has to be compared with the one next to it.",
        ),
        sort(
          { count: 3 },
          ko
            ? "1 과 2, 2 와 3, 3 과 5 는 다릅니다. 세 번 견줬습니다."
            : "1 and 2, 2 and 3, 3 and 5: all different. That is three comparisons.",
        ),
        sort(
          { count: 4, same: true },
          ko
            ? "네 번째에서 5 와 5 가 만났습니다. 이웃은 일곱 쌍뿐이라 끝까지 가도 일곱 번입니다."
            : "The fourth brings 5 and 5 together. With only seven pairs of neighbors, seven is the most.",
        ),
        sort(
          { count: 4, same: true, done: true },
          ko
            ? "칸을 더 두지 않고도 빨라졌습니다. 대신 정렬하는 일이 따로 들고, 처음 차례를 잃었습니다."
            : "Faster, and without the ten cells. But sorting is extra work, and the first order is lost.",
        ),
      ],
    },
  ];
}

/** 직접 입력 (ADR-0024): 표시해 두기를 내 카드로 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "카드", en: "Cards" },
      start: "4 0 6 4 1",
      count: [2, 8],
      range: [0, 9],
    }),
  ],
  samples: [["3 3"], ["1 2 3 4 5 6 7 8"], ["9 8 7 6 5 4 3 9"]],
  frames: (locale, cards): Frame<SpaceState>[] => {
    const ko = locale === "ko";
    const n = cards.length;
    const again = firstRepeat(cards);
    const looks = again < 0 ? n : again + 1;
    const of = (seen: number, done = false): NoteState => ({
      kind: "notes",
      cards,
      seen,
      same: again >= 0 && seen === looks ? cards[again] : null,
      done,
    });
    return [
      {
        state: of(0),
        caption: ko
          ? `카드 ${n}장에 같은 숫자가 있을까요? 본 숫자의 칸에 표시하며 갑니다.`
          : `Is any number twice in these ${n} cards? We mark the cell of each number we see.`,
      },
      ...cards.slice(0, looks).map((value, i) => ({
        state: of(i + 1),
        caption:
          i === again
            ? ko
              ? `${value} 의 칸에는 이미 표시가 있습니다. 앞에서 본 숫자입니다.`
              : `The cell for ${value} is marked already, so we have seen it before.`
            : ko
              ? `${value} 의 칸이 비어 있습니다. 처음 보는 숫자라 표시합니다.`
              : `The cell for ${value} is empty. It is new, so we mark it.`,
      })),
      {
        state: of(looks, true),
        caption: ko
          ? `${again < 0 ? "같은 숫자가 없습니다" : `${josa(cards[again], "이", "가")} 두 번째로 나왔습니다`}. 칸 보기 ${times(looks)}, 모든 짝이라면 많게는 ${times(pairs(n))}입니다.`
          : `${again < 0 ? "No number is there twice" : `${cards[again]} came up a second time`}. ${plural(looks, "look")}, while pairs could take up to ${pairs(n)}.`,
      },
    ];
  },
});

export function describe(s: SpaceState): string {
  const end = s.done ? ", 끝" : "";
  if (s.kind === "pairs")
    return `${s.cards[s.at]} 을 뒤와 견줌, 모두 ${s.count}번${s.same ? ", 같은 두 장" : ""}${end}`;
  if (s.kind === "notes")
    return `${s.seen}장 봄, 표시 ${[...marked(s.cards, s.seen)].join(" ")}${s.same === null ? "" : `, 다시 ${s.same}`}${end}`;
  return `차례 ${s.order.map((i) => CARDS[i]).join(" ")}, 이웃 ${s.count}쌍${s.same ? ", 같은 두 장" : ""}${end}`;
}
