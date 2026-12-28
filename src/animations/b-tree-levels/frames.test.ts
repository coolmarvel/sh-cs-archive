import { describe, expect, it } from "vitest";
import {
  ABSENT,
  COUNT,
  FOUND,
  LONG_KEY,
  MEASURED,
  PER_LEAF,
  PER_UPPER,
  TREE,
  holds,
  scenarios,
} from "./frames";
import {
  LEAF_MAX,
  UPPER_MAX,
  customerOf,
  heightOf,
  indexAfter,
  isLeaf,
  leavesOf,
  levelsOf,
  lowest,
  pathTo,
  put,
  sizeOf,
  splitOnce,
  type Page,
} from "./tree";

const customers = (p: Page) => leavesOf(p).map((l) => l.orders.map(customerOf));

describe("CASE-648 B-트리의 층", () => {
  it("열두 건까지는 두 층, 열셋째에서 세 층이 된다", () => {
    expect([1, 3, 4, 12, 13].map((n) => heightOf(indexAfter(n)))).toEqual([1, 1, 2, 2, 3]);
    expect(customers(TREE)).toEqual([
      [3, 7, 9],
      [12, 18, 21],
      [25, 25],
      [28, 30],
      [34, 36, 40],
    ]);
    expect(levelsOf(TREE).map((l) => l.length)).toEqual([1, 2, 5]);
  });

  it("언제나 항목이 차례대로이고, 페이지는 넘치지 않고, 잎의 깊이가 같다", () => {
    for (let n = 1; n <= COUNT; n++) {
      const t = indexAfter(n);
      const flat = customers(t).flat();
      expect(flat).toEqual([...flat].sort((a, b) => a - b));
      expect(flat).toHaveLength(n);
      for (const p of levelsOf(t).flat())
        expect(sizeOf(p)).toBeLessThanOrEqual(isLeaf(p) ? LEAF_MAX : UPPER_MAX);
      expect(leavesOf(t)).toEqual(levelsOf(t).at(-1));
    }
  });

  it("위 페이지의 칸은 아래에서 가장 작은 번호이고, 찾는 길은 층마다 한 페이지다", () => {
    const top = TREE;
    if (isLeaf(top)) throw new Error("맨 위가 잎이다");
    expect(top.kids.map(lowest)).toEqual([3, 25]);
    for (const n of [FOUND, ABSENT]) expect(pathTo(TREE, n)).toHaveLength(heightOf(TREE));
    const leaf = pathTo(TREE, ABSENT).at(-1)!;
    expect(isLeaf(leaf) && leaf.orders.map(customerOf)).toEqual([25, 25]);
  });

  it("넘친 잎을 나누면 위가 넘치고, 그것을 나누면 새 맨 위가 생긴다", () => {
    const over = put(indexAfter(12), 13);
    expect(customers(over)[2]).toEqual([25, 25, 28, 30]);
    const once = splitOnce(over);
    expect(sizeOf(once)).toBe(5);
    expect(heightOf(once)).toBe(2);
    expect(splitOnce(once)).toEqual(TREE);
    expect(splitOnce(TREE)).toBe(TREE);
  });

  it("잰 값: 100만 개를 366 으로 나누면 잎의 수이고, 세 층이면 2,900만 줄을 넘게 담는다", () => {
    expect(MEASURED.leaves).toBeGreaterThanOrEqual(Math.floor(MEASURED.rows / PER_LEAF));
    expect(MEASURED.leaves - MEASURED.rows / PER_LEAF).toBeLessThan(10);
    expect(MEASURED.middle).toBe(Math.ceil(MEASURED.leaves / PER_UPPER));
    expect([1, 2, 3].map(holds)).toEqual([366, 103_944, 29_520_096]);
    expect(LONG_KEY.leaves).toBe(8_197);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 5]);
  });
});
