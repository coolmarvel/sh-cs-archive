// 여러 곳에서 한꺼번에 (DSA-001). 출발점을 모두 거리 0 으로 줄에 세우면, 한 번만 돌아도 칸마다 가장 가까운 출발점까지의 거리가 나온다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cells, open, spread, type Cell } from "../bfs-on-a-grid/grid";

export const TOWN = open(11, 7);
/** 약국 세 곳 */
export const SHOPS: readonly Cell[] = ["1,2", "9,1", "6,5"];
export const EACH = SHOPS.map((x) => spread(TOWN, [x]).dist);
export const ALL = spread(TOWN, SHOPS);
export const FARTHEST = Math.max(...ALL.dist.values());
export const CELLS = cells(TOWN).length;
/** 두 약국에서 똑같이 먼 칸 */
export const TIED = cells(TOWN).filter((x) => {
  const d = ALL.dist.get(x)!;
  return EACH.filter((e) => e.get(x) === d).length > 1;
});

export interface TownState {
  view: "each" | "all" | "zones";
  /** 따로 돈 약국의 수 */
  rounds: number;
  /** 함께 번질 때 적은 거리의 끝. -1 이면 아직 시작하지 않았다 */
  reach: number;
  /** 지금까지 줄에서 꺼낸 칸의 수 */
  looked: number;
  /** 똑같이 먼 칸을 밝히나 */
  ties: boolean;
}

/** n 곳까지 따로 돌고 칸마다 가장 작은 수를 남긴 것 */
export const best = (n: number, x: Cell) => Math.min(...EACH.slice(0, n).map((e) => e.get(x)!));

const reached = (d: number) => cells(TOWN).filter((x) => ALL.dist.get(x)! <= d).length;

export function scenarios(locale: Locale): Scenario<TownState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<TownState>, caption: string): Frame<TownState> => ({
    state: { view: "each", rounds: 0, reach: -1, looked: 0, ties: false, ...s },
    caption,
  });
  const each = (rounds: number, caption: string) => f({ rounds, looked: rounds * CELLS }, caption);
  const all = (reach: number, caption: string) =>
    f({ view: "all", reach, looked: reached(reach) }, caption);
  const zones = (reach: number, caption: string, ties = false) =>
    f({ view: "zones", reach, looked: reached(reach), ties }, caption);
  return [
    {
      label: ko ? "하나씩 따로" : "One by one",
      frames: [
        each(
          0,
          ko
            ? "약국이 세 곳입니다. 칸마다 가장 가까운 약국까지 몇 걸음인지 알고 싶습니다."
            : "There are three pharmacies. How far is each cell from the nearest one?",
        ),
        each(
          1,
          ko
            ? "첫 약국에서 끝까지 번져 봅니다. 77칸을 모두 들렀습니다."
            : "Spread out from the first one to the very end. That visits all 77 cells.",
        ),
        each(
          2,
          ko
            ? "둘째 약국에서 또 한 바퀴 돌고, 칸마다 더 작은 수를 남깁니다."
            : "Go around once more from the second one, and keep the smaller number in each cell.",
        ),
        each(
          3,
          ko
            ? "셋째까지 세 바퀴, 231칸입니다. 약국이 백 곳이면 백 바퀴를 돌아야 합니다."
            : "With the third one, it is three rounds and 231 cells. A hundred would take a hundred rounds.",
        ),
      ],
    },
    {
      label: ko ? "한꺼번에" : "All at once",
      frames: [
        all(
          0,
          ko
            ? "이번에는 세 약국에 모두 0 을 적고 함께 줄에 세웁니다."
            : "This time all three pharmacies get a 0 and join the queue together.",
        ),
        all(
          1,
          ko
            ? "세 곳에서 동시에 한 걸음씩 번집니다."
            : "The spreading starts from all three at the same time, one step at a time.",
        ),
        all(
          3,
          ko
            ? "세 걸음입니다. 먼저 닿은 수가 가장 작은 수라서 고쳐 쓸 일이 없습니다."
            : "Three steps. The first number to arrive is the smallest one, so nothing is ever rewritten.",
        ),
        all(
          FARTHEST,
          ko
            ? "한 바퀴, 77칸으로 끝났습니다. 수는 세 바퀴를 돌았을 때와 똑같습니다."
            : "One round and 77 cells, and it is done. The numbers are the same as after three rounds.",
        ),
      ],
    },
    {
      label: ko ? "누구의 구역" : "Whose cell",
      frames: [
        zones(
          0,
          ko
            ? "어느 약국에서 번져 왔는지도 함께 적어 봅니다. 약국마다 색이 다릅니다."
            : "Now let each cell also note which pharmacy it was reached from. Each has its own color.",
        ),
        zones(
          2,
          ko
            ? "새로 찾은 칸은 자기를 찾은 칸의 색을 물려받습니다."
            : "A newly found cell takes over the color of the cell that found it.",
        ),
        zones(
          FARTHEST,
          ko
            ? "판이 세 구역으로 나뉘었습니다. 어느 칸이든 제 색의 약국이 가장 가깝습니다."
            : "The town is split into three zones. For every cell, the pharmacy of its color is the nearest.",
        ),
        zones(
          FARTHEST,
          ko
            ? "흰 테를 두른 다섯 칸은 두 약국에서 똑같이 멉니다. 줄에 먼저 선 쪽의 색이 됩니다."
            : "The five outlined cells are equally far from two. They take the color that was ahead in the queue.",
          true,
        ),
      ],
    },
  ];
}

export function describe(s: TownState): string {
  if (s.view === "each")
    return `${s.rounds} of ${SHOPS.length} pharmacies done one by one, ${s.looked} cells visited`;
  return `${s.view}: spread to ${s.reach} steps from all ${SHOPS.length}, ${s.looked} cells visited${s.ties ? `, ties at ${TIED.join(" ")}` : ""}`;
}
