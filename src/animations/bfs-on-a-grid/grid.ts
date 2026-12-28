// 격자를 도는 너비 우선 탐색 (DSA-001). 칸이 점이고, 위 아래 왼쪽 오른쪽의 막히지 않은 칸이 이웃이다.
// 칸은 "열,행" 으로 적는다. 왼쪽 위가 0,0 이다.
export type Cell = string;

export interface Grid {
  cols: number;
  rows: number;
  walls: ReadonlySet<Cell>;
}

export const cell = (c: number, r: number): Cell => `${c},${r}`;
export const at = (x: Cell) => x.split(",").map(Number) as [number, number];

/** 그림으로 적은 판을 읽는다. # 이 벽이다 */
export function read(rows: readonly string[]): Grid {
  return {
    cols: rows[0].length,
    rows: rows.length,
    walls: new Set(
      rows.flatMap((line, r) => [...line].flatMap((x, c) => (x === "#" ? [cell(c, r)] : []))),
    ),
  };
}

export const open = (cols: number, rows: number): Grid => ({ cols, rows, walls: new Set() });

export const cells = (g: Grid): Cell[] =>
  Array.from({ length: g.rows }, (_, r) => Array.from({ length: g.cols }, (_, c) => cell(c, r)))
    .flat()
    .filter((x) => !g.walls.has(x));

/** 위, 오른쪽, 아래, 왼쪽 차례 */
export const MOVES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

export function around(g: Grid, x: Cell): Cell[] {
  const [c, r] = at(x);
  return MOVES.map(([dc, dr]) => [c + dc, r + dr] as const)
    .filter(([a, b]) => a >= 0 && a < g.cols && b >= 0 && b < g.rows && !g.walls.has(cell(a, b)))
    .map(([a, b]) => cell(a, b));
}

export interface Spread {
  dist: ReadonlyMap<Cell, number>;
  /** 어느 출발점에서 번져 왔나 */
  owner: ReadonlyMap<Cell, Cell>;
  /** 꺼낸 칸의 수 */
  looked: number;
}

/** 출발점이 여럿이어도 된다. 모두 거리 0 으로 줄에 세우고 시작한다 */
export function spread(g: Grid, starts: readonly Cell[]): Spread {
  const dist = new Map<Cell, number>(starts.map((s) => [s, 0]));
  const owner = new Map<Cell, Cell>(starts.map((s) => [s, s]));
  const queue = [...starts];
  for (let i = 0; i < queue.length; i++) {
    const x = queue[i];
    for (const y of around(g, x))
      if (!dist.has(y)) {
        dist.set(y, dist.get(x)! + 1);
        owner.set(y, owner.get(x)!);
        queue.push(y);
      }
  }
  return { dist, owner, looked: queue.length };
}

/** 도착 칸에서 거리가 하나 작은 칸을 따라 되돌아온 길. 도착 칸이 먼저다 */
export function stepDown(g: Grid, dist: ReadonlyMap<Cell, number>, goal: Cell): Cell[] {
  const path = [goal];
  let d = dist.get(goal)!;
  while (d > 0) {
    path.push(around(g, path[path.length - 1]).find((x) => dist.get(x) === d - 1)!);
    d--;
  }
  return path;
}
