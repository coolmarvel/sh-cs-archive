import { describe as suite, expect, it } from "vitest";
import { HEAP, NOT_A_HEAP, describe, pathDown, scenarios } from "./frames";
import { depthOf, firstBroken, leftOf, parentOf, rightOf } from "./heap";

suite("배열에 담은 힙 (CASE-560)", () => {
  it("부모와 자식을 찾는 셈은 서로 거꾸로다", () => {
    for (let i = 0; i < 5000; i++) {
      expect(parentOf(leftOf(i))).toBe(i);
      expect(parentOf(rightOf(i))).toBe(i);
    }
    expect([leftOf(1), rightOf(1), parentOf(5), parentOf(6)]).toEqual([3, 4, 2, 2]);
  });

  it("위에서부터 왼쪽부터 번호를 매기면 i 번은 floor(log2(i + 1)) 층이다", () => {
    expect([0, 1, 2, 3, 6, 7, 14, 15].map((i) => depthOf(i))).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
    // 백만 칸이어도 맨 끝은 19층 아래
    expect(depthOf(999_999)).toBe(19);
    expect(depthOf(999)).toBe(9);
  });

  it("1부터 7까지로 만들 수 있는 힙은 80가지이고, 정렬된 배열도 그 하나다", () => {
    let heaps = 0;
    const orders = (left: number[], used: number[]) => {
      if (left.length === 0 && firstBroken(used) < 0) heaps++;
      left.forEach((x, i) => orders([...left.slice(0, i), ...left.slice(i + 1)], [...used, x]));
    };
    orders([1, 2, 3, 4, 5, 6, 7], []);
    expect(heaps).toBe(80);
    expect(firstBroken([1, 2, 3, 4, 5, 6, 7])).toBe(-1);
  });

  it("장면의 첫 배열은 힙이고 둘째는 3번에서 어긋난다", () => {
    expect(firstBroken(HEAP)).toBe(-1);
    expect(firstBroken(NOT_A_HEAP)).toBe(3);
    const last = scenarios("ko")[2].frames.at(-1)?.state;
    expect(firstBroken(last?.keys ?? [])).toBe(-1);
  });

  it("맨 위에서 내려가는 길은 어느 길이나 작아지지 않고, 가장 작은 값은 0번이다", () => {
    for (let i = 0; i < HEAP.length; i++) {
      const keys = pathDown(i).map((k) => HEAP[k]);
      expect(keys).toEqual([...keys].sort((a, b) => a - b));
    }
    expect(Math.min(...HEAP)).toBe(HEAP[0]);
    expect([...HEAP]).not.toEqual([...HEAP].sort((a, b) => a - b));
  });

  it("설명에 적은 셈이 맞다", () => {
    const [, two] = scenarios("en")[0].frames;
    expect(two.state.found).toEqual([3, 4]);
    expect(describe(two.state)).toBe(
      "heap array 1 3 2 7 4 5 6, looking at 1 (3), related 3 4, good links 0",
    );
  });
});
