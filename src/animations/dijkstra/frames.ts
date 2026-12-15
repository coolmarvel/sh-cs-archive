// 다익스트라 애니메이션의 프레임 생성기 (DSA-003, CASE-050, CASE-051, CASE-052).
// BFS, DFS 레슨과 같은 다섯 정점 그래프에 무게를 붙이고(B-C 간선 하나 더), java.util.PriorityQueue 처럼
// 값 줄이기 없이 새 항목을 넣고 낡은 항목을 건너뛰는 버전을 실제로 돌리며 단계마다 기록한다.
// 자바로 치면 알고리즘 루프 안에서 상태 사본을 리스트에 add 하는 것과 같다. 코드 줄 번호는 1부터.
import { NAMES } from "@/animations/bfs/frames";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type DjScenario = "basic" | "bfsVs" | "negative";

/** [from, to, weight] */
export type WEdge = readonly [number, number, number];

/** 무게 그래프 (무방향): A-B 4, A-C 1, B-C 2, B-D 5, C-D 8, D-E 3 */
export const W_EDGES: readonly WEdge[] = [
  [0, 1, 4],
  [0, 2, 1],
  [1, 2, 2],
  [1, 3, 5],
  [2, 3, 8],
  [3, 4, 3],
];

/** 음수 간선 그래프 (방향): A->B 2, A->C 4, C->B -3, B->D 1 */
export const NEG_EDGES: readonly WEdge[] = [
  [0, 1, 2],
  [0, 2, 4],
  [2, 1, -3],
  [1, 3, 1],
];
export const NEG_N = 4;
/** 음수 간선 그래프의 실제 최단 거리 (벨만-포드로 구한 값) */
export const NEG_TRUTH: readonly number[] = [0, 1, 4, 2];

export const TARGET = 4;

export const LAZY_CODE: readonly string[] = [
  "distTo[s] = 0;",
  "pq.offer(new Entry(0, s));",
  "while (!pq.isEmpty()) {",
  "  Entry top = pq.poll();",
  "  int v = top.v();",
  "  if (top.dist() > distTo[v]) continue;",
  "  for (Edge e : adj.get(v)) {",
  "    int w = e.to();",
  "    int nd = distTo[v] + e.weight();",
  "    if (nd < distTo[w]) {",
  "      distTo[w] = nd;",
  "      edgeTo[w] = v;",
  "      pq.offer(new Entry(nd, w));",
  "    }",
  "  }",
  "}",
];

export const SETTLED_CODE: readonly string[] = [
  "distTo[s] = 0;",
  "pq.offer(new Entry(0, s));",
  "while (!pq.isEmpty()) {",
  "  int v = pq.poll().v();",
  "  if (settled[v]) continue;",
  "  settled[v] = true;",
  "  for (Edge e : adj.get(v)) {",
  "    int w = e.to();",
  "    if (settled[w]) continue;",
  "    int nd = distTo[v] + e.weight();",
  "    if (nd < distTo[w]) {",
  "      distTo[w] = nd;",
  "      edgeTo[w] = v;",
  "      pq.offer(new Entry(nd, w));",
  "    }",
  "  }",
  "}",
];

/** BFS 와 비교 시나리오의 코드: 같은 그래프의 BFS (무게를 보지 않는다) */
export const BFS_CODE: readonly string[] = [
  "queue.add(s); marked[s] = true;",
  "while (!queue.isEmpty()) {",
  "  int v = queue.remove();",
  "  for (Edge e : adj.get(v)) {",
  "    int w = e.to();",
  "    if (!marked[w]) {",
  "      marked[w] = true;",
  "      edgeTo[w] = v;",
  "      queue.add(w);",
  "    }",
  "  }",
  "}",
];

export const CODE: Record<DjScenario, readonly string[]> = {
  basic: LAZY_CODE,
  bfsVs: BFS_CODE,
  negative: SETTLED_CODE,
};

