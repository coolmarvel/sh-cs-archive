// BFS 애니메이션의 프레임 생성기 (DSA-001, CASE-007, CASE-032, CASE-033).
// 알고리즘을 실제로 돌리며 단계마다 스냅샷을 push 한다. 자바로 치면 BFS 메서드 안에 "지금 상태를 복사해 리스트에 add" 를
// 끼워 넣은 것과 같다. 코드 패널의 줄 번호는 아래 CODE 배열(1부터)과 맞춘다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type BfsScenario = "basic" | "late" | "grid";

/** 표시를 큐에 넣을 때 하는 정석 코드 (기본, 미로 시나리오) */
export const CODE: readonly string[] = [
  "void bfs(List<List<Integer>> adj, int s) {",
  "  ArrayDeque<Integer> queue = new ArrayDeque<>();",
  "  marked[s] = true;",
  "  queue.offer(s);",
  "  while (!queue.isEmpty()) {",
  "    int v = queue.poll();",
  "    for (int w : adj.get(v)) {",
  "      if (!marked[w]) {",
  "        marked[w] = true;",
  "        edgeTo[w] = v;",
  "        distTo[w] = distTo[v] + 1;",
  "        queue.offer(w);",
  "      }",
  "    }",
  "  }",
  "}",
];

/** 꺼낼 때 표시하는 코드 (흔한 실수). 레슨 본문의 실수 버전과 같다 */
export const LATE_CODE: readonly string[] = [
  "void bfs(List<List<Integer>> adj, int s) {",
  "  ArrayDeque<Integer> queue = new ArrayDeque<>();",
  "  queue.offer(s);",
  "  while (!queue.isEmpty()) {",
  "    int v = queue.poll();",
  "    marked[v] = true;",
  "    for (int w : adj.get(v)) {",
  "      if (!marked[w]) queue.offer(w);",
  "    }",
  "  }",
  "}",
];

/* ---------- 그래프 ---------- */

export const NAMES = ["A", "B", "C", "D", "E"] as const;
/** 간선 A-B, A-C, B-D, C-D, D-E. 인접 목록은 이름 순서 */
export const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
];

export function adjacency(n: number, edges: readonly (readonly [number, number])[]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  for (const list of adj) list.sort((x, y) => x - y);
  return adj;
}

/* ---------- 미로 ---------- */

/** 미로: S 시작, G 목표, # 벽. 칸 번호 = 행 * 열 수 + 열 */
export const MAZE: readonly string[] = ["S...#", ".##.#", ".#...", "...#G"];
export const GRID_ROWS = MAZE.length;
export const GRID_COLS = MAZE[0].length;
/** 이웃 순서: 위, 아래, 왼쪽, 오른쪽 */
const DIRS: readonly (readonly [number, number])[] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export const isWall = (cell: number) =>
  MAZE[Math.floor(cell / GRID_COLS)][cell % GRID_COLS] === "#";
const find = (ch: string) => {
  for (let r = 0; r < GRID_ROWS; r++) {
    const c = MAZE[r].indexOf(ch);
    if (c >= 0) return r * GRID_COLS + c;
  }
  throw new Error(ch);
};
export const GRID_START = find("S");
export const GRID_GOAL = find("G");

export function gridAdjacency(): number[][] {
  const adj: number[][] = [];
  for (let cell = 0; cell < GRID_ROWS * GRID_COLS; cell++) {
    const r = Math.floor(cell / GRID_COLS);
    const c = cell % GRID_COLS;
    adj.push(
      isWall(cell)
        ? []
        : DIRS.map(([dr, dc]) => [r + dr, c + dc] as const)
            .filter(([y, x]) => y >= 0 && y < GRID_ROWS && x >= 0 && x < GRID_COLS)
            .map(([y, x]) => y * GRID_COLS + x)
            .filter((n) => !isWall(n)),
    );
  }
  return adj;
}

export const cellName = (cell: number) => `${Math.floor(cell / GRID_COLS)},${cell % GRID_COLS}`;

/* ---------- 상태 ---------- */

export type BfsEvent = "init" | "poll" | "again" | "skip" | "offer" | "layer" | "path" | "done";

export interface BfsState {
  scenario: BfsScenario;
  marked: boolean[];
  dist: (number | null)[];
  edgeTo: (number | null)[];
  /** 큐 내용 (맨 앞이 0번) */
  queue: number[];
  /** 지금 꺼내 처리하는 정점 */
  current: number | null;
  /** 지금 보는 이웃 */
  checking: number | null;
  /** 이미 꺼내 처리를 끝낸 정점 */
  finished: boolean[];
  /** 꺼내 처리한 순서 (버린 것은 빼고) */
  order: number[];
  /** offer 를 부른 횟수 */
  offers: number;
  /** 이번 단계에 큐에 새로 들어간 정점 */
  added: number[];
  /** 미로의 최단 경로 (G 에서 S 로 거꾸로 따라간 뒤 뒤집은 것) */
  path: number[] | null;
  event: BfsEvent;
}

