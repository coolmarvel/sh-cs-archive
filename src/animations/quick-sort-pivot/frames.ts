// 기준 고르기 (DSA-005). 끝을 기준으로 삼으면 정렬된 줄에서 한 장씩만 떨어진다. 셋의 가운데와, 작은 쪽부터 하기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf } from "../insertion-sort/cards";
import { layersOf, type LayerRow } from "../quick-sort/frames";
import { lastOne, middleOfThree } from "../quick-sort/sort";

export const SORTED = [1, 2, 3, 4, 5] as const;

/** 장면이 쓰는 갈림: 기준 한 장을 빼고 넷에 하나가 작은 쪽으로 간다 */
export function splitOf(n: number): [small: number, large: number] {
  const small = Math.floor((n - 1) / 4);
  return [small, n - 1 - small];
}

/** 무리를 가르며 적어 둔 것이 가장 많을 때 몇인가. 먼저 할 무리나 나중 무리가 두 장이 안 되면 적을 것이 없다 */
export function mostNotes(n: number, first: "small" | "large", split = splitOf): number {
  if (n < 2) return 0;
  const [small, large] = split(n);
  const [now, later] = first === "small" ? [small, large] : [large, small];
  const kept = now >= 2 && later >= 2 ? 1 : 0;
  return Math.max(kept + mostNotes(now, first, split), mostNotes(later, first, split));
}

export type PivotState =
  | { view: "layers"; rows: readonly LayerRow[]; total: number; sum: string | null }
  | {
      view: "notes";
      /** 가르는 무리의 장수 */
      group: number;
      /** 갈린 두 무리. 아직 안 갈랐으면 null */
      split: readonly [number, number] | null;
      /** 먼저 하는 쪽 */
      first: "small" | "large" | null;
      /** 적어 둔 무리의 장수. 뒤가 방금 적은 것이다 */
      notes: readonly number[];
    };

const sumOf = (rows: readonly LayerRow[]) => {
  const each = rows.slice(1).map((r) => r.compares ?? 0);
  return `${each.join(" + ")} = ${each.reduce((a, b) => a + b, 0)}`;
};

