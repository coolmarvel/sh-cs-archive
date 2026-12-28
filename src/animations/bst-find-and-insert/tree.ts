// 이진 탐색 트리 장면들이 함께 쓰는 나무 (DSA-009). 있던 나무를 고치지 않고 새 나무를 돌려준다.
export type Color = "red" | "black";

export interface Node {
  /** 그림에서 알아보는 이름표. 값을 베껴도 노드는 그대로라 값과 따로 둔다 */
  id: string;
  key: number;
  left: Node | null;
  right: Node | null;
  color?: Color;
}

export const node = (
  key: number,
  left: Node | null = null,
  right: Node | null = null,
  color?: Color,
): Node => ({ id: `n${key}`, key, left, right, ...(color ? { color } : {}) });

/** 찾다가 멈춘 빈자리에 잇는다. 같은 값은 넣지 않는다 */
export function insert(t: Node | null, key: number): Node {
  if (!t) return node(key);
  if (key < t.key) return { ...t, left: insert(t.left, key) };
  if (key > t.key) return { ...t, right: insert(t.right, key) };
  return t;
}
export const build = (...keys: readonly number[]): Node =>
  keys.reduce<Node | null>(insert, null) as Node;

/** 왼쪽, 나, 오른쪽 차례 */
export const inOrder = (t: Node | null): Node[] =>
  t ? [...inOrder(t.left), t, ...inOrder(t.right)] : [];
export const keysOf = (t: Node | null) => inOrder(t).map((n) => n.key);

/** 맨 위부터 가장 깊은 노드까지의 층 수 */
export const height = (t: Node | null): number =>
  t ? 1 + Math.max(height(t.left), height(t.right)) : 0;

/** 찾으며 견준 노드들. 찾았으면 마지막이 그 노드다 */
export function pathTo(t: Node | null, key: number): Node[] {
  const out: Node[] = [];
  for (let n = t; n; n = key < n.key ? n.left : n.right) {
    out.push(n);
    if (n.key === key) break;
  }
  return out;
}

/** 이름표가 id 인 노드를 바꾼 나무 */
export function replace(t: Node | null, id: string, by: (n: Node) => Node | null): Node | null {
  if (!t) return null;
  if (t.id === id) return by(t);
  return { ...t, left: replace(t.left, id, by), right: replace(t.right, id, by) };
}

/** 왼쪽 회전: 오른쪽 자식이 올라오고, 그 왼쪽에 달렸던 것은 내려간 쪽이 넘겨받는다 */
export const rotateLeft = (t: Node, id: string) =>
  replace(t, id, (p) => {
    const r = p.right;
    if (!r) throw new Error(`${id} 에는 오른쪽 자식이 없다`);
    return { ...r, left: { ...p, right: r.left } };
  }) as Node;
export const rotateRight = (t: Node, id: string) =>
  replace(t, id, (p) => {
    const l = p.left;
    if (!l) throw new Error(`${id} 에는 왼쪽 자식이 없다`);
    return { ...l, right: { ...p, left: l.right } };
  }) as Node;
export const paint = (t: Node, colors: Readonly<Record<string, Color>>): Node =>
  Object.entries(colors).reduce<Node>(
    (tree, [id, color]) => replace(tree, id, (n) => ({ ...n, color })) as Node,
    t,
  );

/** 그림에 놓을 자리: 층과 부모 */
export interface Spot {
  id: string;
  key: number;
  depth: number;
  parent: string | null;
  color?: Color;
}
export const spotsOf = (t: Node | null, depth = 0, parent: string | null = null): Spot[] =>
  t
    ? [
        { id: t.id, key: t.key, depth, parent, ...(t.color ? { color: t.color } : {}) },
        ...spotsOf(t.left, depth + 1, t.id),
        ...spotsOf(t.right, depth + 1, t.id),
      ]
    : [];

/** 괄호로 적은 모양. 시험과 화면 읽기 프로그램이 쓴다 */
export function shape(t: Node | null): string {
  if (!t) return "-";
  const me = `${t.key}${t.color ? (t.color === "red" ? "R" : "B") : ""}`;
  return t.left || t.right ? `${me}(${shape(t.left)} ${shape(t.right)})` : me;
}
