// 작은 것부터 표 채우기 (DSA-008). 계단의 표를 왼쪽부터 채우기, 두 수만 들고 가기, 바둑판 길에서 채우는 차례가 틀렸을 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TOP, ways } from "../repeated-subproblems/stairs";

export type Spot = readonly [number, number];
export type Grid = readonly (readonly (number | null)[])[];

export type TableState =
  | {
      view: "row";
      /** 채운 칸의 수 */
      filled: number;
      /** 이번에 채운 칸들과 그러려고 본 칸들(1부터) */
      wrote: readonly number[];
      read: readonly number[];
    }
  | {
      view: "pair";
      /** 들고 있는 두 칸 가운데 뒤의 것. 앞의 것은 hold - 1 */
      hold: number;
      /** 방금 더한 칸. 없으면 0 */
      fresh: number;
    }
  | {
      view: "old";
      /** 다시 보지 않는 칸 */
      unused: readonly number[];
    }
  | {
      view: "grid";
      cells: Grid;
      wrote: readonly Spot[];
      read: readonly Spot[];
      wrong: boolean;
    };

export const ROWS = 3;
export const COLS = 4;

/** 바둑판 길: 오른쪽이나 아래로만 갈 때 각 칸까지 가는 방법의 수. 줄의 차례대로 채우고, 빈칸은 0 으로 읽는다 */
export function fillGrid(rowOrder: readonly number[], upTo = Infinity): (number | null)[][] {
  const cells: (number | null)[][] = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => (r === 0 || c === 0 ? 1 : null)),
  );
  let left = upTo;
  for (const r of rowOrder)
    for (let c = 1; c < COLS; c++) {
      if (r === 0) continue;
      if (left-- <= 0) return cells;
      cells[r][c] = (cells[r - 1][c] ?? 0) + (cells[r][c - 1] ?? 0);
    }
  return cells;
}

/** 두 수만 들고 끝까지 가기 */
export function withTwoNumbers(n: number): number {
  let [before, now] = [1, 2];
  for (let i = 2; i < n; i++) [before, now] = [now, before + now];
  return n === 1 ? before : now;
}

/** 맨 윗줄과 맨 왼쪽 줄 */
const EDGE: readonly Spot[] = [
  ...Array.from({ length: COLS }, (_, c) => [0, c] as const),
  ...Array.from({ length: ROWS - 1 }, (_, r) => [r + 1, 0] as const),
];
const EMPTY: Grid = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));

