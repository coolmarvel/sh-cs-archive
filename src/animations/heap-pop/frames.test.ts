import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  comparesDown,
  depthOf,
  firstBroken,
  itemsOf,
  keysOf,
  pop,
  push,
  siftDown,
} from "../heap-in-an-array/heap";
import { START, input, moved, scenarios } from "./frames";

suite("힙에서 꺼내기 (CASE-562)", () => {
  it("1 을 꺼내면 6 이 두 층을 내려가고 2 가 맨 위에 온다", () => {
    const items = itemsOf(START);
    const { out, looks } = pop(items);
    expect(out.key).toBe(1);
    expect(looks.map((l) => [l.at, l.other, l.swapped])).toEqual([
      [0, 2, true],
      [2, 5, true],
    ]);
    expect(keysOf(items)).toEqual([2, 3, 5, 7, 4, 6]);
    expect(firstBroken(keysOf(items))).toBe(-1);
    // 자식이 둘인 층에서 두 번, 하나인 층에서 한 번
    expect(comparesDown(looks, items.length)).toBe(3);
  });

  it("큰 자식과 바꾸면 2번에서 규칙이 깨지고, 작은 자식과 바꾸면 깨지지 않는다", () => {
    const top = moved(itemsOf(START));
    expect(keysOf(top)).toEqual([6, 3, 2, 7, 4, 5]);
    const wrong = scenarios("ko")[1].frames[1].state;
    expect(keysOf(wrong.items)).toEqual([3, 6, 2, 7, 4, 5]);
    expect(firstBroken(keysOf(wrong.items))).toBe(2);
    expect(wrong.bad).toBe(2);
  });

  it("끝까지 꺼내면 정렬된 차례로 나온다", () => {
    const last = scenarios("en")[2].frames.at(-1)?.state;
    expect(keysOf(last?.out ?? [])).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(last?.items).toEqual([]);
  });

  it("천 개에서 하나 꺼낼 때 많아야 18번 견준다. 층마다 두 번이다", () => {
    let seed = 3;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 100_000;
    const items = itemsOf([]);
    for (let i = 0; i < 1000; i++) push(items, { id: `x${i}`, key: next() });
    let before = -1;
    while (items.length) {
      const n = items.length;
      const { out, looks } = pop(items);
      expect(out.key).toBeGreaterThanOrEqual(before);
      before = out.key;
      if (n > 1) expect(comparesDown(looks, n - 1)).toBeLessThanOrEqual(2 * depthOf(n - 1));
    }
    // 하나를 꺼내면 맨 끝 번호가 하나 줄어든다. 천 개에서 18, 백만 개에서 38
    expect([2 * depthOf(998), 2 * depthOf(999_998)]).toEqual([18, 38]);
  });

  it("하나 남은 힙에서 꺼내면 비고, 꺼내자마자 넣을 때는 한 번만 내려도 힙이다", () => {
    const one = itemsOf([5]);
    expect(pop(one).out.key).toBe(5);
    expect(one).toEqual([]);
    for (const key of [0, 4, 9]) {
      const items = itemsOf(START);
      items[0] = { id: "new", key };
      siftDown(items, 0);
      expect(firstBroken(keysOf(items))).toBe(-1);
      expect(keysOf(items).sort()).toEqual([2, 3, 4, 5, 6, 7, key].sort());
    }
  });
});

suite("직접 입력 (CASE-840)", () => {
  it("무엇을 넣어도 작은 것부터 나오고, 남은 것은 늘 힙이다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { items, out } = frames[frames.length - 1].state;
      expect(items, label).toEqual([]);
      expect(keysOf(out), label).toEqual([...keys].sort((a, b) => a - b));
      for (const { state } of frames.filter((f) => f.state.done))
        expect(firstBroken(keysOf(state.items)), label).toBe(-1);
    }
  });
});
