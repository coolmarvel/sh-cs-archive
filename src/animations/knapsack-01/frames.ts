// 넣거나 빼거나 (DSA-008). 1kg 의 값으로 담기, 짐을 하나씩 더해 가는 표, 무게를 잘게 나눌 때의 표 크기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ITEMS, LIMIT } from "./bag";

export type Spot = readonly [number, number];

export type BagState =
  | {
      view: "pack";
      /** 가방에 담은 짐 */
      packed: readonly string[];
      /** 1kg 의 값을 보이나 */
      ratio: boolean;
    }
  | {
      view: "table";
      /** 여기까지 채웠다: 줄과 칸 */
      upTo: Spot;
      wrote: readonly Spot[];
      /** 빼는 쪽과 넣는 쪽에서 본 칸 */
      skip: readonly Spot[];
      take: readonly Spot[];
    }
  | { view: "size"; rows: readonly SizeRow[] };

export interface SizeRow {
  key: string;
  /** 한도를 이 단위로 나눈 수 */
  limit: number;
  items: number;
}

export const SIZES: readonly SizeRow[] = [
  { key: "1kg", limit: LIMIT, items: 3 },
  { key: "100g", limit: LIMIT * 10, items: 3 },
  { key: "1g", limit: LIMIT * 1000, items: 3 },
  { key: "4", limit: LIMIT, items: 4 },
];
export const cellsOf = (r: SizeRow) => (r.limit + 1) * r.items;

export const valueOf = (names: readonly string[]) =>
  ITEMS.filter((x) => names.includes(x.name)).reduce((a, x) => a + x.value, 0);
export const weightOf = (names: readonly string[]) =>
  ITEMS.filter((x) => names.includes(x.name)).reduce((a, x) => a + x.weight, 0);

const row = (r: number, from: number, to: number): Spot[] =>
  Array.from({ length: to - from + 1 }, (_, i) => [r, from + i] as const);

