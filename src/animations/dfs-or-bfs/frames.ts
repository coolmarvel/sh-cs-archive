// 깊은 쪽과 넓은 쪽 (DSA-002). 같은 그래프를 두 방법으로 돌 때 찾은 길, 들고 있는 것, 잘하는 일이 어떻게 다른가.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { bfs, type Graph, type Id } from "../graph-dots-and-lines/graph";
import { MOVES, around, at, stepDown, type Cell } from "../bfs-on-a-grid/grid";
import { DIST, EXIT, MAZE, START } from "../bfs-on-a-grid/frames";
import { pathTo, walk, walkFrom } from "../dfs-one-way-down/walk";

export type Way = "wide" | "deep";

/** 한 줄로 이어진 여덟 곳 */
export const CHAIN: Graph = {
  dots: ["1", "2", "3", "4", "5", "6", "7", "8"],
  lines: [1, 2, 3, 4, 5, 6, 7].map((i) => [String(i), String(i + 1)] as const),
};
/** 두 갈래로 갈라지는 나무 열다섯 곳. i 의 아래는 2i 와 2i + 1 이다 */
export const TREE: Graph = {
  dots: Array.from({ length: 15 }, (_, i) => String(i + 1)),
  lines: Array.from({ length: 14 }, (_, i) => [String((i + 2) >> 1), String(i + 2)] as const),
};

/** 가장 많이 들고 있을 때: 너비 우선은 줄에 선 곳, 깊이 우선은 온 길 */
export function busiest(g: Graph, way: Way): { held: readonly Id[]; done: readonly Id[] } {
  const start = g.dots[0];
  const states =
    way === "wide"
      ? bfs(g, [start]).map((s) => ({
          held: s.queue,
          done: Object.keys(s.dist).filter((x) => !s.queue.includes(x)),
        }))
      : walk(g, start).map((s) => ({ held: s.path, done: s.left }));
  // 똑같이 많은 때가 여럿이면 가운데 것을 고른다. 이미 본 곳과 아직 안 본 곳이 함께 보인다
  const most = Math.max(...states.map((s) => s.held.length));
  const same = states.filter((s) => s.held.length === most);
  return same[same.length >> 1];
}

/** 왼쪽, 아래, 오른쪽, 위 차례로 보는 이웃 */
const leftFirst = (x: Cell): Cell[] => {
  const [c, r] = at(x);
  const order = [MOVES[3], MOVES[2], MOVES[1], MOVES[0]].map(([dc, dr]) => `${c + dc},${r + dr}`);
  return around(MAZE, x).sort((a, b) => order.indexOf(a) - order.indexOf(b));
};

export const SHORT = stepDown(MAZE, DIST, EXIT);
export const LONG = pathTo(walkFrom(leftFirst, START), EXIT);
export const LUCKY = pathTo(
  walkFrom((x) => around(MAZE, x), START),
  EXIT,
);

/** 직접 잰 값: 점 만 개, 아무렇게나 그은 선 5만 개에서 찾은 길의 평균 길이 */
export const AVERAGE = { wide: 4.25, deep: 4764 } as const;

export interface CompareState {
  view: "path" | "average" | "hold" | "jobs";
  way: Way;
  path: readonly Cell[];
  graph: "chain" | "tree";
  held: readonly Id[];
  done: readonly Id[];
  /** 표에서 보인 줄의 수 */
  rows: number;
}

