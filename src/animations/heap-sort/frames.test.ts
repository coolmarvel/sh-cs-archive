import { describe as suite, expect, it } from "vitest";
import { firstBroken, itemsOf, keysOf, larger } from "../heap-in-an-array/heap";
import { START, TIES, heapSort, scenarios } from "./frames";

suite("힙 정렬 (CASE-564)", () => {
  it("일곱 값을 배열 하나로 정렬한다. 단계마다 앞쪽은 힙, 뒤쪽은 정렬된 칸이다", () => {
    const { heap, rounds } = heapSort(itemsOf(START));
    expect(keysOf(heap)).toEqual([7, 6, 5, 4, 1, 2, 3]);
    expect(rounds).toHaveLength(6);
    for (const r of rounds) {
      const keys = keysOf(r.fixed);
      const front = keys.slice(0, r.size);
      const back = keys.slice(r.size);
      expect(firstBroken(front, larger)).toBe(-1);
      expect(back).toEqual([...back].sort((a, b) => a - b));
      expect(Math.max(...front)).toBeLessThanOrEqual(back[0]);
    }
    expect(keysOf(rounds[5].fixed)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("맨 위를 바꾼 직후에는 힙이 아니고, 내리면 다시 힙이다", () => {
    const { rounds } = heapSort(itemsOf(START));
    expect(keysOf(rounds[0].swapped)).toEqual([3, 6, 5, 4, 1, 2, 7]);
    expect(firstBroken(keysOf(rounds[0].swapped).slice(0, 6), larger)).toBeGreaterThan(0);
    expect(keysOf(rounds[0].fixed)).toEqual([6, 4, 5, 3, 1, 2, 7]);
  });

  it("값이 같은 5A 와 5B 의 차례가 뒤집힌다", () => {
    expect(firstBroken(keysOf(TIES), larger)).toBe(-1);
    const { rounds } = heapSort(TIES);
    expect(rounds.at(-1)?.fixed.map((x) => x.label)).toEqual(["3", "5B", "5A"]);
  });

  it("무작위 배열 이백 개를 바르게 정렬한다", () => {
    let seed = 5;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 50;
    for (let n = 0; n < 200; n++) {
      const keys = Array.from({ length: n }, next);
      const { heap, rounds } = heapSort(itemsOf(keys));
      expect(keysOf(rounds.at(-1)?.fixed ?? heap)).toEqual([...keys].sort((a, b) => a - b));
    }
  });

  it("장면의 마지막은 힙이 비고 모두 정렬됨이다", () => {
    for (const s of scenarios("en")) expect(s.frames.at(-1)?.state.size).toBe(0);
  });
});
