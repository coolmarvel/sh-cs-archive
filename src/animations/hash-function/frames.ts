// 해시 함수 (DSA-006). 같은 키를 계산만 바꾸어 다시 놓아 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  emptyTable,
  entryOf,
  lettersOf,
  slotOf,
  sumOf,
  tableOf,
  type Entry,
  type Table,
} from "../hash-table-slots/hash";
import { rolling, topDigits } from "./mix";

export const WORDS = ["pear", "reap", "pare"] as const;
export const NUMBERS = [8, 16, 24, 32, 40] as const;
export const BY = 3;
export const ODD = 37;

export interface FunctionState {
  table: Table;
  /** 아직 표 밖에 있는 키 */
  waiting: readonly Entry[];
  /** 지금 보이는 계산 */
  calc: {
    key: string;
    hash: number;
    slot: number;
    sum: string;
    more?: string;
    rest?: string;
  } | null;
  /** 이 시나리오에서 한 칸에 더 이어질 수 있는 키의 수. 표의 자리가 흔들리지 않게 처음부터 정한다 */
  links: number;
}

const word = (key: string, by: number | null): Entry =>
  entryOf(key, by === null ? sumOf(key) : (rolling(key, by).at(-1) ?? 0));
const number = (n: number): Entry => entryOf(String(n), n);

/** 곱해서 윗자리를 쓰는 표. 칸 번호를 따로 구해 넣는다 */
export const byTop = (numbers: readonly number[]): Table =>
  emptyTable(8).map((_, i) =>
    numbers.filter((n) => topDigits(n, ODD).slot === i).map((n) => number(n)),
  );

