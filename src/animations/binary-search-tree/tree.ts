// 이진 탐색 트리 엔진 (DSA-009). 넣기와 지우기는 레슨의 Bst.java 와 같은 차례이고, 레드블랙의 fixAfterInsertion 과 회전은
// OpenJDK 21 java.util.TreeMap 의 같은 이름 메서드를 한 줄씩 옮긴 것이다. 고치는 단계마다 hook 을 불러 프레임을 찍게 한다.
export interface TreeNode {
  /** 처음 넣은 키. 지우기에서 키를 베껴도 id 는 그대로라 화면의 마디가 이어진다 */
  id: number;
  key: number;
  red: boolean;
  left: TreeNode | null;
  right: TreeNode | null;
  parent: TreeNode | null;
}

export interface Tree {
  root: TreeNode | null;
}

/** 찾으며 들른 노드와 마지막 견줌. cmp 는 찾는 키에서 노드의 키를 뺀 부호 */
export interface Visit {
  node: TreeNode;
  cmp: -1 | 0 | 1;
}

/** 뿌리에서 내려가며 들른 노드를 차례로. 마지막 cmp 가 0 이면 찾은 것이다 */
export function walk(tree: Tree, key: number): Visit[] {
  const visits: Visit[] = [];
  let p = tree.root;
  while (p) {
    const cmp = key < p.key ? -1 : key > p.key ? 1 : 0;
    visits.push({ node: p, cmp });
    if (cmp === 0) break;
    p = cmp < 0 ? p.left : p.right;
  }
  return visits;
}

/** 색을 고치지 않는 보통 이진 탐색 트리의 넣기. 이미 있는 키면 null */
export function insertPlain(tree: Tree, key: number): TreeNode | null {
  const last = walk(tree, key).at(-1);
  if (last?.cmp === 0) return null;
  const parent = last?.node ?? null;
  const node: TreeNode = { id: key, key, red: false, left: null, right: null, parent };
  if (!parent) tree.root = node;
  else if (last!.cmp < 0) parent.left = node;
  else parent.right = node;
  return node;
}

/** 오른쪽 하위 트리에서 가장 왼쪽 노드 (자식이 둘인 노드의 후속자) */
export function minOf(node: TreeNode): TreeNode {
  let s = node;
  while (s.left) s = s.left;
  return s;
}

/** p 를 떼고 하나뿐인 자식(없으면 null)을 p 의 부모에 잇는다. p 의 자식은 많아야 하나 */
export function unlink(tree: Tree, p: TreeNode): TreeNode | null {
  const child = p.left ?? p.right;
  if (child) child.parent = p.parent;
  if (!p.parent) tree.root = child;
  else if (p === p.parent.left) p.parent.left = child;
  else p.parent.right = child;
  return child;
}

export function removePlain(tree: Tree, key: number): boolean {
  const last = walk(tree, key).at(-1);
  if (!last || last.cmp !== 0) return false;
  let p = last.node;
  if (p.left && p.right) {
    const s = minOf(p.right);
    p.key = s.key;
    p = s;
  }
  unlink(tree, p);
  return true;
}

export function rotateLeft(tree: Tree, p: TreeNode): void {
  const r = p.right as TreeNode;
  p.right = r.left;
  if (r.left) r.left.parent = p;
  r.parent = p.parent;
  if (!p.parent) tree.root = r;
  else if (p.parent.left === p) p.parent.left = r;
  else p.parent.right = r;
  r.left = p;
  p.parent = r;
}

export function rotateRight(tree: Tree, p: TreeNode): void {
  const l = p.left as TreeNode;
  p.left = l.right;
  if (l.right) l.right.parent = p;
  l.parent = p.parent;
  if (!p.parent) tree.root = l;
  else if (p.parent.right === p) p.parent.right = l;
  else p.parent.left = l;
  l.right = p;
  p.parent = l;
}