export function scenarios(locale: Locale): Scenario<BagState>[] {
  const ko = locale === "ko";
  const f = (state: BagState, caption: string): Frame<BagState> => ({ state, caption });
  const pack = (packed: string[], ratio = true): BagState => ({ view: "pack", packed, ratio });
  const table = (
    upTo: Spot,
    wrote: readonly Spot[] = [],
    skip: readonly Spot[] = [],
    take: readonly Spot[] = [],
  ): BagState => ({ view: "table", upTo, wrote, skip, take });
  const size = (n: number): BagState => ({ view: "size", rows: SIZES.slice(0, n) });
  return [
    {
      label: ko ? "값진 것부터 담으면" : "Best value first",
      frames: [
        f(
          pack([], false),
          ko
            ? "6kg 까지 담는 가방과 짐 셋입니다. 짐은 하나씩뿐이고 쪼갤 수 없습니다."
            : "A bag that holds 6 kg, and three items. There is one of each, and none can be split.",
        ),
        f(
          pack(["A"]),
          ko
            ? "1kg 의 값을 셈하면 A 4, B 2.33, C 2.25 입니다. 가장 값진 A 부터 담습니다."
            : "Per kilogram A is worth 4, B 2.33 and C 2.25. We pack A, the best, first.",
        ),
        f(
          pack(["A", "B"]),
          ko
            ? "다음은 B 입니다. 5kg 에 값 15 입니다. 1kg 이 남았지만 C 는 들어가지 않습니다."
            : "Next comes B. That is 5 kg worth 15. There is 1 kg left, but C does not fit.",
        ),
        f(
          pack(["A", "C"]),
          ko
            ? "B 대신 C 를 담으면 6kg 이 꽉 차고 값은 17 입니다. 값진 차례대로 담은 것이 졌습니다."
            : "With C in place of B, the bag is full at 6 kg and worth 17. Best value first loses.",
        ),
      ],
    },
    {
      label: ko ? "짐을 하나씩 더하면" : "One item at a time",
      frames: [
        f(
          table([0, LIMIT], row(0, 0, LIMIT)),
          ko
            ? "줄마다 짐을 하나씩 더 씁니다. 칸은 그 무게까지 담을 때의 가장 큰 값입니다. 없으면 0 입니다."
            : "Each row adds an item. A cell is the best value within that weight. No items, all 0.",
        ),
        f(
          table([1, LIMIT], row(1, 0, LIMIT)),
          ko
            ? "A 까지 쓰는 줄입니다. 0kg 과 1kg 에는 A 가 안 들어가고, 2kg 부터는 A 를 담아 8 입니다."
            : "The row with A. It does not fit into 0 or 1 kg. From 2 kg on, we pack it for 8.",
        ),
        f(
          table([2, 4], row(2, 3, 4), row(1, 3, 4), row(1, 0, 1)),
          ko
            ? "B 줄입니다. 2kg 까지는 위와 같습니다. 3, 4kg 은 넣으면 0 + 7, 빼면 8 이라 8 입니다."
            : "Row B. Up to 2 kg, copy the cell above. At 3 and 4 kg, taking gives 0 + 7, skipping 8: write 8.",
        ),
        f(
          table([2, 5], [[2, 5]], [[1, 5]], [[1, 2]]),
          ko
            ? "5kg 입니다. 빼면 8, 넣으면 B 의 3kg 을 비운 2kg 칸의 8 에 7 을 더해 15 입니다."
            : "At 5 kg, skipping gives 8. Taking B leaves 2 kg, worth 8 above, plus 7: 15.",
        ),
        f(
          table([3, 6], [[3, 6]], [[2, 6]], [[2, 2]]),
          ko
            ? "나머지도 똑같이 채웁니다. 마지막 칸은 빼면 15, 넣으면 2kg 칸의 8 에 9 를 더해 17 입니다."
            : "The rest works the same way. In the last cell, skipping gives 15, and taking C gives 8 + 9 = 17.",
        ),
        f(
          table([3, 6], [[3, 6]]),
          ko
            ? "오른쪽 아래 17 이 답입니다. 칸마다 넣기와 빼기 둘만 견주고도 놓친 것이 없습니다."
            : "The 17 at the bottom right is the answer. Every cell compared just two choices.",
        ),
      ],
    },
    {
      label: ko ? "무게를 잘게 재면" : "Finer weights",
      frames: [
        f(
          size(1),
          ko
            ? "1kg 단위로 재면 한 줄이 0kg 부터 6kg 까지 7칸입니다. 짐이 셋이라 21칸을 셈합니다."
            : "In steps of 1 kg, a row has 7 cells, 0 to 6 kg. With three items, that is 21 cells.",
        ),
        f(
          size(2),
          ko
            ? "100g 단위로 재면 한 줄이 61칸입니다. 짐은 그대로인데 183칸이 됩니다."
            : "In steps of 100 g, a row has 61 cells. Same items, but now 183 cells.",
        ),
        f(
          size(3),
          ko
            ? "1g 단위면 18,003칸입니다. 답은 17 그대로인데 일은 850배가 넘습니다."
            : "In steps of 1 g it is 18,003 cells. The answer is still 17, for over 850 times the work.",
        ),
        f(
          size(4),
          ko
            ? "짐이 하나 늘면 줄이 하나 늘 뿐입니다. 표의 크기는 짐 수와 한도를 곱한 만큼입니다."
            : "One more item is just one more row. The table grows with items times the limit.",
        ),
      ],
    },
  ];
}

export function describe(s: BagState): string {
  if (s.view === "pack")
    return `bag ${s.packed.join("+") || "-"} | ${weightOf(s.packed)}kg worth ${valueOf(s.packed)}`;
  if (s.view === "table")
    return `filled to ${s.upTo.join(",")} | skip ${s.skip.map((x) => x.join(",")).join(" ") || "-"} | take ${s.take.map((x) => x.join(",")).join(" ") || "-"}`;
  return s.rows.map((r) => `${r.key}:${cellsOf(r)}`).join(" ");
}