/** 큐 항목 [dist, v] */
export type Entry = readonly [number, number];

export type DjEvent =
  | "start"
  | "poll"
  | "stale"
  | "fix"
  | "keep"
  | "skip"
  | "bfs"
  | "bfsPath"
  | "why"
  | "tree"
  | "path"
  | "end";

export interface Relax {
  /** 방향 그래프면 캡션에 -> 로 쓴다 */
  directed: boolean;
  v: number;
  w: number;
  weight: number;
  nd: number;
  /** 고치기 전 distTo[w] (null 은 무한대) */
  old: number | null;
}

export interface DjState {
  scenario: DjScenario;
  event: DjEvent;
  n: number;
  dist: (number | null)[];
  edgeTo: (number | null)[];
  settled: boolean[];
  /** 꺼낼 순서(거리, 이름 순)로 정렬한 큐 */
  pq: Entry[];
  /** 이번 단계에 넣은 항목 */
  pushed: Entry | null;
  /** 이번 단계에 꺼낸 항목 */
  polled: Entry | null;
  current: number | null;
  neighbor: number | null;
  /** 이번 단계에 distTo, edgeTo 를 고친 정점 */
  changed: number | null;
  relax: Relax | null;
  /** 확정 순서 */
  order: number[];
  polls: number;
  stale: number;
  /** BFS 와 비교: BFS 나무와 지금 보이는 길 */
  bfsEdgeTo: (number | null)[] | null;
  showDijkstra: boolean;
  path: number[];
  /** 음수 간선: 끝에 보이는 실제 최단 거리 */
  truth: readonly number[] | null;
}

export function adjacencyW(
  n: number,
  edges: readonly WEdge[],
  directed: boolean,
): [number, number][][] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) {
    adj[a].push([b, w]);
    if (!directed) adj[b].push([a, w]);
  }
  for (const list of adj) list.sort((x, y) => x[0] - y[0]);
  return adj;
}

/** edgeTo 를 따라 s 에서 target 까지 (닿지 않거나 target 이 배열 밖이면 빈 배열).
 *  배열 밖 칸은 undefined 라 null 과 같게 보고, 정점 수보다 길면 고리로 보고 멈춘다 */
export function pathTo(edgeTo: readonly (number | null)[], target: number): number[] {
  if (target < 0 || target >= edgeTo.length) return [];
  const path: number[] = [];
  for (let x: number | null = target; x !== null; x = edgeTo[x] ?? null) {
    if (path.length >= edgeTo.length) return [];
    path.unshift(x);
  }
  return path[0] === 0 ? path : [];
}

/** 길의 무게 합 */
export function pathWeight(path: readonly number[], edges: readonly WEdge[]): number {
  let sum = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const e = edges.find(([x, y]) => (x === a && y === b) || (x === b && y === a))!;
    sum += e[2];
  }
  return sum;
}

const nm = (v: number) => NAMES[v];
const inf = (d: number | null) => (d === null ? "∞" : String(d));
const entry = ([d, v]: Entry) => `(${d}, ${nm(v)})`;