export function scenarios(locale: Locale): Scenario<PivotState>[] {
  const ko = locale === "ko";
  const last = layersOf(cardsOf(SORTED), lastOne);
  const middle = layersOf(cardsOf(SORTED), middleOfThree);
  const show =
    (all: readonly LayerRow[]) =>
    (k: number, caption: string, sum = false): Frame<PivotState> => ({
      state: {
        view: "layers",
        rows: all.slice(0, k),
        total: all.length,
        sum: sum ? sumOf(all) : null,
      },
      caption,
    });
  const a = show(last);
  const b = show(middle);
  const notes = (
    group: number,
    first: "small" | "large" | null,
    kept: readonly number[],
    caption: string,
  ): Frame<PivotState> => ({
    state: { view: "notes", group, split: first ? splitOf(group) : null, first, notes: kept },
    caption,
  });
  return [
    {
      label: ko ? "끝을 기준으로" : "The last card",
      frames: [
        a(
          1,
          ko
            ? "이미 정렬된 다섯 장입니다. 맨 끝의 5 를 기준으로 가릅니다."
            : "Five cards that are already sorted. The last one, the 5, is our pivot.",
        ),
        a(
          2,
          ko
            ? "네 번 견줬는데 모두 5 보다 작습니다. 큰 무리는 비었고 5 만 앉았습니다."
            : "Four comparisons, and all are smaller than 5. The larger group is empty. Only the 5 sits.",
        ),
        a(
          3,
          ko
            ? "남은 넷의 끝은 4 입니다. 이번에도 가장 큰 것이라 한 장만 떨어집니다."
            : "Of the four left, the last is 4. Again it is the largest, so just one card comes off.",
        ),
        a(
          5,
          ko
            ? "3 과 2 도 마찬가지입니다. 한 층에 한 장씩 앉으니 층이 깊어집니다."
            : "The 3 and the 2 do the same. With one card seated per layer, the layers go deep.",
        ),
        a(
          5,
          ko
            ? "모두 열 번으로, 다섯 장의 모든 짝을 견준 셈입니다. 갈라서 얻은 것이 없습니다."
            : "Ten in total: every pair among the five was compared. Splitting has gained us nothing.",
          true,
        ),
      ],
    },
    {
      label: ko ? "셋의 가운데" : "Middle of three",
      frames: [
        b(
          1,
          ko
            ? "같은 다섯 장입니다. 처음 1, 가운데 3, 끝 5 를 보고 가운데 값인 3 을 고릅니다."
            : "The same five. We look at the first, 1, the middle, 3, and the last, 5, and pick the 3.",
        ),
        b(
          2,
          ko
            ? "네 번 견줘 두 장과 두 장으로 갈렸습니다."
            : "Four comparisons, and the cards are split into two and two.",
        ),
        b(
          3,
          ko
            ? "두 장짜리 무리는 한 번씩만 견주면 됩니다. 모두 제자리에 앉았습니다."
            : "Each group of two needs only one comparison. All the cards are seated now.",
        ),
        b(
          3,
          ko
            ? "가르는 데 여섯 번으로 끝났습니다. 층도 넷에서 둘로 줄었습니다."
            : "Six comparisons for the splits, and that is all. The layers went down from four to two.",
          true,
        ),
      ],
    },
    {
      label: ko ? "작은 쪽부터" : "Smaller side first",
      frames: [
        notes(
          16,
          null,
          [],
          ko
            ? "열여섯 장짜리 무리입니다. 가르면 무리가 둘 생기니 하나는 적어 두고 나중에 합니다."
            : "A group of 16. A split makes two groups, so we note one down and come back to it later.",
        ),
        notes(
          16,
          "large",
          [3],
          ko
            ? "기준 한 장을 빼고 셋과 열둘로 갈렸습니다. 큰 쪽부터 하려고 셋을 적어 둡니다."
            : "Without the pivot, that makes 3 and 12. To do the larger side first, we note down the 3.",
        ),
        notes(
          12,
          "large",
          [3, 2],
          ko
            ? "열둘은 둘과 아홉으로 갈립니다. 아홉부터 하려고 둘도 적어 둡니다."
            : "The 12 splits into 2 and 9. The 9 goes first, so we note down the 2 as well.",
        ),
        notes(
          9,
          "large",
          [3, 2, 2],
          ko
            ? "아홉도 갈라 큰 쪽부터 합니다. 끝낸 무리는 없는데 적어 둔 것이 셋입니다."
            : "The 9 is split the same way. No group is finished yet, and we already have three notes.",
        ),
        notes(
          16,
          "small",
          [12],
          ko
            ? "처음으로 돌아갑니다. 이번에는 작은 쪽인 셋부터 하고 열둘을 적어 둡니다."
            : "Back to the start. This time the smaller side, 3, goes first, and we note down the 12.",
        ),
        notes(
          12,
          "small",
          [9],
          ko
            ? "셋이 금방 끝나 열둘을 꺼내 가릅니다. 적어 둔 것은 여전히 하나입니다."
            : "The 3 is soon done, so we take the 12 back and split it. There is still only one note.",
        ),
      ],
    },
  ];
}

export function describe(s: PivotState): string {
  if (s.view === "layers")
    return `${s.rows
      .map(
        (r) =>
          `${r.line.map((c, i) => `${nameOf(c)} ${r.groups[i]}`).join(", ")}${r.compares === null ? "" : ` (${r.compares} compared)`}`,
      )
      .join(" / ")}${s.sum ? `, ${s.sum}` : ""}`;
  const split = s.split ? ` split into ${s.split.join(" and ")}, ${s.first} side first` : "";
  return `group of ${s.group}${split}, noted down: ${s.notes.join(", ") || "none"}`;
}
