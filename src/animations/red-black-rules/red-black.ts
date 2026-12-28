// 레드블랙 트리의 규칙 검사와 넣기 (DSA-009). 넣기는 단계마다 나무를 남긴다.
import {
  insert,
  node,
  paint,
  pathTo,
  replace,
  rotateLeft,
  rotateRight,
  type Node,
} from "../bst-find-and-insert/tree";

/** 뿌리부터 빈자리마다 지나온 검정 노드의 수 (빈자리는 세지 않는다). 왼쪽 빈자리부터 */
export function blackCounts(t: Node | null, seen = 0): number[] {
  if (!t) return [seen];
  const now = seen + (t.color === "black" ? 1 : 0);
  return [...blackCounts(t.left, now), ...blackCounts(t.right, now)];
}

/** 깨진 규칙: 맨 위가 빨강, 빨강 아래의 빨강, 빈자리까지의 검정 수가 다름 */
export function broken(t: Node): string[] {
  const out: string[] = [];
  if (t.color !== "black") out.push("root");
  const walk = (n: Node | null) => {
    if (!n) return;
    for (const child of [n.left, n.right]) {
      if (n.color === "red" && child?.color === "red") out.push(`red ${n.key}-${child.key}`);
      walk(child);
    }
  };
  walk(t);
  if (new Set(blackCounts(t)).size > 1) out.push("count");
  return out;
}

export interface InsertStep {
  what: "insert" | "recolor" | "root" | "turn" | "raise" | "paint";
  tree: Node;
}

/**
 * 빨강으로 넣고, 부모도 빨강이면 고친다.
 * 삼촌이 빨강: 부모와 삼촌은 검정, 할아버지는 빨강으로 칠하고 할아버지에서 다시 본다(recolor).
 * 삼촌이 검정(빈자리도 검정): 안쪽이면 부모에서 먼저 돌려 펴고(turn), 할아버지에서 돌린 뒤(raise) 두 색을 맞바꾼다(paint).
 */
export function insertSteps(t: Node | null, key: number): InsertStep[] {
  if (!t) return [{ what: "insert", tree: node(key, null, null, "black") }];
  let tree = paint(insert(t, key), { [`n${key}`]: "red" });
  const steps: InsertStep[] = [{ what: "insert", tree }];
  const add = (what: InsertStep["what"], next: Node) => {
    tree = next;
    steps.push({ what, tree });
  };
  let at = key;
  for (;;) {
    const path = pathTo(tree, at);
    const parent = path.at(-2);
    const grand = path.at(-3);
    if (!parent) {
      if (path[0].color === "red") add("root", paint(tree, { [path[0].id]: "black" }));
      return steps;
    }
    if (parent.color === "black" || !grand) return steps;
    const left = grand.left?.id === parent.id;
    const uncle = left ? grand.right : grand.left;
    if (uncle?.color === "red") {
      add("recolor", paint(tree, { [parent.id]: "black", [uncle.id]: "black", [grand.id]: "red" }));
      at = grand.key;
      continue;
    }
    const inner = left ? parent.right?.key === at : parent.left?.key === at;
    if (inner) add("turn", (left ? rotateLeft : rotateRight)(tree, parent.id));
    const top = inner ? `n${at}` : parent.id;
    add("raise", (left ? rotateRight : rotateLeft)(tree, grand.id));
    add("paint", paint(tree, { [top]: "black", [grand.id]: "red" }));
    return steps;
  }
}

/** 차례로 넣은 나무 */
export const grow = (...keys: readonly number[]): Node =>
  keys.reduce<Node | null>(
    (t, key) => (insertSteps(t, key).at(-1) as InsertStep).tree,
    null,
  ) as Node;

/** 색을 지운 자리 (아직 칠하지 않은 노드를 그릴 때) */
export const bare = (t: Node, ...ids: readonly string[]): Node =>
  ids.reduce<Node>(
    (tree, id) =>
      replace(tree, id, ({ id: same, key, left, right }) => ({
        id: same,
        key,
        left,
        right,
      })) as Node,
    t,
  );