const TEXT = {
  ko: {
    start: {
      basic: "distTo[A] = 0, 나머지는 아직 모름(∞). 큐에 (0, A) 를 넣는다",
      negative: "방향 그래프, C->B 의 무게는 -3. 꺼낸 순간 확정하는 settled 버전을 돌린다",
    },
    poll: (e: Entry) => `${entry(e)} 를 꺼낸다. 큐에서 거리가 가장 작다. ${nm(e[1])} 확정`,
    stale: (e: Entry, d: number) =>
      `${entry(e)} 를 꺼냈지만 ${e[0]} > distTo[${nm(e[1])}] = ${d}. 낡은 항목이라 건너뛴다`,
    fix: (r: Relax, dv: number) =>
      `${nm(r.v)}${r.directed ? "->" : "-"}${nm(r.w)} ${r.weight}: ${dv} + ${r.weight} = ${r.nd} < ${inf(r.old)}. distTo[${nm(r.w)}] = ${r.nd}, edgeTo[${nm(r.w)}] = ${nm(r.v)}, 큐에 ${entry([r.nd, r.w])}`,
    keep: (r: Relax, dv: number) =>
      `${nm(r.v)}${r.directed ? "->" : "-"}${nm(r.w)} ${r.weight}: ${dv} + ${r.weight} = ${r.nd}, 지금 값 ${inf(r.old)} 보다 작지 않아 그대로`,
    skip: (r: Relax, dv: number) =>
      `${nm(r.v)}->${nm(r.w)} ${r.weight}: ${dv} + (${r.weight}) = ${r.nd} 이면 ${inf(r.old)} 보다 싸지만 ${nm(r.w)} 는 이미 확정. 고치지 않는다`,
    endBasic:
      "끝. 확정 순서 A C B D E, 거리 A 0, B 3, C 1, D 8, E 11. 낡은 항목 둘은 꺼내자마자 버렸다",
    endNegative:
      "끝. 이 버전의 답은 B 2, D 3. 실제 최단 거리는 B 1(A->C->B), D 2. 음수 간선이 있으면 꺼낸 순간 확정이 틀린다",
    vsStart:
      "같은 무게 그래프에서 E 까지의 두 길: 간선이 가장 적은 길(BFS)과 무게가 가장 작은 길(다익스트라)",
    vsBfs: "BFS 는 간선 수로 넓혀 간다. 나무: B, C 는 A 에서, D 는 B 에서, E 는 D 에서",
    vsBfsPath: "BFS 의 E 까지 길 A-B-D-E: 간선 3개, 무게 4 + 5 + 3 = 12",
    vsWhy:
      "B 는 A 를 꺼낼 때 A-B(4) 로 표시된다. 더 싼 A-C-B(1 + 2 = 3) 는 C 를 꺼낸 뒤에야 보이지만 B 는 이미 표시돼 있다",
    vsTree: "다익스트라의 최단 경로 트리: B 는 C 에서, C 는 A 에서, D 는 B 에서, E 는 D 에서",
    vsPath: "다익스트라의 E 까지 길 A-C-B-D-E: 간선 4개, 무게 1 + 2 + 5 + 3 = 11",
    vsEnd:
      "끝. 간선 3개에 무게 12, 간선 4개에 무게 11. 무게가 있으면 간선이 적은 길이 가장 싼 길은 아니다",
  },
  en: {
    start: {
      basic: "distTo[A] = 0; every other vertex is unknown (∞). Offer (0, A) to the queue",
      negative:
        "A directed graph where C->B weighs -3. Run the settled version, which settles a vertex the moment it is polled",
    },
    poll: (e: Entry) =>
      `Poll ${entry(e)}, the smallest distance in the queue. ${nm(e[1])} is settled`,
    stale: (e: Entry, d: number) =>
      `Poll ${entry(e)}, but ${e[0]} > distTo[${nm(e[1])}] = ${d}. A stale entry, so skip it`,
    fix: (r: Relax, dv: number) =>
      `${nm(r.v)}${r.directed ? "->" : "-"}${nm(r.w)} ${r.weight}: ${dv} + ${r.weight} = ${r.nd} < ${inf(r.old)}. distTo[${nm(r.w)}] = ${r.nd}, edgeTo[${nm(r.w)}] = ${nm(r.v)}, offer ${entry([r.nd, r.w])}`,
    keep: (r: Relax, dv: number) =>
      `${nm(r.v)}${r.directed ? "->" : "-"}${nm(r.w)} ${r.weight}: ${dv} + ${r.weight} = ${r.nd}, not less than ${inf(r.old)}, so nothing changes`,
    skip: (r: Relax, dv: number) =>
      `${nm(r.v)}->${nm(r.w)} ${r.weight}: ${dv} + (${r.weight}) = ${r.nd} beats ${inf(r.old)}, but ${nm(r.w)} is already settled. No fix`,
    endBasic:
      "Done. Settle order A C B D E; distances A 0, B 3, C 1, D 8, E 11. The two stale entries were dropped as soon as they were polled",
    endNegative:
      "Done. This version answers B 2, D 3. The true shortest distances are B 1 (A->C->B) and D 2. With a negative edge, settling on poll goes wrong",
    vsStart:
      "Two paths to E on the same weighted graph: the fewest edges (BFS) and the smallest total weight (Dijkstra)",
    vsBfs: "BFS grows by edge count. Its tree: B and C from A, D from B, E from D",
    vsBfsPath: "The BFS path to E, A-B-D-E: 3 edges, weight 4 + 5 + 3 = 12",
    vsWhy:
      "B is marked through A-B (4) when A is polled. The cheaper A-C-B (1 + 2 = 3) shows up only after C, when B is already marked",
    vsTree: "Dijkstra's shortest-paths tree: B from C, C from A, D from B, E from D",
    vsPath: "The Dijkstra path to E, A-C-B-D-E: 4 edges, weight 1 + 2 + 5 + 3 = 11",
    vsEnd:
      "Done. 3 edges for 12 versus 4 edges for 11. With weights, the path with fewer edges is not always the cheapest",
  },
} as const;

