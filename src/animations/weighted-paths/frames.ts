// 적게 건너는 길과 싼 길 (DSA-003). 길을 모두 견주고, 너비 우선으로 찾아 보고, 1분씩 번져 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { bfs, walkBack, type Graph, type Id } from "../graph-dots-and-lines/graph";
import { TOWN, allPaths, costs, dijkstra, partsOf, pathCost } from "./roads";

export interface PathsState {
  view: "all" | "steps" | "spread";
  /** 밝힌 길 */
  path: readonly Id[];
  /** 너비 우선: 찾은 곳마다 건넌 수 */
  steps: Readonly<Record<Id, number>>;
  /** 너비 우선: 지금 둘러보는 곳과 방금 찾은 곳 */
  at: Id | null;
  added: readonly Id[];
  /** 번지기: 출발한 뒤 지난 분 */
  minute: number;
}

/** A 에서 E 까지의 길 모두. 싼 것부터가 아니라 찾은 차례다 */
export const ALL = allPaths(TOWN, "A", "E");
export const CHEAPEST = ALL.reduce((a, b) => (pathCost(TOWN, b) < pathCost(TOWN, a) ? b : a));
const PLAIN: Graph = { dots: TOWN.dots, lines: TOWN.roads.map(([a, b]) => [a, b] as const) };
const STEPS = bfs(PLAIN, ["A"]);
export const FEWEST = walkBack(STEPS[STEPS.length - 1].from, "E").reverse();
const settled = dijkstra(TOWN, "A");
/** 곳마다 가장 일찍 닿는 분 */
export const ARRIVE = costs(settled[settled.length - 1].notes);

/** 길 (a, b) 를 1분짜리 칸으로 쪼갠 점들 가운데, minute 분까지 번진 것의 번호 */
export function reachedBeads(a: Id, b: Id, cost: number, minute: number): number[] {
  return Array.from({ length: cost - 1 }, (_, i) => i + 1).filter(
    (k) => ARRIVE[a] + k <= minute || ARRIVE[b] + (cost - k) <= minute,
  );
}

