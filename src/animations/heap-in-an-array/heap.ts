// 힙 장면들이 함께 쓰는 모형 (DSA-004). 배열 하나가 곧 나무다. 부모와 자식은 번호로 계산한다.
export interface Item {
  /** 장면에서 같은 물건을 따라가는 이름 */
  id: string;
  key: number;
  /** 상자에 적을 글자. 없으면 key */
  label?: string;
}

export const parentOf = (i: number) => Math.floor((i - 1) / 2);
export const leftOf = (i: number) => 2 * i + 1;
export const rightOf = (i: number) => 2 * i + 2;
/** 맨 위에서 몇 층 아래인가 */
export const depthOf = (i: number) => Math.floor(Math.log2(i + 1));

/** a 가 b 보다 위에 있어야 하나 */
export type Above = (a: number, b: number) => boolean;
export const smaller: Above = (a, b) => a < b;
export const larger: Above = (a, b) => a > b;

export const itemsOf = (keys: readonly number[], name = "h"): Item[] =>
  keys.map((key, i) => ({ id: `${name}${i}`, key }));
export const keysOf = (items: readonly Item[]) => items.map((x) => x.key);

/** 부모보다 위에 있어야 할 자식이 든 첫 칸. 없으면 -1 */
export function firstBroken(keys: readonly number[], above: Above = smaller): number {
  for (let i = 1; i < keys.length; i++) if (above(keys[i], keys[parentOf(i)])) return i;
  return -1;
}

/** 견줌 한 번. 움직이는 값이 at 칸에 있고 other 칸과 견주었다 */
export interface Look {
  at: number;
  other: number;
  swapped: boolean;
  /** 견준 뒤의 배열 */
  after: Item[];
}

const swap = (items: Item[], a: number, b: number) => {
  [items[a], items[b]] = [items[b], items[a]];
};

/** at 칸의 값을 제자리까지 올린다. items 를 고친다 */
export function siftUp(items: Item[], at: number, above: Above = smaller): Look[] {
  const looks: Look[] = [];
  let i = at;
  while (i > 0) {
    const p = parentOf(i);
    const go = above(items[i].key, items[p].key);
    if (go) swap(items, i, p);
    looks.push({ at: i, other: p, swapped: go, after: [...items] });
    if (!go) break;
    i = p;
  }
  return looks;
}

/** 두 자식 가운데 위에 와야 할 칸. 같으면 왼쪽. 자식이 없으면 -1 */
export function childToUse(items: readonly Item[], i: number, n: number, above: Above = smaller) {
  const l = leftOf(i);
  if (l >= n) return -1;
  const r = l + 1;
  return r < n && above(items[r].key, items[l].key) ? r : l;
}

/** at 칸의 값을 제자리까지 내린다. 앞의 n 칸만 힙이다. items 를 고친다 */
export function siftDown(
  items: Item[],
  at: number,
  n: number = items.length,
  above: Above = smaller,
): Look[] {
  const looks: Look[] = [];
  let i = at;
  for (;;) {
    const c = childToUse(items, i, n, above);
    if (c < 0) break;
    const go = above(items[c].key, items[i].key);
    if (go) swap(items, i, c);
    looks.push({ at: i, other: c, swapped: go, after: [...items] });
    if (!go) break;
    i = c;
  }
  return looks;
}

/** 맨 끝에 붙이고 올린다 */
export function push(items: Item[], item: Item, above: Above = smaller): Look[] {
  items.push(item);
  return siftUp(items, items.length - 1, above);
}

/** 맨 위를 꺼내고 맨 끝을 맨 위로 옮겨 내린다 */
export function pop(items: Item[], above: Above = smaller): { out: Item; looks: Look[] } {
  const out = items[0];
  const last = items.pop() as Item;
  if (items.length === 0) return { out, looks: [] };
  items[0] = last;
  return { out, looks: siftDown(items, 0, items.length, above) };
}

/** 마지막 부모부터 거꾸로 내려 한꺼번에 힙으로 만든다 */
export function heapify(items: Item[], above: Above = smaller): Look[] {
  const looks: Look[] = [];
  for (let i = parentOf(items.length - 1); i >= 0; i--)
    looks.push(...siftDown(items, i, items.length, above));
  return looks;
}

export const swapsIn = (looks: readonly Look[]) => looks.filter((l) => l.swapped).length;
/** 견준 횟수. 내릴 때는 자식이 둘이면 두 번 */
export const comparesDown = (looks: readonly Look[], n: number) =>
  looks.reduce((sum, l) => sum + (rightOf(l.at) < n ? 2 : 1), 0);
