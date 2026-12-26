import { describe, expect, it } from "vitest";
import { DELAY, DUE, SPOT, draw, most, sleepBetween, starts, wakeUps } from "./frames";

const wake = (accuracy: readonly number[]) =>
  wakeUps(DUE.map((due, i) => ({ due, accuracy: accuracy[i] })));

describe("늦게 울리는 timer (OS-012, CASE-507)", () => {
  it("여유가 1분이면 늘 그 서버의 자리에서 깨어난다", () => {
    for (const a of [0, 7, 39, 40, 41, 59, 130]) {
      const at = sleepBetween(a, a + 60);
      expect(at % 60).toBe(SPOT);
      expect(at).toBeGreaterThanOrEqual(a);
      expect(at).toBeLessThan(a + 60);
    }
  });

  it("여유가 짧으면 10초, 1초마다의 자리를 찾는다", () => {
    expect(sleepBetween(0, 10, 47)).toBe(7);
    expect(sleepBetween(12, 13, 47)).toBe(12);
  });

  it("셋을 한 번에 울리고, 여유를 줄인 것만 따로 울린다", () => {
    expect(wake([0, 0, 0]).map((w) => w.at)).toEqual([0, 10, 25]);
    expect(wake([60, 60, 60])).toEqual([{ at: 40, fired: [0, 1, 2] }]);
    expect(wake([1, 60, 60])).toEqual([
      { at: 0, fired: [0] },
      { at: 40, fired: [1, 2] },
    ]);
  });

  it("무작위로 늦추면 흩어지고, 날마다 다시 뽑는다", () => {
    const at = (setting: "none" | "random" | "fixed", day: 1 | 2) =>
      starts({ kind: "spread", setting, day });
    expect(most(at("none", 1))).toBe(4);
    expect(most(at("random", 1))).toBeLessThanOrEqual(2);
    expect(most(at("random", 2))).toBeLessThanOrEqual(2);
    expect(at("random", 1)).not.toEqual(at("random", 2));
    expect(at("fixed", 1)).toEqual(at("fixed", 2));
    expect(most(at("fixed", 1))).toBeLessThanOrEqual(2);
    for (const t of [...at("random", 1), ...at("random", 2), ...at("fixed", 1)]) {
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThan(DELAY);
    }
  });

  it("뽑는 값은 0 과 1 사이에 고르게 퍼진다", () => {
    const all = Array.from({ length: 400 }, (_, i) => draw(i % 20, Math.floor(i / 20)));
    for (let k = 0; k < 4; k++) {
      const n = all.filter((x) => x >= k / 4 && x < (k + 1) / 4).length;
      expect(n).toBeGreaterThan(60);
      expect(n).toBeLessThan(140);
    }
  });
});
