// 배열: 번호로 계산하는 자리 (DSA-010). 같은 크기의 칸이 빈틈없이 이어져 있어 곱하기 한 번으로 주소를 얻는다.
// 둘째 시나리오는 범위를 넘은 번호, 셋째는 길이가 다른 것을 담을 때 칸에 주소를 적는 까닭이다. 주소는 예로 든 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 배열이 시작하는 주소와 한 칸의 바이트 */
export const BASE = 1000;
export const CELL = 4;
export const VALUES = [31, 7, 52, 18, 90, 44, 26, 63] as const;
/** 배열 바로 뒤에 놓인 남의 값과, 검사 없이 썼을 때 그 자리에 들어가는 값 */
export const NEIGHBOR = 5;
export const WRITTEN = 99;

export const addressOf = (index: number, base = BASE, cell = CELL) => base + index * cell;
export const inRange = (index: number, length: number) => index >= 0 && index < length;

export interface CellState {
  kind: "cells";
  /** 달라고 한 번호 */
  index: number | null;
  /** 주소를 계산했나 */
  computed: boolean;
  /** 칸을 읽었나 */
  read: boolean;
  /** 배열 뒤에 놓인 남의 값. 이 시나리오에서만 보인다 */
  neighbor: number | null;
  /** 번호를 먼저 보고 거절했나 */
  refused: boolean;
}

/** 길이가 다른 낱말과 그것이 놓인 주소. 차례는 배열의 칸 차례다 */
export const WORDS = [
  { word: "fig", at: 3040 },
  { word: "strawberry", at: 3000 },
  { word: "plum", at: 3064 },
  { word: "kiwi", at: 3024 },
] as const;
export const WORD_BASE = 2000;
export const WORD_CELL = 8;
/** 찾는 낱말의 번호 */
export const WANTED = 2;

export interface WordState {
  kind: "words";
  /** glued 이어 붙임, apart 칸에는 주소만, cell 칸을 읽음, follow 주소를 따라감 */
  step: "glued" | "apart" | "cell" | "follow";
}

export type ArrayState = CellState | WordState;