/** 거리, 이름 순 (자바 PriorityQueue 는 같은 거리의 순서를 약속하지 않지만 이 그래프는 같은 거리가 없다) */
const byDist = (a: Entry, b: Entry) => a[0] - b[0] || a[1] - b[1];

interface Run {
  dist: (number | null)[];
  edgeTo: (number | null)[];
}

/** 다익스트라를 끝까지 돌린 결과 (BFS 와 비교 시나리오용) */
export function dijkstraResult(n: number, edges: readonly WEdge[]): Run {
  const frames = runDijkstra("basic", n, edges, false, "en");
  const end = frames.at(-1)!.state;
  return { dist: end.dist, edgeTo: end.edgeTo };
}

/** BFS 나무 (이웃은 번호 순) */
export function bfsTree(n: number, edges: readonly WEdge[]): (number | null)[] {
  const adj = adjacencyW(n, edges, false);
  const edgeTo: (number | null)[] = Array(n).fill(null);
  const marked = Array(n).fill(false);
  const queue = [0];
  marked[0] = true;
  while (queue.length) {
    const v = queue.shift()!;
    for (const [w] of adj[v])
      if (!marked[w]) {
        marked[w] = true;
        edgeTo[w] = v;
        queue.push(w);
      }
  }
  return edgeTo;
}

function blank(scenario: DjScenario, n: number): DjState {
  return {
    scenario,
    event: "start",
    n,
    dist: Array(n).fill(null),
    edgeTo: Array(n).fill(null),
    settled: Array(n).fill(false),
    pq: [],
    pushed: null,
    polled: null,
    current: null,
    neighbor: null,
    changed: null,
    relax: null,
    order: [],
    polls: 0,
    stale: 0,
    bfsEdgeTo: null,
    showDijkstra: true,
    path: [],
    truth: null,
  };
}

