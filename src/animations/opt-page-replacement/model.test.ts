import { describe, expect, it } from "vitest";
import { BELADY_REFS, CLOCK_REFS, makeLoopRefs, makeRandomRefs, simulate } from "./model";

describe("page replacement policy engine", () => {
  it("matches Belady reference string fault counts across 3, 4, and 5 frames", () => {
    expect([3, 4, 5].map((n) => simulate("opt", n, BELADY_REFS).faults)).toEqual([7, 6, 5]);
    expect([3, 4, 5].map((n) => simulate("fifo", n, BELADY_REFS).faults)).toEqual([9, 10, 5]);
    expect([3, 4, 5].map((n) => simulate("lru", n, BELADY_REFS).faults)).toEqual([10, 8, 5]);
    expect([3, 4, 5].map((n) => simulate("clock", n, BELADY_REFS).faults)).toEqual([9, 10, 5]);
  });

  it("matches clock/dirty reference string faults and write-backs on 3 frames", () => {
    const opt = simulate("opt", 3, CLOCK_REFS);
    const clock = simulate("clock", 3, CLOCK_REFS);
    const lru = simulate("lru", 3, CLOCK_REFS);
    const fifo = simulate("fifo", 3, CLOCK_REFS);

    expect(opt.faults).toBe(5);
    expect(clock.faults).toBe(6);
    expect(clock.hits).toBe(4);
    expect(clock.writeBacks).toBe(1);
    expect(lru.faults).toBe(6);
    expect(fifo.faults).toBe(7);
    expect(fifo.writeBacks).toBe(2);
  });

  it("reproduces 0% hit rate on 50-page sequential loop in 49 frames for LRU and FIFO", () => {
    const loop = makeLoopRefs(50, 5);
    const lru = simulate("lru", 49, loop);
    const fifo = simulate("fifo", 49, loop);
    const opt = simulate("opt", 49, loop);

    expect(lru.faults).toBe(250);
    expect(lru.hits).toBe(0);
    expect(fifo.faults).toBe(250);
    expect(fifo.hits).toBe(0);
    expect(opt.faults).toBeLessThan(65);
  });

  it("verifies LRU stack property (C(N) subset of C(N+1)) over 300 random strings", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const refs = makeRandomRefs(seed * 7919, 24, 7);
      const r3 = simulate("lru", 3, refs);
      const r4 = simulate("lru", 4, refs);
      expect(r4.faults).toBeLessThanOrEqual(r3.faults);
      for (let i = 0; i < refs.length; i++) {
        const set4 = new Set(r4.steps[i].pagesAfter);
        for (const p of r3.steps[i].pagesAfter) {
          expect(set4.has(p)).toBe(true);
        }
      }
    }
  });

  it("observes rare Belady anomalies for FIFO across 20,000 random strings", () => {
    let anomalies = 0;
    for (let seed = 1; seed <= 20000; seed++) {
      const refs = makeRandomRefs(seed, 20, 6);
      if (simulate("fifo", 4, refs).faults > simulate("fifo", 3, refs).faults) {
        anomalies++;
      }
    }
    expect(anomalies).toBeGreaterThan(0);
    expect(anomalies).toBeLessThan(100);
  });
});
