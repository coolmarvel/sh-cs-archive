// 미로와 격자 (DSA-001). 칸이 점이고 옆 칸이 이웃이다. 물이 번지듯 거리를 적고, 하나씩 작아지는 칸을 따라 되돌아온다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { around, cells, read, spread, stepDown, type Cell } from "./grid";

export const MAZE = read([
  //0123456
  "....#..", // 0
  "##.##.#", // 1
  ".......", // 2
  ".###.#.", // 3
  ".....#.", // 4
]);
export const START: Cell = "0,0";
export const EXIT: Cell = "6,4";
export const DIST = spread(MAZE, [START]).dist;
export const BACK = stepDown(MAZE, DIST, EXIT);
export const LENGTH = DIST.get(EXIT)!;
/** 이웃을 보이는 칸 */
export const HUB: Cell = "2,2";

export interface MazeState {
  view: "cells" | "spread" | "path";
  /** 이웃을 보는 칸 */
  at: Cell | null;
  near: readonly Cell[];
  /** 이 거리까지 적었다. -1 이면 아직 아무것도 없다 */
  reach: number;
  /** 되돌아온 칸들. 도착 칸이 먼저 */
  path: readonly Cell[];
}

/** 거리가 꼭 d 인 칸 */
export const ring = (d: number) => cells(MAZE).filter((x) => DIST.get(x) === d);

export function scenarios(locale: Locale): Scenario<MazeState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<MazeState>, caption: string): Frame<MazeState> => ({
    state: { view: "cells", at: null, near: [], reach: -1, path: [], ...s },
    caption,
  });
  const wave = (reach: number, caption: string) => f({ view: "spread", reach }, caption);
  const back = (n: number, caption: string) =>
    f({ view: "path", reach: LENGTH, path: BACK.slice(0, n) }, caption);
  return [
    {
      label: ko ? "칸과 이웃" : "Cells, neighbors",
      frames: [
        f(
          {},
          ko
            ? "벽이 있는 방입니다. S 에서 E 까지 가려 합니다. 한 번에 한 칸씩, 네 방향으로 갑니다."
            : "A room with walls. We want to get from S to E, one cell at a time, in four directions.",
        ),
        f(
          { at: HUB, near: around(MAZE, HUB) },
          ko
            ? "칸 하나를 점으로 보면, 막히지 않은 옆 칸이 이웃입니다. 이 칸은 이웃이 셋입니다."
            : "Think of a cell as a dot. The free cells next to it are its neighbors. This one has three.",
        ),
        f(
          { at: START, near: around(MAZE, START) },
          ko
            ? "구석의 S 는 이웃이 하나뿐입니다. 벽과 판 밖은 이웃이 아닙니다."
            : "S sits in a corner and has just one neighbor. Walls and the outside do not count.",
        ),
        f(
          { at: EXIT, near: around(MAZE, EXIT) },
          ko
            ? "선은 따로 적어 두지 않습니다. 그때그때 옆 칸을 살피면 이웃이 나옵니다."
            : "The lines need not be stored. Looking at the cells next door gives the neighbors.",
        ),
      ],
    },
    {
      label: ko ? "번지기" : "Spreading",
      frames: [
        wave(
          0,
          ko
            ? "S 에 0 을 적습니다. 숫자는 S 에서 몇 걸음인지를 나타냅니다."
            : "Write 0 on S. The number says how many steps a cell is away from S.",
        ),
        wave(
          2,
          ko
            ? "한 겹씩 번집니다. 두 걸음까지는 외길입니다."
            : "It spreads ring by ring. For the first two steps there is only one way.",
        ),
        wave(
          4,
          ko
            ? "세 걸음에서 길이 갈라집니다. 위쪽 막다른 칸도 똑같이 번집니다."
            : "At three steps the way splits. The dead end at the top gets its number just the same.",
        ),
        wave(
          6,
          ko
            ? "여섯 걸음입니다. 왼쪽과 오른쪽으로 동시에 번져 나갑니다."
            : "Six steps. It is spreading to the left and to the right at the same time.",
        ),
        wave(
          8,
          ko
            ? "여덟 걸음입니다. E 는 아직 비어 있으니 여덟 걸음 안에는 갈 수 없습니다."
            : "Eight steps. E is still empty, so nobody can get there in eight steps.",
        ),
        wave(
          LENGTH,
          ko
            ? "E 에 10 이 적혔습니다. 열 걸음이 가장 짧습니다."
            : "E gets the number 10. Ten steps is the shortest way.",
        ),
      ],
    },
    {
      label: ko ? "길 찾기" : "Finding the way",
      frames: [
        back(
          1,
          ko
            ? "이제 E 에서 거꾸로 옵니다. 10 옆에는 반드시 9 가 있습니다."
            : "Now go back from E. Next to a 10 there has to be a 9.",
        ),
        back(
          3,
          ko
            ? "9, 8 로 하나씩 작은 칸을 따라갑니다. 온 곳을 따로 적지 않아도 됩니다."
            : "Follow the numbers down by one: 9, 8. No notes about where we came from are needed.",
        ),
        back(
          7,
          ko
            ? "7, 6, 5, 4 로 이어집니다. 4 까지 오면 나머지는 외길입니다."
            : "On through 7, 6, 5 and 4. From the 4 on there is only one way.",
        ),
        back(
          LENGTH + 1,
          ko
            ? "0 에 닿으면 S 입니다. 거꾸로 읽으면 S 에서 E 까지 열 걸음입니다."
            : "The 0 is S. Read it the other way around, and you have the ten steps from S to E.",
        ),
      ],
    },
  ];
}

export function describe(s: MazeState): string {
  if (s.view === "cells")
    return s.at
      ? `cell ${s.at} has neighbors ${s.near.join(" and ")}`
      : `maze from ${START} to ${EXIT}`;
  if (s.view === "spread")
    return `numbers up to ${s.reach}: newest on ${ring(s.reach).join(" and ")}`;
  return `back from ${EXIT}: ${s.path.map((x) => `${DIST.get(x)}`).join(" ")}`;
}