export function scenarios(locale: Locale): Scenario<CompareState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<CompareState>, caption: string): Frame<CompareState> => ({
    state: {
      view: "path",
      way: "wide",
      path: [],
      graph: "chain",
      held: [],
      done: [],
      rows: 0,
      ...s,
    },
    caption,
  });
  const hold = (graph: CompareState["graph"], way: Way, caption: string) =>
    f({ view: "hold", graph, way, ...busiest(graph === "chain" ? CHAIN : TREE, way) }, caption);
  const jobs = (rows: number, caption: string) => f({ view: "jobs", rows }, caption);
  return [
    {
      label: ko ? "찾은 길" : "The path they find",
      frames: [
        f(
          { path: SHORT },
          ko
            ? "너비 우선이 찾은 길입니다. 열 걸음이고, 이보다 짧은 길은 없습니다."
            : "The path found by breadth-first search. It has ten steps, and none is shorter.",
        ),
        f(
          { way: "deep", path: LONG },
          ko
            ? "깊이 우선으로 왼쪽을 먼저 보면 열여덟 걸음입니다. 돌아가는 길을 먼저 찾았습니다."
            : "Depth-first, looking left first, finds one of eighteen. It met the long way around first.",
        ),
        f(
          { way: "deep", path: LUCKY },
          ko
            ? "위와 오른쪽을 먼저 보면 이번에는 열 걸음입니다. 보는 차례가 운 좋게 맞았습니다."
            : "Looking up and right first, it finds ten steps. This time the order happened to suit.",
        ),
        f(
          { view: "average" },
          ko
            ? "아무렇게나 이은 만 곳에서 재면 평균 4.25걸음과 4,764걸음입니다."
            : "On ten thousand places joined at random, the averages are 4.25 and 4,764 steps.",
        ),
      ],
    },
    {
      label: ko ? "들고 있는 것" : "What they hold",
      frames: [
        hold(
          "chain",
          "wide",
          ko
            ? "한 줄로 이어진 여덟 곳입니다. 너비 우선의 줄에는 늘 한 곳만 서 있습니다."
            : "Eight places in one line. In the queue of breadth-first there is only ever one.",
        ),
        hold(
          "chain",
          "deep",
          ko
            ? "깊이 우선은 온 길을 모두 들고 있어야 합니다. 끝에 닿으면 여덟입니다."
            : "Depth-first must hold the whole way it came. At the far end that is eight.",
        ),
        hold(
          "tree",
          "wide",
          ko
            ? "두 갈래로 갈라지는 열다섯 곳입니다. 너비 우선의 줄에는 맨 아래 여덟이 모두 섭니다."
            : "Fifteen places that keep splitting in two. All eight at the bottom queue up at once.",
        ),
        hold(
          "tree",
          "deep",
          ko
            ? "깊이 우선은 위에서 아래까지 넷만 들고 있습니다. 모양에 따라 뒤바뀝니다."
            : "Depth-first holds only the four from top to bottom. The shape decides who holds less.",
        ),
      ],
    },
    {
      label: ko ? "무엇에 쓰나" : "Which one for what",
      frames: [
        jobs(
          1,
          ko
            ? "가장 적게 건너는 길은 너비 우선으로 찾습니다. 가까운 곳부터 가니 늘 맞습니다."
            : "The path with the fewest steps: breadth-first. It takes near places first, so it is always right.",
        ),
        jobs(
          2,
          ko
            ? "닿는 곳을 모두 찾거나 덩어리를 셀 때는 어느 쪽이든 됩니다."
            : "To find all we can reach, or to count pieces, either one will do.",
        ),
        jobs(
          3,
          ko
            ? "안쪽이 다 끝난 때를 알아야 하는 일은 깊이 우선에 맞습니다. 폴더 크기 더하기가 그렇습니다."
            : "Work that must wait until the inside is finished, such as folder sizes, suits depth-first.",
        ),
        jobs(
          4,
          ko
            ? "들고 있을 것이 적은 쪽을 고르기도 합니다. 길쭉하면 너비 우선, 넓으면 깊이 우선입니다."
            : "Or pick the one that holds less: breadth-first if long and thin, depth-first if wide.",
        ),
      ],
    },
  ];
}

export function describe(s: CompareState): string {
  if (s.view === "path") return `path ${s.way}: ${s.path.length - 1} steps, ${s.path.join(" ")}`;
  if (s.view === "average") return `average steps: wide ${AVERAGE.wide}, deep ${AVERAGE.deep}`;
  if (s.view === "hold") return `hold ${s.graph} ${s.way}: ${s.held.length}, ${s.held.join(" ")}`;
  return `jobs: ${s.rows} rows`;
}