const TEXT = {
  ko: {
    init: (s: string) => `시작 정점 ${s} 에 방문 표시를 하고(거리 0) 큐에 넣는다`,
    initLate: (s: string) => `시작 정점 ${s} 를 큐에 넣는다. 이 코드는 꺼낼 때 방문 표시를 한다`,
    poll: (v: string, d: number, adj: string) =>
      `큐 맨 앞에서 ${v} 를 꺼낸다(거리 ${d}). 이웃을 인접 목록 순서(${adj})대로 본다`,
    pollLate: (v: string, adj: string) =>
      `${v} 를 꺼낸다. 아직 표시가 없으니 지금 표시하고 이웃(${adj})을 본다`,
    skip: (w: string) => `이웃 ${w} 는 이미 방문 표시가 있다. 건너뛴다`,
    offer: (w: string, d: number, v: string) =>
      `이웃 ${w} 는 처음 본다. 지금 표시하고 거리 ${d}(${v} 의 거리 + 1), edgeTo[${w}] = ${v} 로 적고 큐 뒤에 넣는다`,
    offerLate: (w: string) => `이웃 ${w} 는 표시가 없어 큐에 넣는다`,
    offerDup: (w: string) =>
      `이웃 ${w} 는 이미 큐에 있지만 아직 표시가 없어서 또 들어간다. 꺼낼 때 표시하면 생기는 일이다`,
    again: (v: string, adj: string) =>
      `${v} 를 또 꺼냈다. 이미 표시가 있지만 이 코드는 확인하지 않으니 이웃(${adj})을 처음부터 다시 훑는다`,
    done: (order: string) =>
      `큐가 비었다. 꺼낸 순서 ${order} 가 BFS 방문 순서이고, 거리는 A 에서 지나는 간선 수의 최솟값이다`,
    doneLate: (order: string, offers: number, n: number) =>
      `큐가 비었다. 꺼낸 순서는 ${order}. 정점 ${n}개를 ${offers}번 꺼냈다. 중복은 뒤로 갈수록 번지고, 간선이 많은 그래프에서는 큐가 정점 수보다 훨씬 길어진다`,
    gridInit: (s: string) =>
      `S(${s}) 에 표시하고 거리 0 으로 큐에 넣는다. 벽(#)은 정점이 아니다. 이웃은 위, 아래, 왼쪽, 오른쪽 순서`,
    gridPoll: (v: string, d: number, added: string) =>
      added
        ? `꺼낸 칸 (${v}), 거리 ${d}. 처음 본 이웃 ${added}: 표시하고 거리 ${d + 1}, 큐 뒤에 넣는다`
        : `꺼낸 칸 (${v}), 거리 ${d}. 이웃이 모두 표시되어 있어 넣을 칸이 없다`,
    gridPath: (d: number, path: string) =>
      `G 의 거리는 ${d}. edgeTo 를 G 에서 거꾸로 따라가면 S 까지의 최단 경로 하나가 나온다: ${path}`,
    gridDone: (n: number) =>
      `큐가 비었다. 벽이 아닌 칸 ${n}개가 모두 한 번씩 큐를 지났다. 숫자는 S 에서 그 칸까지 가장 적은 걸음 수다`,
  },
  en: {
    init: (s: string) => `Mark the start vertex ${s} (distance 0) and add it to the queue`,
    initLate: (s: string) =>
      `Add the start vertex ${s} to the queue. This code marks a vertex when it is taken out`,
    poll: (v: string, d: number, adj: string) =>
      `Take ${v} from the front of the queue (distance ${d}). Look at its neighbors in adjacency-list order (${adj})`,
    pollLate: (v: string, adj: string) =>
      `Take out ${v}. It is not marked yet, so mark it now and look at its neighbors (${adj})`,
    skip: (w: string) => `Neighbor ${w} is already marked. Skip it`,
    offer: (w: string, d: number, v: string) =>
      `Neighbor ${w} is new. Mark it now, set distance ${d} (${v}'s distance + 1) and edgeTo[${w}] = ${v}, and add it to the back of the queue`,
    offerLate: (w: string) => `Neighbor ${w} is not marked, so it goes into the queue`,
    offerDup: (w: string) =>
      `Neighbor ${w} is already in the queue but not marked yet, so it goes in again. This is what marking on removal does`,
    again: (v: string, adj: string) =>
      `${v} comes out again. It is already marked, but this code never checks, so it scans its neighbors (${adj}) all over again`,
    done: (order: string) =>
      `The queue is empty. The removal order ${order} is the BFS order, and each distance is the fewest edges from A`,
    doneLate: (order: string, offers: number, n: number) =>
      `The queue is empty. Removal order: ${order}. ${n} vertices came out ${offers} times. Duplicates spread as the search goes on, and in a graph with many edges the queue grows far longer than the number of vertices`,
    gridInit: (s: string) =>
      `Mark S (${s}) with distance 0 and add it to the queue. Walls (#) are not vertices. Neighbors are tried up, down, left, right`,
    gridPoll: (v: string, d: number, added: string) =>
      added
        ? `Take out (${v}) (distance ${d}). Its new neighbors ${added} get distance ${d + 1} and join the queue`
        : `Take out (${v}) (distance ${d}). All its neighbors are already marked; nothing to add`,
    gridPath: (d: number, path: string) =>
      `G is at distance ${d}. Following edgeTo backwards from G gives one shortest path from S: ${path}`,
    gridDone: (n: number) =>
      `The queue is empty. All ${n} open cells passed through the queue exactly once. Each number is the fewest steps from S`,
  },
} as const;

