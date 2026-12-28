// A* (DSA-003). 같은 판을 사방으로 번지며 찾기, 남은 어림을 더해 찾기, 어림이 실제보다 클 때 틀리는 것을 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { around, at, read, type Cell } from "../bfs-on-a-grid/grid";
import type { Id } from "../graph-dots-and-lines/graph";
import type { Roads } from "../weighted-paths/roads";

/** 빈칸 마흔두 개. 가운데 위에서 벽이 내려온다 */
export const FIELD = read(["....#....", "....#....", "....#....", ".........", "........."]);
export const START: Cell = "1,2";
export const GOAL: Cell = "7,2";

/** 벽이 없는 셈 치고 가로와 세로로 센 걸음 */
export function guess(x: Cell, goal = GOAL): number {
  const [c, r] = at(x);
  const [gc, gr] = at(goal);
  return Math.abs(c - gc) + Math.abs(r - gr);
}

export interface Walk {
  /** 확정한 칸. 확정한 차례다 */
  settled: readonly Cell[];
  /** 적어 둔 걸음 */
  steps: Readonly<Record<Cell, number>>;
  from: Readonly<Record<Cell, Cell>>;
}

/**
 * 가장 작은 것부터 확정하며 도착 칸을 확정할 때까지 간다.
 * 어림을 쓰면 걸음 + 어림, 쓰지 않으면 걸음만 본다. 합이 같으면 도착에 가까운 칸, 그다음은 먼저 넣은 칸이다.
 */
export function walk(useGuess: boolean): Walk[] {
  const steps: Record<Cell, number> = { [START]: 0 };
  const from: Record<Cell, Cell> = {};
  let queue = [{ x: START, sum: useGuess ? guess(START) : 0, near: 0, no: 0 }];
  let no = 1;
  const settled: Cell[] = [];
  const all: Walk[] = [{ settled: [], steps: { ...steps }, from: {} }];
  while (queue.length) {
    queue = queue.sort((a, b) => a.sum - b.sum || a.near - b.near || a.no - b.no);
    const { x } = queue.shift()!;
    if (settled.includes(x)) continue;
    settled.push(x);
    if (x !== GOAL)
      for (const y of around(FIELD, x)) {
        const next = steps[x] + 1;
        if (y in steps && steps[y] <= next) continue;
        steps[y] = next;
        from[y] = x;
        const near = useGuess ? guess(y) : 0;
        queue.push({ x: y, sum: next + near, near, no: no++ });
      }
    all.push({ settled: [...settled], steps: { ...steps }, from: { ...from } });
    if (x === GOAL) break;
  }
  return all;
}

export const FLOOD = walk(false);
export const AIMED = walk(true);

/** 세 곳. X 의 어림을 실제 1 보다 크게 5 로 잡았다 */
export const THREE: Roads = {
  dots: ["S", "X", "E"],
  roads: [
    ["S", "X", 1],
    ["X", "E", 1],
    ["S", "E", 3],
  ],
};
export const WRONG_GUESS: Readonly<Record<Id, number>> = { S: 2, X: 5, E: 0 };

export interface AStarState {
  view: "flood" | "aimed" | "wrong";
  walk: Walk;
  /** 앞 단계까지 확정한 수. 이번에 확정한 것을 가려낸다 */
  before: number;
  /** 되짚은 길 */
  path: readonly Cell[];
  /** 셋째 시나리오에서 확정한 곳과 값을 아는 곳 */
  known: readonly Id[];
  done: readonly Id[];
  /** 놓친 더 짧은 길 */
  missed: boolean;
}

export function trace(w: Walk): Cell[] {
  const path = [GOAL];
  while (path[0] !== START) path.unshift(w.from[path[0]]);
  return path;
}

/** 걸음이 n 이하인 칸을 모두 확정한 때 */
export const floodTo = (n: number) =>
  FLOOD.findLastIndex((w) => w.settled.every((x) => w.steps[x] <= n));