export function scenarios(locale: Locale): Scenario<ArrayState>[] {
  const ko = locale === "ko";
  const cells = (
    index: number | null,
    caption: string,
    more: Partial<Omit<CellState, "kind" | "index">> = {},
  ): Frame<ArrayState> => ({
    state: {
      kind: "cells",
      index,
      computed: false,
      read: false,
      neighbor: null,
      refused: false,
      ...more,
    },
    caption,
  });
  const words = (step: WordState["step"], caption: string): Frame<ArrayState> => ({
    state: { kind: "words", step },
    caption,
  });
  const sum = (i: number, base = BASE, cell = CELL) =>
    `${base} + ${i} × ${cell} = ${addressOf(i, base, cell)}`;
  const last = VALUES.length - 1;
  const over = VALUES.length;
  return [
    {
      label: ko ? "번호로 찾기" : "Finding by number",
      frames: [
        cells(
          null,
          ko
            ? `칸 여덟 개가 빈틈없이 이어져 있습니다. 이 배열은 ${BASE}번지에서 시작합니다.`
            : `Eight cells stand side by side without a gap. This array starts at address ${BASE}.`,
        ),
        cells(
          5,
          ko
            ? "5번 칸을 읽으려 합니다. 0번부터 세므로 그 앞에 칸이 다섯 개 있습니다."
            : "I want cell 5. Counting starts at 0, so there are five cells before it.",
        ),
        cells(
          5,
          ko
            ? `한 칸은 ${CELL}바이트입니다. ${sum(5)}, 5번 칸의 주소입니다.`
            : `One cell takes ${CELL} bytes. ${sum(5)} is the address of cell 5.`,
          { computed: true },
        ),
        cells(
          5,
          ko
            ? `${addressOf(5)}번지를 읽어 ${VALUES[5]} 를 얻었습니다. 앞의 다섯 칸은 들여다보지 않았습니다.`
            : `Reading address ${addressOf(5)} gives ${VALUES[5]}. The five cells before it were never looked at.`,
          { computed: true, read: true },
        ),
        cells(
          last,
          ko
            ? `${last}번 칸도 계산 한 번입니다. ${sum(last)}, 뒤에 있다고 더 걸리지 않습니다.`
            : `Cell ${last} takes one calculation too. ${sum(last)}. Being further back costs nothing extra.`,
          { computed: true, read: true },
        ),
      ],
    },
    {
      label: ko ? "범위를 넘으면" : "Out of range",
      frames: [
        cells(
          over,
          ko
            ? `마지막 번호는 ${last} 입니다. 그런데 ${over}번에 ${WRITTEN} 를 쓰라고 합니다. 그 자리에는 다른 값이 있습니다.`
            : `The last number is ${last}, but I am told to write ${WRITTEN} to cell ${over}. Another value lives there.`,
          { neighbor: NEIGHBOR },
        ),
        cells(
          over,
          ko
            ? `계산은 막히지 않습니다. ${sum(over)}, 배열 바로 뒤의 주소가 나옵니다.`
            : `Nothing stops the calculation. ${sum(over)}, the address right behind the array.`,
          { neighbor: NEIGHBOR, computed: true },
        ),
        cells(
          over,
          ko
            ? "검사 없이 쓰면 배열 밖의 값이 바뀝니다. 고장은 나중에 엉뚱한 곳에서 드러나기도 합니다."
            : "Written without a check, a value outside the array changes. The damage may show later, elsewhere.",
          { neighbor: WRITTEN, computed: true, read: true },
        ),
        cells(
          over,
          ko
            ? `그래서 먼저 봅니다. 번호는 0 이상이고 길이 ${over} 보다 작아야 합니다. 아니면 거절합니다.`
            : `So check first. The number must be at least 0 and less than the length ${over}, or it is refused.`,
          { neighbor: NEIGHBOR, refused: true },
        ),
      ],
    },
    {
      label: ko ? "길이가 다르면" : "Different lengths",
      frames: [
        words(
          "glued",
          ko
            ? "길이가 다른 낱말을 이어 붙였습니다. 번호만으로는 셋째가 어디서 시작하는지 모릅니다."
            : "Words of different lengths, glued together. The number alone does not tell where the third one starts.",
        ),
        words(
          "apart",
          ko
            ? "낱말은 따로 두고 칸에는 낱말이 있는 주소를 적습니다. 주소는 크기가 모두 같습니다."
            : "Keep the words elsewhere and put their addresses in the cells. Addresses all have one size.",
        ),
        words(
          "cell",
          ko
            ? `${WANTED}번 칸은 ${sum(WANTED, WORD_BASE, WORD_CELL)}번지입니다. 읽으면 ${WORDS[WANTED].at} 라는 주소가 나옵니다.`
            : `Cell ${WANTED} is at ${sum(WANTED, WORD_BASE, WORD_CELL)}. Reading it gives another address, ${WORDS[WANTED].at}.`,
        ),
        words(
          "follow",
          ko
            ? `그 주소로 한 번 더 가야 ${WORDS[WANTED].word} 이 나옵니다. 칸은 붙어 있어도 낱말은 흩어져 있습니다.`
            : `One more trip to that address gives ${WORDS[WANTED].word}. The cells touch, but the words are scattered.`,
        ),
      ],
    },
  ];
}

export function describe(s: ArrayState): string {
  if (s.kind === "words") {
    const w = WORDS[WANTED];
    return {
      glued: "four words glued together, start of the third unknown",
      apart: `four cells holding the addresses ${WORDS.map((x) => x.at).join(", ")}`,
      cell: `cell ${WANTED} at ${addressOf(WANTED, WORD_BASE, WORD_CELL)} holds ${w.at}`,
      follow: `address ${w.at} holds ${w.word}`,
    }[s.step];
  }
  const parts = [`array of ${VALUES.length} cells from ${BASE}`];
  if (s.index !== null) parts.push(`cell ${s.index}`);
  if (s.computed && s.index !== null) parts.push(`address ${addressOf(s.index)}`);
  if (s.read && s.index !== null && inRange(s.index, VALUES.length))
    parts.push(`value ${VALUES[s.index]}`);
  if (s.neighbor !== null) parts.push(`value behind the array ${s.neighbor}`);
  if (s.refused) parts.push("refused");
  return parts.join(", ");
}