export function scenarios(locale: Locale): Scenario<PathsState>[] {
  const ko = locale === "ko";
  const base: PathsState = { view: "all", path: [], steps: {}, at: null, added: [], minute: 0 };
  const f = (s: Partial<PathsState>, caption: string): Frame<PathsState> => ({
    state: { ...base, ...s },
    caption,
  });
  const path = (p: readonly Id[], caption: string) => f({ path: p }, caption);
  const step = (i: number, caption: string, s: Partial<PathsState> = {}) =>
    f(
      { view: "steps", steps: STEPS[i].dist, at: STEPS[i].out, added: STEPS[i].added, ...s },
      caption,
    );
  const spread = (minute: number, caption: string) => f({ view: "spread", minute }, caption);
  return [
    {
      label: ko ? "경로를 모두 견주면" : "Every path",
      frames: [
        f(
          {},
          ko
            ? "다섯 곳과 길 여섯입니다. 숫자는 지나는 데 걸리는 분입니다. A 에서 E 로 갑니다."
            : "Five places and six roads. The numbers are minutes. We want to go from A to E.",
        ),
        path(
          ["A", "B", "D", "E"],
          ko
            ? "길 셋만 건너는 경로입니다. 4 + 5 + 3, 모두 12분입니다."
            : "This path uses only three roads. 4 + 5 + 3 makes 12 minutes.",
        ),
        path(
          ["A", "C", "D", "E"],
          ko
            ? "C 로 가도 셋을 건너고, 1 + 8 + 3 으로 똑같이 12분입니다."
            : "Through C it is three roads as well, and 1 + 8 + 3 is 12 minutes again.",
        ),
        path(
          ["A", "C", "B", "D", "E"],
          ko
            ? "C 에서 B 로 돌아가면 넷을 건너지만 11분입니다. 가장 빠른 경로입니다."
            : "Going around by C and then B takes four roads, but only 11 minutes. It is the fastest.",
        ),
        path(
          ["A", "B", "C", "D", "E"],
          ko
            ? "남은 하나는 넷을 건너고 17분입니다. 건넌 수만 봐서는 알 수 없습니다."
            : "The last one takes four roads and 17 minutes. The number of roads tells us nothing.",
        ),
      ],
    },
    {
      label: ko ? "너비 우선으로 찾으면" : "By breadth-first",
      frames: [
        step(
          0,
          ko
            ? "너비 우선 탐색은 건넌 수만 셉니다. A 에서 시작합니다."
            : "A breadth-first search only counts roads. It starts at A.",
        ),
        step(
          1,
          ko
            ? "한 번 건너 B 와 C 를 찾았습니다. B 로 온 길은 4분짜리입니다."
            : "One road away it finds B and C. The road it took to B is the four-minute one.",
        ),
        step(
          2,
          ko
            ? "B 에서 D 를 찾았습니다. C 로 가는 2분 길은 C 를 이미 찾아서 지나칩니다."
            : "From B it finds D. It skips the two-minute road to C, since C has been found already.",
        ),
        step(
          4,
          ko
            ? "C 에서는 새로 찾는 곳이 없습니다. D 에서 E 를 찾았습니다. 길 셋을 건너는 경로입니다."
            : "From C it finds nothing new. From D it finds E, after three roads.",
        ),
        f(
          { view: "steps", steps: STEPS[4].dist, path: FEWEST },
          ko
            ? "찾은 경로는 12분입니다. 11분짜리를 놓쳤습니다. 숫자를 한 번도 보지 않았기 때문입니다."
            : "Its path takes 12 minutes and misses the one of 11. It never looked at the numbers.",
        ),
      ],
    },
    {
      label: ko ? "1분씩 번지면" : "Minute by minute",
      frames: [
        spread(
          0,
          ko
            ? "길을 1분짜리 칸으로 쪼갰습니다. 4분 길은 점 셋이 나눈 네 칸입니다. A 에서 번집니다."
            : "We cut the roads into pieces of one minute. Three points cut a 4-minute road into four. A starts.",
        ),
        spread(
          1,
          ko
            ? "1분입니다. C 에 닿았습니다. B 쪽으로는 한 칸 갔습니다."
            : "After 1 minute it reaches C. Toward B it has gone one piece.",
        ),
        spread(
          3,
          ko
            ? "3분입니다. C 를 거쳐 온 쪽이 B 에 먼저 닿았습니다. 바로 오는 쪽은 한 칸이 남았습니다."
            : "After 3 minutes B is reached by way of C. The direct road has one piece to go.",
        ),
        spread(
          8,
          ko
            ? "8분입니다. B 를 거쳐 온 쪽이 D 에 닿았습니다."
            : "After 8 minutes D is reached by way of B.",
        ),
        spread(
          11,
          ko
            ? "11분에 E 에 닿았습니다. 이번에는 맞습니다. 대신 열한 번이나 번져야 했습니다."
            : "After 11 minutes it reaches E. This time it is right, but it took eleven rounds.",
        ),
      ],
    },
  ];
}

export function describe(s: PathsState): string {
  if (s.view === "spread") {
    const there = TOWN.dots.filter((id) => ARRIVE[id] <= s.minute);
    return `minute ${s.minute}: reached ${there.join(" ")}`;
  }
  const sum = s.path.length
    ? `${s.path.join(" ")}: ${partsOf(TOWN, s.path).join(" + ")} = ${pathCost(TOWN, s.path)} minutes`
    : "";
  if (s.view === "all") return sum || "five places, six roads";
  const found = Object.entries(s.steps)
    .map(([id, n]) => `${id} ${n}`)
    .join(", ");
  return `roads crossed: ${found}${s.at ? `; looking around ${s.at}` : ""}${sum ? `; path ${sum}` : ""}`;
}
