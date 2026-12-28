// 색인 묶음의 장면들이 함께 쓰는 B-트리 (DB-003). 주문이 들어온 차례대로 손님 번호를 실제로 넣어 만든다.
// 잎 페이지에는 항목(손님 번호와 줄이 있는 자리)이 차례대로 있고, 위 페이지에는 아래 페이지마다 '여기서부터' 가 되는 값이 하나씩 있다.
// 자바로 치면 불변 객체로 된 트리다. 넣을 때마다 새 트리를 돌려준다.
import { ORDERS } from "../pages-and-full-scan/orders";

/** 잎 페이지에 들어가는 항목 수, 위 페이지에 들어가는 칸 수. 실제로는 수백이다 */
export const LEAF_MAX = 3;
export const UPPER_MAX = 4;

export interface Leaf {
  id: string;
  /** 주문 번호. 손님 번호 차례, 같으면 들어온 차례 */
  orders: readonly number[];
}
export interface Upper {
  id: string;
  kids: readonly Page[];
}
export type Page = Leaf | Upper;

export const isLeaf = (p: Page): p is Leaf => "orders" in p;
export const customerOf = (order: number) => ORDERS[order - 1].customer;

/** 그 페이지 아래에 있는 가장 작은 손님 번호 */
export function lowest(p: Page): number {
  return isLeaf(p) ? customerOf(p.orders[0]) : lowest(p.kids[0]);
}
export const sizeOf = (p: Page) => (isLeaf(p) ? p.orders.length : p.kids.length);
export const roomOf = (p: Page) => (isLeaf(p) ? LEAF_MAX : UPPER_MAX);
export const isOver = (p: Page) => sizeOf(p) > roomOf(p);
export const heightOf = (p: Page): number => (isLeaf(p) ? 1 : 1 + heightOf(p.kids[0]));

export function leavesOf(p: Page): readonly Leaf[] {
  return isLeaf(p) ? [p] : p.kids.flatMap(leavesOf);
}
export function levelsOf(p: Page): readonly (readonly Page[])[] {
  const levels: Page[][] = [[p]];
  for (;;) {
    const next = levels[levels.length - 1].flatMap((x) => (isLeaf(x) ? [] : [...x.kids]));
    if (next.length === 0) return levels;
    levels.push(next);
  }
}

/** 찾는 값이 있을 아래 페이지: 시작값이 찾는 값보다 크지 않은 마지막 칸. 넣을 때 쓴다 */
export const kidFor = (p: Upper, customer: number) =>
  Math.max(
    0,
    p.kids.findLastIndex((k) => lowest(k) <= customer),
  );

/** 맨 위부터 그 값이 있을 잎까지 내려가는 길 */
export function pathTo(p: Page, customer: number): readonly Page[] {
  return isLeaf(p) ? [p] : [p, ...pathTo(p.kids[kidFor(p, customer)], customer)];
}

/** 넘친 페이지를 나누지 않고 그대로 둔 트리. 나누기 직전의 모습이다 */
export function put(p: Page, order: number): Page {
  const customer = customerOf(order);
  if (isLeaf(p)) {
    const at = p.orders.findIndex((o) => customerOf(o) > customer);
    const cut = at < 0 ? p.orders.length : at;
    return { ...p, orders: [...p.orders.slice(0, cut), order, ...p.orders.slice(cut)] };
  }
  const i = kidFor(p, customer);
  return { ...p, kids: p.kids.map((k, n) => (n === i ? put(k, order) : k)) };
}

/** 넘친 페이지 하나를 둘로 나눈다. 앞의 반은 제자리에 남고 뒤의 반이 새 페이지로 간다 */
export function halves(p: Page, fresh: string): readonly [Page, Page] {
  const half = Math.floor(sizeOf(p) / 2);
  return isLeaf(p)
    ? [
        { id: p.id, orders: p.orders.slice(0, half) },
        { id: fresh, orders: p.orders.slice(half) },
      ]
    : [
        { id: p.id, kids: p.kids.slice(0, half) },
        { id: fresh, kids: p.kids.slice(half) },
      ];
}

/** 넘친 페이지 가운데 맨 아래 것 하나만 나눈다. 넘친 것이 없으면 그대로 돌려준다. 맨 위가 넘치면 그 위에 새 페이지가 생긴다 */
export function splitOnce(root: Page): Page {
  const over = [...levelsOf(root)].reverse().flat().find(isOver);
  if (!over) return root;
  const count = levelsOf(root).flat().length;
  const [left, right] = halves(over, `p${count + 1}`);
  if (over === root) return { id: `p${count + 2}`, kids: [left, right] };
  const swap = (p: Page): Page =>
    isLeaf(p) ? p : { ...p, kids: p.kids.flatMap((k) => (k === over ? [left, right] : [swap(k)])) };
  return swap(root);
}

export function insert(root: Page, order: number): Page {
  let next = put(root, order);
  while (levelsOf(next).flat().some(isOver)) next = splitOnce(next);
  return next;
}

/** 앞에서 count 건까지 들어왔을 때의 색인 */
export function indexAfter(count: number): Page {
  let root: Page = { id: "p1", orders: [1] };
  for (let id = 2; id <= count; id++) root = insert(root, id);
  return root;
}
