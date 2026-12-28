// 무게 있는 그래프 장면들이 함께 쓰는 길 지도와 셈 (DSA-003). 선마다 지나는 데 드는 값이 적혀 있다.
import type { Id } from "../graph-dots-and-lines/graph";

export type Road = readonly [a: Id, b: Id, cost: number];

export interface Roads {
  dots: readonly Id[];
  roads: readonly Road[];
  /** 참이면 a 에서 b 로만 간다 */
  oneWay?: boolean;
}

/** 다섯 곳과 그 사이의 길 여섯. 숫자는 지나는 데 걸리는 분이다 */
export const TOWN: Roads = {
  dots: ["A", "B", "C", "D", "E"],
  roads: [
    ["A", "B", 4],
    ["A", "C", 1],
    ["B", "C", 2],
    ["B", "D", 5],
    ["C", "D", 8],
    ["D", "E", 3],
  ],
};

/** v 에서 길 하나로 갈 수 있는 곳과 드는 값. 이름 차례다 */
export const roadsFrom = (g: Roads, v: Id): { to: Id; cost: number }[] =>
  g.roads
    .flatMap(([a, b, cost]) =>
      a === v ? [{ to: b, cost }] : !g.oneWay && b === v ? [{ to: a, cost }] : [],
    )
    .sort((p, q) => g.dots.indexOf(p.to) - g.dots.indexOf(q.to));

export function roadCost(g: Roads, a: Id, b: Id): number {
  const road = roadsFrom(g, a).find((r) => r.to === b);
  if (!road) throw new Error(`no road from ${a} to ${b}`);
  return road.cost;
}

/** 길을 이루는 선마다의 값 */
export const partsOf = (g: Roads, path: readonly Id[]) =>
  path.slice(1).map((to, i) => roadCost(g, path[i], to));

export const pathCost = (g: Roads, path: readonly Id[]) =>
  partsOf(g, path).reduce((a, b) => a + b, 0);

/** a 에서 b 까지, 같은 곳을 두 번 지나지 않는 길을 모두 */
export function allPaths(g: Roads, a: Id, b: Id): Id[][] {
  const grow = (path: Id[]): Id[][] => {
    const last = path[path.length - 1];
    if (last === b) return [path];
    return roadsFrom(g, last)
      .filter((r) => !path.includes(r.to))
      .flatMap((r) => grow([...path, r.to]));
  };
  return grow([a]);
}

/** 곳마다 적어 두는 것: 지금까지 가장 싼 값과, 바로 앞에 들른 곳 */
export interface Note {
  cost: number;
  from: Id | null;
}
export type Notes = Readonly<Record<Id, Note>>;

export const startNotes = (start: Id): Notes => ({ [start]: { cost: 0, from: null } });

/** 길 하나를 보고, 더 싸면 고쳐 적는다. 고치지 않았으면 같은 것을 돌려준다 */
export function relax(notes: Notes, g: Roads, a: Id, b: Id): Notes {
  const at = notes[a];
  if (!at) return notes;
  const cost = at.cost + roadCost(g, a, b);
  return b in notes && notes[b].cost <= cost ? notes : { ...notes, [b]: { cost, from: a } };
}

/** 적어 둔 것을 거꾸로 따라간 길. 출발점부터 적는다 */
export function pathTo(notes: Notes, goal: Id): Id[] {
  const path: Id[] = [];
  let at: Id | null = notes[goal] ? goal : null;
  while (at) {
    if (path.includes(at)) throw new Error(`loop at ${at}`);
    path.unshift(at);
    at = notes[at].from;
  }
  return path;
}

export interface Fix {
  who: Id;
  /** 전에 적혀 있던 값. 처음 적은 것이면 null */
  old: number | null;
  cost: number;
}

export interface SettleStep {
  /** 이번에 확정한 곳 */
  now: Id;
  settled: readonly Id[];
  /** 이번에 적거나 고친 것 */
  fixed: readonly Fix[];
  notes: Notes;
}

/**
 * 다익스트라: 확정하지 않은 곳 가운데 가장 싼 곳을 확정하고, 거기서 나가는 길을 본다.
 * 확정한 곳은 다시 고치지 않는다. 값이 같으면 이름이 앞선 곳을 먼저 확정한다.
 */
export function dijkstra(g: Roads, start: Id): SettleStep[] {
  let notes = startNotes(start);
  let settled: Id[] = [];
  const steps: SettleStep[] = [];
  for (;;) {
    const open = g.dots.filter((id) => id in notes && !settled.includes(id));
    if (!open.length) return steps;
    const now = open.reduce((a, b) => (notes[b].cost < notes[a].cost ? b : a));
    settled = [...settled, now];
    const fixed: Fix[] = [];
    for (const { to } of roadsFrom(g, now)) {
      if (settled.includes(to)) continue;
      const next = relax(notes, g, now, to);
      if (next !== notes)
        fixed.push({ who: to, old: notes[to]?.cost ?? null, cost: next[to].cost });
      notes = next;
    }
    steps.push({ now, settled, fixed, notes });
  }
}

export const costs = (notes: Notes): Record<Id, number> =>
  Object.fromEntries(Object.entries(notes).map(([id, n]) => [id, n.cost]));