export function scenarios(locale: Locale): Scenario<AStarState>[] {
  const ko = locale === "ko";
  const none: AStarState = {
    view: "wrong",
    walk: AIMED[0],
    before: 0,
    path: [],
    known: ["S"],
    done: [],
    missed: false,
  };
  const run = (
    view: "flood" | "aimed",
    to: number,
    before: number,
    caption: string,
  ): Frame<AStarState> => {
    const w = (view === "flood" ? FLOOD : AIMED)[to];
    return {
      state: {
        ...none,
        view,
        walk: w,
        before,
        path: w.settled.includes(GOAL) ? trace(w) : [],
      },
      caption,
    };
  };
  const wrong = (part: Partial<AStarState>, caption: string): Frame<AStarState> => ({
    state: { ...none, ...part },
    caption,
  });
  const [two, four, six] = [2, 4, 6].map(floodTo);
  const end = FLOOD.length - 1;
  return [
    {
      label: ko ? "사방으로 번지면" : "Spreading all around",
      frames: [
        run(
          "flood",
          0,
          0,
          ko
            ? "출발 S 에서 도착 G 까지 갑니다. 한 걸음은 모두 1 이고, 어두운 칸은 벽입니다."
            : "We go from S to G. Every step costs 1, and the dark cells are a wall.",
        ),
        run(
          "flood",
          two,
          0,
          ko
            ? "가장 가까운 칸부터 확정합니다. 두 걸음 안의 칸을 모두 확정했습니다."
            : "The closest cells are settled first. Here is everything within two steps.",
        ),
        run(
          "flood",
          four,
          two,
          ko
            ? "네 걸음까지입니다. 도착과 반대쪽으로도 똑같이 번집니다."
            : "Four steps. It spreads just as much on the side away from the goal.",
        ),
        run(
          "flood",
          six,
          four,
          ko ? "여섯 걸음까지 왔습니다." : "Now everything within six steps is settled.",
        ),
        run(
          "flood",
          end,
          six,
          ko
            ? `여덟 걸음에 닿았습니다. 빈칸 마흔두 개 가운데 ${FLOOD[end].settled.length}개를 확정했습니다.`
            : `We arrive in eight steps, with ${FLOOD[end].settled.length} of the 42 open cells settled.`,
        ),
      ],
    },
    {
      label: ko ? "남은 어림을 더하면" : "Adding a guess",
      frames: [
        run(
          "aimed",
          0,
          0,
          ko
            ? "이번에는 지나온 걸음에 남은 어림을 더해 적습니다. 벽이 없다면 6걸음이니 0 + 6 = 6 입니다."
            : "Now each cell gets steps so far plus a guess of the rest. With no wall: 0 + 6 = 6.",
        ),
        run(
          "aimed",
          3,
          0,
          ko
            ? "합이 가장 작은 칸부터 확정합니다. 도착 쪽으로 나란히 세 칸을 확정했고, 합은 6 그대로입니다."
            : "The smallest sum goes first. Three cells in a row toward the goal are settled, and the sum stays 6.",
        ),
        run(
          "aimed",
          5,
          3,
          ko
            ? "벽입니다. 이제 8 이 가장 작습니다. 합이 같으면 도착에 가까운 칸부터 봅니다."
            : "A wall. Now 8 is the smallest. Among equal sums, the cell nearer the goal goes first.",
        ),
        run(
          "aimed",
          7,
          5,
          ko
            ? "벽 아래를 지났습니다. 8 인 칸만 따라가고 10 인 칸은 건드리지 않습니다."
            : "We pass below the wall, following the 8s. The cells with a 10 are left alone.",
        ),
        run(
          "aimed",
          AIMED.length - 1,
          7,
          ko
            ? `똑같이 여덟 걸음입니다. 그런데 확정한 칸은 ${AIMED[AIMED.length - 1].settled.length}개뿐입니다.`
            : `Eight steps, the same as before. But only ${AIMED[AIMED.length - 1].settled.length} cells were settled.`,
        ),
      ],
    },
    {
      label: ko ? "어림이 지나치면" : "Guessing too high",
      frames: [
        wrong(
          { known: ["S"] },
          ko
            ? "S 에서 E 로 갑니다. X 에서 E 까지는 1 인데, 남은 어림을 5 로 잘못 잡았다고 합시다."
            : "We go from S to E. From X to E is 1, but suppose the guess at X says 5.",
        ),
        wrong(
          { known: ["S", "X", "E"], done: ["S"] },
          ko
            ? "S 를 확정했습니다. X 의 합은 1 + 5 = 6 이고, E 의 합은 3 + 0 = 3 입니다."
            : "S is settled. The sum at X is 1 + 5 = 6, and the sum at E is 3 + 0 = 3.",
        ),
        wrong(
          { known: ["S", "X", "E"], done: ["S", "E"] },
          ko
            ? "더 작은 E 를 확정하고 끝냅니다. 답은 3 입니다."
            : "E is smaller, so we settle it and stop. The answer is 3.",
        ),
        wrong(
          { known: ["S", "X", "E"], done: ["S", "E"], missed: true },
          ko
            ? "X 를 거치면 1 + 1 = 2 입니다. 어림이 실제보다 커서 더 싼 경로를 놓쳤습니다."
            : "Through X it is 1 + 1 = 2. A guess above the truth made us miss the cheaper path.",
        ),
      ],
    },
  ];
}

export function describe(s: AStarState): string {
  if (s.view === "wrong")
    return [
      "wrong guess: S to X 1, X to E 1, S to E 3",
      `known ${s.known.join(" ")}`,
      `settled ${s.done.join(" ") || "none"}`,
      ...(s.missed ? ["the way through X costs 2"] : []),
    ].join("; ");
  const parts = [`${s.view}: ${s.walk.settled.length} cells settled`];
  parts.push(`last ${s.walk.settled.at(-1) ?? "none"}`);
  if (s.path.length) parts.push(`path ${s.path.join(" ")}`);
  return parts.join("; ");
}
