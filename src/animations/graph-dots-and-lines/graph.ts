// 그래프 장면들이 함께 쓰는 점과 선, 너비 우선 탐색 (DSA-001).
// 이웃은 점을 적어 둔 차례로 센다. 그래서 같은 그래프는 늘 같은 차례로 돈다.

export type Id = string;

export interface Graph {
  dots: readonly Id[];
  /** 방향이 없는 선 */
  lines: readonly (readonly [Id, Id])[];
}

/** 선의 이름. 어느 쪽에서 불러도 같다 */
export const lineId = (a: Id, b: Id) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export const joined = (g: Graph, a: Id, b: Id) =>
  g.lines.some(([p, q]) => (p === a && q === b) || (p === b && q === a));

export const neighbors = (g: Graph, v: Id): Id[] => g.dots.filter((w) => joined(g, v, w));

/** 다섯 사람과 아는 사이. 이름의 첫 글자가 차례다 */
export const PEOPLE: Graph = {
  dots: ["Ann", "Ben", "Cho", "Dan", "Eve"],
  lines: [
    ["Ann", "Ben"],
    ["Ann", "Cho"],
    ["Ben", "Cho"],
    ["Cho", "Dan"],
    ["Dan", "Eve"],
  ],
};

/** 너비 우선 탐색의 길 지도. 겹은 {A} {B C} {D E F} {G} 이고, E 와 G 에는 두 곳에서 닿는다 */
export const MAP: Graph = {
  dots: ["A", "B", "C", "D", "E", "F", "G"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["B", "D"],
    ["B", "E"],
    ["C", "E"],
    ["C", "F"],
    ["E", "G"],
    ["F", "G"],
  ],
};

export interface Step {
  /** 방금 줄에서 꺼낸 점. 시작할 때는 없다 */
  out: Id | null;
  /** 그 점이 줄에 세운 이웃 */
  added: readonly Id[];
  /** 이 걸음이 끝났을 때의 줄. 맨 앞이 다음에 나간다 */
  queue: readonly Id[];
  /** 지금까지 찾은 점과 출발점에서의 거리 */
  dist: Readonly<Record<Id, number>>;
  /** 어느 점을 거쳐 처음 왔나 */
  from: Readonly<Record<Id, Id>>;
}

/** 줄에 세울 때 표시하는 너비 우선 탐색. 점을 하나 꺼낼 때마다 한 걸음이다 */
export function bfs(g: Graph, starts: readonly Id[]): Step[] {
  let dist: Record<Id, number> = Object.fromEntries(starts.map((s) => [s, 0]));
  let from: Record<Id, Id> = {};
  let queue: Id[] = [...starts];
  const steps: Step[] = [{ out: null, added: [...starts], queue, dist, from }];
  while (queue.length) {
    const [v, ...rest] = queue;
    const added = neighbors(g, v).filter((w) => !(w in dist));
    dist = { ...dist, ...Object.fromEntries(added.map((w) => [w, dist[v] + 1])) };
    from = { ...from, ...Object.fromEntries(added.map((w) => [w, v])) };
    queue = [...rest, ...added];
    steps.push({ out: v, added, queue, dist, from });
  }
  return steps;
}

/** 적어 둔 것을 거꾸로 읽은 길. 도착점부터 출발점까지다 */
export function walkBack(from: Readonly<Record<Id, Id>>, goal: Id): Id[] {
  const path = [goal];
  while (path[path.length - 1] in from) path.push(from[path[path.length - 1]]);
  return path;
}