export function scenarios(locale: Locale): Scenario<FunctionState>[] {
  const ko = locale === "ko";
  const make =
    (links: number) =>
    (
      table: Table,
      s: Partial<Omit<FunctionState, "table" | "links">>,
      caption: string,
    ): Frame<FunctionState> => ({
      state: { table, waiting: [], calc: null, links, ...s },
      caption,
    });
  const f = make(2);
  const g = make(4);
  const h = make(0);
  const empty = emptyTable(8);
  const same = tableOf(
    WORDS.map((w) => word(w, null)),
    8,
  );
  const roll = (n: number) =>
    tableOf(
      WORDS.slice(0, n).map((w) => word(w, BY)),
      8,
    );
  const rollCalc = (key: string) => {
    const seen = rolling(key, BY);
    const hash = seen.at(-1) ?? 0;
    return { key, hash, slot: slotOf(hash, 8), sum: seen.join(", ") };
  };
  const eight = tableOf(NUMBERS.map(number), 8);
  const seven = tableOf(NUMBERS.map(number), 7);
  const topCalc = (n: number) => {
    const t = topDigits(n, ODD);
    return {
      key: String(n),
      hash: t.low,
      slot: t.slot,
      sum: `${n} x ${ODD} = ${t.product}`,
      more: ko
        ? `${t.product} 나누기 64, 나머지 ${t.low}`
        : `${t.product} divided by 64 leaves ${t.low}`,
      rest: ko ? `${t.low} 나누기 8, 몫 ${t.slot}` : `${t.low} divided by 8 gives ${t.slot}`,
    };
  };
  const waiting = (n: number) => NUMBERS.slice(n).map(number);
  return [
    {
      label: ko ? "글자의 차례" : "Order of letters",
      frames: [
        f(
          empty,
          { waiting: WORDS.map((w) => word(w, null)) },
          ko
            ? "pear, reap, pare 는 같은 글자를 차례만 바꾼 낱말입니다."
            : "pear, reap and pare are made of the same letters in a different order.",
        ),
        f(
          same,
          {
            calc: {
              key: "pear",
              hash: 40,
              slot: 0,
              sum: `${lettersOf("pear").join(" + ")} = ${sumOf("pear")}`,
            },
          },
          ko
            ? "글자를 더하기만 하면 셋 다 40 입니다. 모두 0번 칸에 몰립니다."
            : "If we only add the letters, all three give 40. They all pile up in cell 0.",
        ),
        f(
          roll(1),
          { calc: rollCalc("pear"), waiting: WORDS.slice(1).map((w) => word(w, BY)) },
          ko
            ? "이번에는 앞의 수에 3 을 곱하고 다음 글자를 더합니다. pear 는 498 이 됩니다."
            : "Now we multiply by 3 before adding the next letter. For pear that gives 498.",
        ),
        f(
          roll(2),
          { calc: rollCalc("reap"), waiting: WORDS.slice(2).map((w) => word(w, BY)) },
          ko
            ? "reap 은 550 입니다. 같은 글자라도 앞에 있을수록 더 많이 곱해집니다."
            : "reap gives 550. The earlier a letter comes, the more often it gets multiplied.",
        ),
        f(
          roll(3),
          { calc: rollCalc("pare") },
          ko
            ? "pare 는 500 입니다. 셋이 서로 다른 칸으로 갈라졌습니다."
            : "pare gives 500. The three words now sit in three different cells.",
        ),
      ],
    },
    {
      label: ko ? "칸의 수" : "Number of cells",
      frames: [
        g(
          empty,
          { waiting: waiting(0) },
          ko
            ? "이번 키는 8 씩 커지는 번호 다섯입니다. 메모리 주소가 이렇게 건너뛸 때가 많습니다."
            : "The keys are now five numbers, 8 apart. Memory addresses often step like this.",
        ),
        g(
          eight,
          {
            calc: {
              key: "8",
              hash: 8,
              slot: 0,
              sum: ko ? "번호를 그대로" : "the number itself",
            },
          },
          ko
            ? "칸이 여덟이면 나머지가 모두 0 입니다. 한 칸에 다섯이 몰렸습니다."
            : "With eight cells every remainder is 0. All five pile up in one cell.",
        ),
        g(
          seven,
          {
            calc: {
              key: "8",
              hash: 8,
              slot: 1,
              sum: ko ? "번호를 그대로" : "the number itself",
            },
          },
          ko
            ? "칸을 하나 줄여 일곱으로 했습니다. 나머지가 1, 2, 3, 4, 5 로 갈라집니다."
            : "Take one cell away, so there are seven. The remainders become 1, 2, 3, 4 and 5.",
        ),
        g(
          seven,
          {},
          ko
            ? "7 은 8 과 함께 나누어지는 수가 1 뿐입니다. 그래서 칸 수를 소수로 잡기도 합니다."
            : "7 and 8 share no divisor but 1. That is why some tables use a prime number of cells.",
        ),
      ],
    },
    {
      label: ko ? "곱해서 섞기" : "Mixing",
      frames: [
        h(
          empty,
          { waiting: waiting(0) },
          ko
            ? "같은 번호 다섯을, 이번에는 칸이 여덟인 채로 흩어 보겠습니다."
            : "The same five numbers. This time we spread them while keeping eight cells.",
        ),
        h(
          byTop(NUMBERS.slice(0, 1)),
          { calc: topCalc(8), waiting: waiting(1) },
          ko
            ? "8 에 37 을 곱해 296, 64 로 나눈 나머지 40, 8 로 나눈 몫 5 입니다."
            : "8 times 37 is 296, dividing by 64 leaves 40, and 8 goes into that 5 times.",
        ),
        h(
          byTop(NUMBERS.slice(0, 2)),
          { calc: topCalc(16), waiting: waiting(2) },
          ko
            ? "16 은 592, 16, 2 가 됩니다. 8 만큼 차이 나던 두 키가 5번과 2번에 있습니다."
            : "16 becomes 592, 16 and 2. Two keys that were 8 apart now sit in cells 5 and 2.",
        ),
        h(
          byTop(NUMBERS),
          { calc: topCalc(40) },
          ko
            ? "남은 셋도 7번, 4번, 1번으로 갔습니다. 다섯이 모두 다른 칸입니다."
            : "The rest went to cells 7, 4 and 1. All five are in different cells.",
        ),
      ],
    },
  ];
}

export function describe(s: FunctionState): string {
  const cells = s.table
    .map((c, i) => (c.length ? `${i} ${c.map((e) => e.key).join("-")}` : null))
    .filter(Boolean);
  const calc = s.calc ? `, ${s.calc.key} gives ${s.calc.hash} and cell ${s.calc.slot}` : "";
  const waiting = s.waiting.length ? `, waiting ${s.waiting.map((e) => e.key).join(" ")}` : "";
  return `${s.table.length} cells: ${cells.join(", ") || "empty"}${calc}${waiting}`;
}