export function bfsFrames(scenario: BfsScenario, locale: Locale): Frame<BfsState>[] {
  const t = TEXT[locale];
  const grid = scenario === "grid";
  const adj = grid ? gridAdjacency() : adjacency(NAMES.length, EDGES);
  const n = adj.length;
  const name = (v: number) => (grid ? cellName(v) : NAMES[v]);
  const s = grid ? GRID_START : 0;

  const st: BfsState = {
    scenario,
    marked: Array(n).fill(false),
    dist: Array(n).fill(null),
    edgeTo: Array(n).fill(null),
    queue: [],
    current: null,
    checking: null,
    finished: Array(n).fill(false),
    order: [],
    offers: 0,
    added: [],
    path: null,
    event: "init",
  };
  const frames: Frame<BfsState>[] = [];
  const push = (event: BfsEvent, caption: string, line?: number) => {
    st.event = event;
    frames.push({
      state: {
        ...st,
        marked: [...st.marked],
        dist: [...st.dist],
        edgeTo: [...st.edgeTo],
        queue: [...st.queue],
        finished: [...st.finished],
        order: [...st.order],
        added: [...st.added],
        path: st.path ? [...st.path] : null,
      },
      caption,
      line,
    });
    st.added = [];
  };
  const offer = (w: number) => {
    st.queue.push(w);
    st.offers++;
    st.added.push(w);
  };

  if (scenario === "late") {
    offer(s);
    push("init", t.initLate(name(s)), 3);
    while (st.queue.length > 0) {
      const v = st.queue.shift()!;
      st.current = v;
      st.checking = null;
      const again = st.marked[v];
      st.marked[v] = true;
      st.order.push(v);
      push(
        again ? "again" : "poll",
        again
          ? t.again(name(v), adj[v].map(name).join(", "))
          : t.pollLate(name(v), adj[v].map(name).join(", ")),
        6,
      );
      for (const w of adj[v]) {
        st.checking = w;
        if (st.marked[w]) {
          push("skip", t.skip(name(w)), 8);
          continue;
        }
        const dup = st.queue.includes(w);
        offer(w);
        push("offer", dup ? t.offerDup(name(w)) : t.offerLate(name(w)), 8);
      }
      st.finished[v] = true;
      st.checking = null;
    }
    st.current = null;
    push("done", t.doneLate(st.order.map(name).join(", "), st.offers, n), 11);
    return frames;
  }

  st.marked[s] = true;
  st.dist[s] = 0;
  offer(s);
  push("init", grid ? t.gridInit(name(s)) : t.init(name(s)), 4);
  while (st.queue.length > 0) {
    const v = st.queue.shift()!;
    st.current = v;
    st.checking = null;
    st.order.push(v);
    if (!grid) push("poll", t.poll(name(v), st.dist[v]!, adj[v].map(name).join(", ")), 6);
    for (const w of adj[v]) {
      if (!grid) st.checking = w;
      if (st.marked[w]) {
        if (!grid) push("skip", t.skip(name(w)), 8);
        continue;
      }
      st.marked[w] = true;
      st.dist[w] = st.dist[v]! + 1;
      st.edgeTo[w] = v;
      offer(w);
      if (!grid) push("offer", t.offer(name(w), st.dist[w]!, name(v)), 12);
    }
    if (grid) {
      // 미로는 칸이 많아 꺼낼 때마다 한 단계로 묶는다(이웃 넣기까지)
      const added = st.added.map((w) => `(${name(w)})`).join(", ");
      push("layer", t.gridPoll(name(v), st.dist[v]!, added), st.added.length ? 12 : 7);
    }
    st.finished[v] = true;
    st.checking = null;
  }
  st.current = null;
  if (grid) {
    const path: number[] = [];
    for (let x: number | null = GRID_GOAL; x !== null; x = st.edgeTo[x]) path.push(x);
    path.reverse();
    st.path = path;
    push("path", t.gridPath(st.dist[GRID_GOAL]!, path.map((c) => `(${name(c)})`).join(" -> ")));
    const open = st.marked.filter(Boolean).length;
    push("done", t.gridDone(open), 16);
    return frames;
  }
  push("done", t.done(st.order.map(name).join(", ")), 16);
  return frames;
}
