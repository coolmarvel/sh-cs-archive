// 병합 정렬 (DSA-005). 한 장짜리 줄에서 시작해 옆끼리 합치면 줄이 두 배씩 길어진다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import { mergeSort } from "../merge-two-runs/merge";

export const START = [6, 3, 8, 1, 7, 2, 5, 4] as const;
export const SORT = mergeSort(cardsOf(START));

export interface SortState {
  /** 층마다 보이는 줄들. 맨 위가 한 장짜리다 */
  levels: readonly (readonly (readonly Card[])[])[];
  /** 방금 생긴 줄의 첫 카드들 */
  fresh: readonly string[];
  /** 오른쪽에 옮긴 장수를 적을 자리를 비워 두나 */
  tally: boolean;
  /** 몇 층까지 옮긴 장수를 적었나 */
  counted: number;
  /** 위에 적는 셈 */
  sum: string | null;
}

/** n 장을 합치는 층의 수. 두 배씩 늘려 n 에 닿을 때까지 센다 */
export function passesOf(n: number): number {
  let passes = 0;
  for (let run = 1; run < n; run *= 2) passes++;
  return passes;
}

export function scenarios(locale: Locale): Scenario<SortState>[] {
  const ko = locale === "ko";
  const { levels } = SORT;
  /** 층마다 앞의 몇 줄까지 보이나 */
  const upTo = (...shown: number[]) => shown.map((k, level) => levels[level].slice(0, k));
  const f = (
    shown: number[],
    fresh: number,
    caption: string,
    s: Partial<SortState> = {},
  ): Frame<SortState> => {
    const lines = upTo(...shown);
    const last = lines[lines.length - 1];
    return {
      state: {
        levels: lines,
        fresh: last.slice(last.length - fresh).map((line) => line[0].id),
        tally: false,
        counted: 0,
        sum: null,
        ...s,
      },
      caption,
    };
  };
  const all = [8, 4, 2, 1];
  const million = passesOf(1_000_000);
  return [
    {
      label: ko ? "두 배씩 합치기" : "Twice as long",
      frames: [
        f(
          [8],
          0,
          ko
            ? "카드 한 장은 이미 정렬된 줄입니다. 그러니 정렬된 줄이 여덟 있는 셈입니다."
            : "A single card is a sorted line. So what we have is eight sorted lines.",
        ),
        f(
          [8, 1],
          1,
          ko
            ? "옆끼리 합칩니다. 6 과 3 은 두 장짜리 줄 3 6 이 됩니다."
            : "Neighbors are merged. 6 and 3 become a line of two, 3 6.",
        ),
        f(
          [8, 4],
          3,
          ko
            ? "나머지도 둘씩 합칩니다. 두 장짜리 줄이 넷입니다."
            : "The others are merged in pairs as well. Now there are four lines of two.",
        ),
        f(
          [8, 4, 1],
          1,
          ko
            ? "또 옆끼리 합칩니다. 3 6 과 1 8 은 1 3 6 8 이 됩니다."
            : "Neighbors are merged again. 3 6 and 1 8 become 1 3 6 8.",
        ),
        f(
          [8, 4, 2],
          1,
          ko
            ? "오른쪽도 합치니 네 장짜리 줄이 둘입니다."
            : "With the right side merged too, there are two lines of four.",
        ),
        f(
          all,
          1,
          ko
            ? "마지막으로 둘을 합칩니다. 여덟 장이 한 줄로 정렬되었습니다."
            : "One last merge joins the two. All eight cards are in one sorted line.",
        ),
      ],
    },
    {
      label: ko ? "층마다 같은 일" : "Work per level",
      frames: [
        f(
          all,
          0,
          ko
            ? "줄의 길이는 1, 2, 4, 8 로 두 배씩 늘었습니다. 합친 층은 셋입니다."
            : "The lines grew from 1 to 2, 4 and 8, doubling each time. That took three levels of merging.",
          { tally: true },
        ),
        f(
          all,
          0,
          ko
            ? "첫 층에서는 여덟 장을 한 번씩 옮겼습니다."
            : "On the first level, each of the eight cards moved once.",
          { tally: true, counted: 1 },
        ),
        f(
          all,
          0,
          ko
            ? "어느 층이든 여덟 장을 모두 옮깁니다. 세 층이면 스물네 번입니다."
            : "On every level all eight cards move. Three levels make twenty-four moves.",
          { tally: true, counted: 3, sum: "8 x 3 = 24" },
        ),
        f(
          all,
          0,
          ko
            ? "카드가 두 배가 되어도 층은 하나만 늡니다. 백만 장이면 스무 층입니다."
            : "Twice as many cards add just one level. For a million cards it is twenty levels.",
          {
            tally: true,
            counted: 3,
            sum: `1,000,000 x ${million} = ${(1_000_000 * million).toLocaleString("en-US")}`,
          },
        ),
      ],
    },
  ];
}

export function describe(s: SortState): string {
  const lines = s.levels.map((level) => level.map((l) => l.map(nameOf).join("-")).join(" "));
  const counted = s.counted ? `, moves noted for ${s.counted} levels` : "";
  return `${lines.join(" | ")}${counted}${s.sum ? `, ${s.sum}` : ""}`;
}