/** 고치는 동안의 사건. x 는 지금 보는 빨강 노드, p 부모, g 조부모, y 삼촌(없으면 null) */
export type FixStep =
  | "clash" // 빨강 x 의 부모도 빨강
  | "recolor" // 삼촌도 빨강: p, y 검정, g 빨강, x = g
  | "inner" // 안쪽 손자라 부모를 먼저 돌려 바깥쪽으로 편다 (돌린 뒤)
  | "paint" // p 검정, g 빨강
  | "rotate" // g 를 돌린 뒤
  | "done"; // 반복이 끝나고 뿌리를 검정으로

export type FixHook = (step: FixStep, at: FixAt) => void;
export interface FixAt {
  x: TreeNode;
  p: TreeNode | null;
  g: TreeNode | null;
  y: TreeNode | null;
  /** inner: 안쪽 손자였나 (clash 에서도 미리 알려 준다) */
  inner: boolean;
}

/** TreeMap.fixAfterInsertion. 두 갈래(부모가 조부모의 왼쪽, 오른쪽)를 side 하나로 합쳤다 */
export function fixAfterInsertion(tree: Tree, node: TreeNode, hook: FixHook = () => {}): void {
  let x = node;
  x.red = true;
  while (x !== tree.root && x.parent!.red) {
    let p = x.parent as TreeNode;
    const g = p.parent as TreeNode;
    const onLeft = p === g.left;
    const y = onLeft ? g.right : g.left;
    const inner = x === (onLeft ? p.right : p.left);
    hook("clash", { x, p, g, y, inner });
    if (y?.red) {
      p.red = false;
      y.red = false;
      g.red = true;
      x = g;
      hook("recolor", { x, p, g, y, inner: false });
    } else {
      if (inner) {
        x = p;
        if (onLeft) rotateLeft(tree, x);
        else rotateRight(tree, x);
        p = x.parent as TreeNode;
        hook("inner", { x, p, g, y, inner: false });
      }
      p.red = false;
      g.red = true;
      hook("paint", { x, p, g, y, inner: false });
      if (onLeft) rotateRight(tree, g);
      else rotateLeft(tree, g);
      hook("rotate", { x, p, g, y, inner: false });
    }
  }
  (tree.root as TreeNode).red = false;
  hook("done", { x, p: null, g: null, y: null, inner: false });
}

/** TreeMap.put 과 같은 넣기. 빈 나무의 첫 노드는 검정으로 만든다 */
export function insertRedBlack(tree: Tree, key: number, hook?: FixHook): TreeNode | null {
  const node = insertPlain(tree, key);
  if (node && node.parent) fixAfterInsertion(tree, node, hook);
  return node;
}

export const heightOf = (n: TreeNode | null): number =>
  n ? 1 + Math.max(heightOf(n.left), heightOf(n.right)) : 0;

/** 중위 순회: 왼쪽, 나, 오른쪽 */
export function inorder(n: TreeNode | null, depth = 0): { node: TreeNode; depth: number }[] {
  if (!n) return [];
  return [...inorder(n.left, depth + 1), { node: n, depth }, ...inorder(n.right, depth + 1)];
}

/** "20B(10B 35R(30B 40B))" 꼴. 색은 레드블랙일 때만, 빈자리는 - */
export function shapeOf(n: TreeNode | null, colors: boolean): string {
  if (!n) return "-";
  const self = `${n.key}${colors ? (n.red ? "R" : "B") : ""}`;
  return n.left || n.right
    ? `${self}(${shapeOf(n.left, colors)} ${shapeOf(n.right, colors)})`
    : self;
}

/** 뿌리에서 빈자리까지 검정 노드 수. 경로마다 다르면 -1 */
export function blackHeight(n: TreeNode | null): number {
  if (!n) return 0;
  const l = blackHeight(n.left);
  const r = blackHeight(n.right);
  if (l < 0 || l !== r) return -1;
  return l + (n.red ? 0 : 1);
}