function runDijkstra(
  scenario: DjScenario,
  n: number,
  edges: readonly WEdge[],
  directed: boolean,
  locale: Locale,
): Frame<DjState>[] {
  const t = TEXT[locale];
  const useSettled = scenario === "negative";
  const adj = adjacencyW(n, edges, directed);
  const frames: Frame<DjState>[] = [];
  const s = blank(scenario, n);
  const push = (event: DjEvent, caption: string, line?: number) => {
    s.event = event;
    frames.push({
      state: {
        ...s,
        dist: [...s.dist],
        edgeTo: [...s.edgeTo],
        settled: [...s.settled],
        pq: [...s.pq],
        order: [...s.order],
      },
      caption,
      line,
    });
    s.pushed = null;
    s.changed = null;
    s.relax = null;
    s.neighbor = null;
  };
  const offer = (e: Entry) => {
    s.pq.push(e);
    s.pq.sort(byDist);
    s.pushed = e;
  };

  s.dist[0] = 0;
  offer([0, 0]);
  push("start", scenario === "negative" ? t.start.negative : t.start.basic, 2);

  while (s.pq.length) {
    const top = s.pq.shift()!;
    const [d, v] = top;
    s.polls += 1;
    s.polled = top;
    s.current = v;
    const stale = useSettled ? s.settled[v] : d > s.dist[v]!;
    if (stale) {
      s.stale += 1;
      push("stale", t.stale(top, s.dist[v]!), useSettled ? 5 : 6);
      continue;
    }
    s.settled[v] = true;
    s.order.push(v);
    push("poll", t.poll(top), useSettled ? 6 : 5);
    s.polled = null;
    for (const [w, weight] of adj[v]) {
      const dv = s.dist[v]!;
      const nd = dv + weight;
      const old = s.dist[w];
      s.neighbor = w;
      s.relax = { directed, v, w, weight, nd, old };
      if (useSettled && s.settled[w]) {
        // 음수 간선 시나리오에서 보여 줄 만한 건너뜀만 단계로 남긴다(더 싼 길인데 확정이라 못 고침)
        if (old !== null && nd < old) push("skip", t.skip(s.relax, dv), 9);
        else {
          s.neighbor = null;
          s.relax = null;
        }
        continue;
      }
      if (old === null || nd < old) {
        s.dist[w] = nd;
        s.edgeTo[w] = v;
        s.changed = w;
        offer([nd, w]);
        push("fix", t.fix(s.relax, dv), useSettled ? 14 : 13);
      } else {
        push("keep", t.keep(s.relax, dv), useSettled ? 11 : 10);
      }
    }
  }
  s.current = null;
  s.polled = null;
  if (scenario === "negative") s.truth = NEG_TRUTH;
  push("end", scenario === "negative" ? t.endNegative : t.endBasic, useSettled ? 17 : 16);
  return frames;
}

function bfsVsFrames(locale: Locale): Frame<DjState>[] {
  const t = TEXT[locale];
  const n = NAMES.length;
  const bfs = bfsTree(n, W_EDGES);
  const dj = dijkstraResult(n, W_EDGES);
  const frames: Frame<DjState>[] = [];
  const base = blank("bfsVs", n);
  const push = (event: DjEvent, caption: string, patch: Partial<DjState>, line?: number) =>
    frames.push({ state: { ...base, event, ...patch }, caption, line });
  push("start", t.vsStart, { showDijkstra: false });
  push("bfs", t.vsBfs, { bfsEdgeTo: bfs, showDijkstra: false }, 8);
  push("bfsPath", t.vsBfsPath, { bfsEdgeTo: bfs, showDijkstra: false, path: pathTo(bfs, TARGET) });
  push("why", t.vsWhy, { bfsEdgeTo: bfs, showDijkstra: false, current: 0, neighbor: 1 }, 6);
  push("tree", t.vsTree, { bfsEdgeTo: bfs, edgeTo: dj.edgeTo, dist: dj.dist });
  push("path", t.vsPath, {
    bfsEdgeTo: bfs,
    edgeTo: dj.edgeTo,
    dist: dj.dist,
    path: pathTo(dj.edgeTo, TARGET),
  });
  push("end", t.vsEnd, {
    bfsEdgeTo: bfs,
    edgeTo: dj.edgeTo,
    dist: dj.dist,
    path: pathTo(dj.edgeTo, TARGET),
  });
  return frames;
}

export function dijkstraFrames(scenario: DjScenario, locale: Locale): Frame<DjState>[] {
  if (scenario === "bfsVs") return bfsVsFrames(locale);
  if (scenario === "negative") return runDijkstra("negative", NEG_N, NEG_EDGES, true, locale);
  return runDijkstra("basic", NAMES.length, W_EDGES, false, locale);
}
