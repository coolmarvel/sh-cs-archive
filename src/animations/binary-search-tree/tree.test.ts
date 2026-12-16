import { describe, expect, it } from "vitest";
import {
  blackHeight,
  fixAfterInsertion,
  heightOf,
  inorder,
  insertPlain,
  insertRedBlack,
  removePlain,
  rotateLeft,
  rotateRight,
  shapeOf,
  walk,
  type Tree,
} from "./tree";

const plain = (keys: readonly number[]): Tree => {
  const t: Tree = { root: null };
  for (const k of keys) insertPlain(t, k);
  return t;
};
const redBlack = (keys: readonly number[]): Tree => {
  const t: Tree = { root: null };
  for (const k of keys) insertRedBlack(t, k);
  return t;
};
const keysOf = (t: Tree) => inorder(t.root).map((v) => v.node.key);

/** 씨앗이 같으면 같은 수열을 내는 작은 난수 (mulberry32) */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("보통 이진 탐색 트리 (CASE-250, CASE-251, CASE-252)", () => {
  it("넣은 차례가 모양을 정한다", () => {
    expect(shapeOf(plain([50, 30, 70, 20, 40, 60, 80]).root, false)).toBe(
      "50(30(20 40) 70(60 80))",
    );
    expect(shapeOf(plain([10, 20, 30]).root, false)).toBe("10(- 20(- 30))");
    expect(heightOf(plain([10, 20, 30, 40, 50, 60]).root)).toBe(6);
    expect(heightOf(plain([40, 20, 60, 10, 30, 50]).root)).toBe(3);
  });
  it("이미 있는 키는 넣지 않고, 빈 나무에서 찾으면 들른 노드가 없다", () => {
    const t = plain([2, 1, 3]);
    expect(insertPlain(t, 3)).toBeNull();
    expect(keysOf(t)).toEqual([1, 2, 3]);
    expect(walk({ root: null }, 1)).toEqual([]);
    expect(heightOf(null)).toBe(0);
  });
  it("지우기: 자식 0, 1, 2 개와 뿌리 하나", () => {
    const t = plain([50, 30, 70, 20, 40, 60, 80, 65]);
    removePlain(t, 20);
    expect(shapeOf(t.root, false)).toBe("50(30(- 40) 70(60(- 65) 80))");
    removePlain(t, 30);
    expect(shapeOf(t.root, false)).toBe("50(40 70(60(- 65) 80))");
    removePlain(t, 50);
    expect(shapeOf(t.root, false)).toBe("60(40 70(65 80))");
    expect(removePlain(t, 50)).toBe(false);
    const one = plain([1]);
    removePlain(one, 1);
    expect(one.root).toBeNull();
  });
  it("무작위로 넣고 지워도 중위 순회는 정렬된 집합과 같다", () => {
    const next = random(20261216);
    for (let round = 0; round < 300; round++) {
      const t: Tree = { root: null };
      const set = new Set<number>();
      for (let i = 0; i < 60; i++) {
        const k = Math.floor(next() * 40);
        if (next() < 0.35) expect(removePlain(t, k)).toBe(set.delete(k));
        else {
          expect(insertPlain(t, k) !== null).toBe(!set.has(k));
          set.add(k);
        }
      }
      expect(keysOf(t)).toEqual([...set].sort((a, b) => a - b));
      for (const { node } of inorder(t.root)) {
        if (node.left) expect(node.left.parent).toBe(node);
        if (node.right) expect(node.right.parent).toBe(node);
      }
    }
  });
});

describe("회전과 레드블랙 (CASE-254, CASE-255)", () => {
  it("회전은 중위 순회를 바꾸지 않고, 반대로 돌리면 제자리로 온다", () => {
    const t = plain([20, 10, 40, 30, 50]);
    rotateLeft(t, t.root!);
    expect(shapeOf(t.root, false)).toBe("40(20(10 30) 50)");
    expect(keysOf(t)).toEqual([10, 20, 30, 40, 50]);
    rotateRight(t, t.root!);
    expect(shapeOf(t.root, false)).toBe("20(10 40(30 50))");
  });
  // 자바 21.0.13.1 의 TreeMap 을 리플렉션으로 읽은 모양
  it.each<[number[], string]>([
    [[10, 20, 30], "20B(10R 30R)"],
    [[10, 20, 30, 40], "20B(10B 30B(- 40R))"],
    [[10, 20, 30, 40, 35], "20B(10B 35B(30R 40R))"],
    [[10, 20, 30, 40, 35, 50], "20B(10B 35R(30B 40B(- 50R)))"],
    [[10, 20, 30, 40, 50, 60], "20B(10B 40R(30B 50B(- 60R)))"],
    [[50, 30, 70, 20, 40, 60, 80], "50B(30B(20R 40R) 70B(60R 80R))"],
    [
      [2, 12, 18, 33, 31, 12, 32, 16, 32, 26, 16, 8, 33, 12, 20, 2, 17, 10, 28, 3, 3, 13],
      "18B(12B(8R(2B(- 3R) 10B) 16B(13R 17R)) 31B(26B(20R 28R) 33B(32R -)))",
    ],
  ])("TreeMap 과 같은 모양과 색 %j", (keys, shape) => {
    expect(shapeOf(redBlack(keys).root, true)).toBe(shape);
  });
  it("무작위 입력에서 규칙과 높이 상한을 지킨다", () => {
    const next = random(9);
    for (let round = 0; round < 300; round++) {
      const keys = Array.from({ length: 1 + Math.floor(next() * 80) }, () =>
        Math.floor(next() * 100),
      );
      const t = redBlack(keys);
      const nodes = inorder(t.root).map((v) => v.node);
      expect(keysOf(t)).toEqual([...new Set(keys)].sort((a, b) => a - b));
      expect(t.root!.red).toBe(false);
      expect(blackHeight(t.root)).toBeGreaterThan(0);
      for (const n of nodes) if (n.red) expect(n.left?.red || n.right?.red || false).toBe(false);
      expect(heightOf(t.root)).toBeLessThanOrEqual(2 * Math.log2(nodes.length + 1));
    }
  });
  it("정렬된 1,000 개: 보통 나무 1000, 레드블랙 17 (자바 TreeMap 과 같음)", () => {
    const keys = Array.from({ length: 1000 }, (_, i) => i);
    const t = redBlack(keys);
    expect(heightOf(t.root)).toBe(17);
    expect(walk(plain(keys), 999)).toHaveLength(1000);
  });
  it("고치는 사건의 차례: 35 는 안쪽 손자라 두 번 돌린다", () => {
    const t = redBlack([10, 20, 30, 40]);
    const x = insertPlain(t, 35)!;
    const steps: string[] = [];
    fixAfterInsertion(t, x, (step) => steps.push(step));
    expect(steps).toEqual(["clash", "inner", "paint", "rotate", "done"]);
  });
});