export function scenarios(locale: Locale): Scenario<TableState>[] {
  const ko = locale === "ko";
  const f = (state: TableState, caption: string): Frame<TableState> => ({ state, caption });
  const row = (filled: number, wrote: number[], read: number[] = []): TableState => ({
    view: "row",
    filled,
    wrote,
    read,
  });
  const pair = (hold: number, fresh: number): TableState => ({ view: "pair", hold, fresh });
  const grid = (
    cells: Grid,
    wrote: readonly Spot[] = [],
    read: Spot[] = [],
    wrong = false,
  ): TableState => ({ view: "grid", cells, wrote, read, wrong });
  return [
    {
      label: ko ? "작은 것부터 채우기" : "Smallest first",
      frames: [
        f(
          row(0, []),
          ko
            ? "빈칸 여섯을 늘어놓습니다. 칸마다 그 계단까지 오르는 방법의 수를 적을 것입니다."
            : "Six empty cells in a row. Each will hold the number of ways to get to that stair.",
        ),
        f(
          row(2, [1, 2]),
          ko
            ? "1칸은 1, 2칸은 2 입니다. 바로 아는 답을 먼저 적습니다."
            : "Stair 1 has 1 way and stair 2 has 2. We write the answers we know first.",
        ),
        f(
          row(3, [3], [1, 2]),
          ko
            ? "3칸은 바로 앞의 두 칸을 더합니다. 1 + 2 = 3 입니다."
            : "Stair 3 adds up the two cells just before it. 1 + 2 = 3.",
        ),
        f(
          row(4, [4], [2, 3]),
          ko
            ? "4칸은 2 + 3 = 5 입니다. 필요한 답은 늘 왼쪽에 벌써 적혀 있습니다."
            : "Stair 4 is 2 + 3 = 5. The answers we need are always on the left, already written.",
        ),
        f(row(5, [5], [3, 4]), ko ? "5칸은 3 + 5 = 8 입니다." : "Stair 5 is 3 + 5 = 8."),
        f(
          row(6, [6], [4, 5]),
          ko
            ? "6칸은 5 + 8 = 13 입니다. 묻고 기다리는 일 없이 네 번 더해 끝났습니다."
            : "Stair 6 is 5 + 8 = 13. Four additions, and nothing had to ask or wait.",
        ),
      ],
    },
    {
      label: ko ? "두 수만 들고" : "Holding two numbers",
      frames: [
        f(
          { view: "old", unused: [1, 2, 3] },
          ko
            ? "6칸을 채울 때 본 것은 바로 앞 두 칸뿐입니다. 흐린 칸은 다시 볼 일이 없습니다."
            : "Filling stair 6 took only the two cells before it. The faded ones are never read again.",
        ),
        f(
          pair(2, 0),
          ko
            ? "그러면 표 대신 두 수만 듭니다. 1칸의 답 1 과 2칸의 답 2 로 시작합니다."
            : "So we hold two numbers and no table. We start with 1 for stair 1 and 2 for stair 2.",
        ),
        f(
          pair(2, 3),
          ko ? "둘을 더한 3 이 3칸의 답입니다." : "Together they make 3, the answer for stair 3.",
        ),
        f(
          pair(3, 4),
          ko
            ? "맨 앞의 1 은 버리고 한 자리씩 당깁니다. 2 와 3 을 더해 4칸의 답 5 를 얻습니다."
            : "We drop the 1 and shift the others over. 2 and 3 make 5, the answer for stair 4.",
        ),
        f(
          pair(4, 5),
          ko ? "또 당기고 더합니다. 3 + 5 = 8 입니다." : "Shift and add again. 3 + 5 = 8.",
        ),
        f(
          pair(5, 6),
          ko
            ? "5 + 8 = 13 입니다. 계단이 만 칸이어도 들고 있는 수는 둘입니다."
            : "5 + 8 = 13. With ten thousand stairs, we would still hold only two numbers.",
        ),
      ],
    },
    {
      label: ko ? "차례가 틀리면" : "The wrong order",
      frames: [
        f(
          grid(EMPTY),
          ko
            ? "바둑판 길을 오른쪽이나 아래로만 갑니다. 왼쪽 위에서 그 칸까지 가는 방법을 셉니다."
            : "On this grid we move only right or down. Each cell counts the ways from the top left.",
        ),
        f(
          grid(fillGrid([], 0), EDGE),
          ko
            ? "맨 윗줄과 맨 왼쪽 줄은 곧장 가는 한 가지뿐이라 모두 1 입니다."
            : "The top row and the left column can only be reached straight on, so they are all 1.",
        ),
        f(
          grid(
            fillGrid([1, 2], 1),
            [[1, 1]],
            [
              [0, 1],
              [1, 0],
            ],
          ),
          ko
            ? "나머지는 위 칸과 왼쪽 칸을 더합니다. 그러니 그 둘이 먼저 적혀 있어야 합니다."
            : "Every other cell adds the one above and the one to the left. Those two must come first.",
        ),
        f(
          grid(
            fillGrid([1, 2]),
            [[2, 3]],
            [
              [1, 3],
              [2, 2],
            ],
          ),
          ko
            ? "윗줄부터 왼쪽에서 오른쪽으로 가면 둘 다 늘 적혀 있습니다. 답은 4 + 6 = 10 입니다."
            : "Row by row, left to right, both are always there. The answer is 4 + 6 = 10.",
        ),
        f(
          grid(
            fillGrid([2], 3),
            [[2, 3]],
            [
              [1, 3],
              [2, 2],
            ],
            true,
          ),
          ko
            ? "맨 아랫줄부터 채우면 위 칸이 비어 있습니다. 빈칸을 0 으로 읽어 1 이라고 답합니다."
            : "Start from the bottom row and the cell above is empty. Read as 0, it gives 1.",
        ),
      ],
    },
  ];
}

export function describe(s: TableState): string {
  if (s.view === "row")
    return `${Array.from({ length: s.filled }, (_, i) => ways(i + 1)).join(" ") || "-"} | read ${s.read.join(",") || "-"}`;
  if (s.view === "pair")
    return `hold ${ways(s.hold - 1)} ${ways(s.hold)} | new ${s.fresh ? ways(s.fresh) : "-"}`;
  if (s.view === "old") return `never read again ${s.unused.join(",")} of ${TOP}`;
  return `${s.cells.map((r) => r.map((x) => x ?? "?").join(" ")).join(" / ")}${s.wrong ? " | wrong" : ""}`;
}
