import { describe as suite, expect, it } from "vitest";
import {
  comparesDown,
  depthOf,
  firstBroken,
  itemsOf,
  keysOf,
  siftDown,
} from "../heap-in-an-array/heap";
import { K, STREAM, keepLargest, scenarios } from "./frames";

suite("가장 큰 k 개 (CASE-565)", () => {
  it("여덟 값에서 7, 8, 9 를 남기고 다섯을 버린다. 문지기는 2, 4, 7 로 커진다", () => {
    const steps = keepLargest(STREAM, K);
    const last = steps.at(-1);
    expect(keysOf(last?.heap ?? []).sort()).toEqual([7, 8, 9]);
    expect(last?.away).toBe(5);
    expect(steps.slice(2).map((s) => s.heap[0].key)).toEqual([2, 4, 4, 7, 7, 7]);
    expect(steps.map((s) => s.verdict)).toEqual([
      "in",
      "in",
      "in",
      "in",
      "away",
      "in",
      "away",
      "away",
    ]);
    for (const s of steps) {
      expect(s.heap.length).toBeLessThanOrEqual(K);
      expect(firstBroken(keysOf(s.heap))).toBe(-1);
    }
  });

  it("언제 멈추어도 그때까지의 가장 큰 k 개와 같다", () => {
    let seed = 9;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 60;
    for (let k = 1; k < 9; k++) {
      const stream = Array.from({ length: 80 }, next);
      keepLargest(stream, k).forEach((s, i) => {
        const best = stream
          .slice(0, i + 1)
          .sort((a, b) => b - a)
          .slice(0, k);
        expect(keysOf(s.heap).sort((a, b) => b - a)).toEqual(best);
      });
    }
  });

  it("작은 것부터 오면 모두 한 번씩 들어오고, 큰 것부터 오면 처음 k 개만 들어온다", () => {
    const rising = Array.from({ length: 50 }, (_, i) => i);
    const entered = (stream: readonly number[]) =>
      keepLargest(stream, K).filter((s) => s.verdict === "in").length;
    expect(entered(rising)).toBe(50);
    expect(entered([...rising].reverse())).toBe(K);
  });

  it("작은 것부터 올 때 하나가 내려가는 층은 많아야 힙의 높이, 견줌은 한 층에 많아야 두 번이다", () => {
    for (const k of [3, 10, 100]) {
      const heap = itemsOf(Array.from({ length: k }, (_, i) => i));
      for (let key = k; key < k + 500; key++) {
        heap[0] = { id: `n${key}`, key };
        const looks = siftDown(heap, 0);
        expect(looks.length).toBeLessThanOrEqual(depthOf(k - 1));
        expect(comparesDown(looks, k)).toBeLessThanOrEqual(2 * depthOf(k - 1));
      }
    }
  });

  it("거꾸로 둔 시나리오는 같은 세 값으로 시작해 작은 값이 위인 모양으로 끝난다", () => {
    const frames = scenarios("ko")[1].frames;
    expect(keysOf(frames[0].state.heap)).toEqual([9, 4, 7]);
    expect(keysOf(frames[3].state.heap)).toEqual([4, 9, 7]);
    // 첫 시나리오에서 다섯 개를 본 때와 같은 셋이다
    expect(keysOf(keepLargest(STREAM, K)[4].heap).sort()).toEqual([4, 7, 9]);
  });
});
