import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { depthOf, firstBroken, itemsOf, keysOf, parentOf, push } from "../heap-in-an-array/heap";
import { BIG, START, input, scenarios } from "./frames";

const looksOf = (keys: readonly number[], key: number) => {
  const items = itemsOf(keys);
  return { looks: push(items, { id: "new", key }), items };
};

suite("힙에 넣기 (CASE-561)", () => {
  it("0 은 두 번 견주고 두 번 바꿔 맨 위로, 8 은 한 번 견주고 그 자리에", () => {
    expect([firstBroken(START), firstBroken(BIG)]).toEqual([-1, -1]);
    const zero = looksOf(START, 0);
    expect(zero.looks.map((l) => [l.at, l.other, l.swapped])).toEqual([
      [6, 2, true],
      [2, 0, true],
    ]);
    expect(keysOf(zero.items)).toEqual([0, 3, 1, 7, 4, 5, 2]);
    const eight = looksOf(START, 8);
    expect(eight.looks.map((l) => [l.at, l.other, l.swapped])).toEqual([[6, 2, false]]);
    expect(keysOf(eight.items)).toEqual([...START, 8]);
  });

  it("장면의 마지막 단계는 모두 힙이다", () => {
    for (const s of scenarios("ko")) {
      const last = s.frames.at(-1)?.state;
      expect(firstBroken(keysOf(last?.items ?? []))).toBe(-1);
      expect(last?.done).toBe(true);
    }
  });

  it("열넷에 1 을 넣으면 6, 2, 0번의 셋만 견준다", () => {
    const one = looksOf(BIG, 1);
    expect(one.looks.map((l) => l.other)).toEqual([6, 2, 0]);
    expect(one.looks.every((l) => l.swapped)).toBe(true);
  });

  it("무엇을 넣어도 많아야 맨 아래층의 깊이만큼 견준다. 천 개 가운데 마지막은 9, 백만 개는 19", () => {
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 1000;
    const items = itemsOf([]);
    for (let i = 0; i < 1000; i++) {
      const looks = push(items, { id: `x${i}`, key: next() });
      expect(looks.length).toBeLessThanOrEqual(depthOf(i));
      expect(looks.map((l) => l.other)).toEqual(
        looks.map((_, k) => {
          let at = i;
          for (let up = 0; up <= k; up++) at = parentOf(at);
          return at;
        }),
      );
    }
    expect(firstBroken(keysOf(items))).toBe(-1);
    expect([depthOf(999), depthOf(999_999)]).toEqual([9, 19]);
  });

  it("섞인 값은 평균 두 번 남짓, 작은 값부터면 한 번, 큰 값부터면 맨 위까지 견준다", () => {
    const n = 1000;
    const total = (keys: readonly number[]) => {
      const items = itemsOf([]);
      return keys.reduce((sum, key, i) => sum + push(items, { id: `x${i}`, key }).length, 0);
    };
    const rising = Array.from({ length: n }, (_, i) => i);
    let seed = 21;
    const next = (m: number) => Math.floor(((seed = (seed * 48271) % 2147483647) / 2147483647) * m);
    let sum = 0;
    for (let round = 0; round < 20; round++) {
      const keys = [...rising];
      for (let i = n - 1; i > 0; i--) {
        const j = next(i + 1);
        [keys[i], keys[j]] = [keys[j], keys[i]];
      }
      sum += total(keys) / n;
    }
    expect(sum / 20).toBeGreaterThan(2.1);
    expect(sum / 20).toBeLessThan(2.4);
    expect(total(rising)).toBe(n - 1);
    expect(total([...rising].reverse())).toBe(rising.reduce((all, i) => all + depthOf(i), 0));
    // 퀴즈의 백 개: 큰 것부터 480번, 작은 것부터 99번
    const hundred = rising.slice(0, 100);
    expect([total([...hundred].reverse()), total(hundred)]).toEqual([480, 99]);
  });
});

suite("직접 입력 (CASE-840)", () => {
  it("무엇을 넣어도 값 하나를 다 넣을 때마다 힙이다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { items } = frames[frames.length - 1].state;
      expect(keysOf(items).sort(), label).toEqual([...keys].sort());
      const whole = frames.filter((f) => f.state.done);
      expect(whole, label).toHaveLength(keys.length + 1);
      for (const { state } of whole) expect(firstBroken(keysOf(state.items)), label).toBe(-1);
    }
  });
});
