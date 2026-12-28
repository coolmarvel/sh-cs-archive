// 깊이 우선 탐색 장면들이 함께 쓰는 돌기 (DSA-002). 들어갈 때와 나올 때마다 한 걸음을 적는다.
import { neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";

export interface WalkStep {
  /** in 은 새 곳에 들어감, out 은 볼 것이 없어 나옴 */
  kind: "in" | "out";
  /** 들어가거나 나온 곳 */
  who: Id;
  /** 이 걸음이 끝났을 때 출발점에서 지금 서 있는 곳까지의 길 */
  path: readonly Id[];
  /** 표시한 곳. 들어간 차례다 */
  seen: readonly Id[];
  /** 다 보고 나온 곳. 나온 차례다 */
  left: readonly Id[];
}

export type Near = (v: Id) => readonly Id[];

/** start 에서 한 번 돈다. 이미 표시한 곳(seen, left)이 있으면 이어서 돈다 */
export function walkFrom(
  near: Near,
  start: Id,
  seenBefore: readonly Id[] = [],
  leftBefore: readonly Id[] = [],
): WalkStep[] {
  const steps: WalkStep[] = [];
  let seen = [...seenBefore];
  let left = [...leftBefore];
  const go = (v: Id, above: readonly Id[]) => {
    const path = [...above, v];
    seen = [...seen, v];
    steps.push({ kind: "in", who: v, path, seen, left });
    for (const w of near(v)) if (!seen.includes(w)) go(w, path);
    left = [...left, v];
    steps.push({ kind: "out", who: v, path: above, seen, left });
  };
  go(start, []);
  return steps;
}

/** 방향이 없는 그래프를 이웃의 이름 차례로 돈다. backward 면 뒤에서부터 본다 */
export const walk = (g: Graph, start: Id, backward = false): WalkStep[] =>
  walkFrom((v) => (backward ? neighbors(g, v).reverse() : neighbors(g, v)), start);

/** 들어간 차례 */
export const entered = (steps: readonly WalkStep[]) =>
  steps.filter((x) => x.kind === "in").map((x) => x.who);

/** 나온 차례 */
export const exited = (steps: readonly WalkStep[]) =>
  steps.filter((x) => x.kind === "out").map((x) => x.who);

/** x 에 들어갔을 때의 길. 깊이 우선이 찾은 길이다 */
export const pathTo = (steps: readonly WalkStep[], x: Id) =>
  steps.find((s) => s.kind === "in" && s.who === x)?.path ?? [];

/** 길에서 나란한 두 곳인가 */
export const onPath = (path: readonly Id[], a: Id, b: Id) =>
  path.some((id, i) => (id === a && path[i + 1] === b) || (id === b && path[i + 1] === a));
