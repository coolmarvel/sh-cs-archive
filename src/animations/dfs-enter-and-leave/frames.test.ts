import { describe, expect, it } from "vitest";
import { FOLDERS, INSIDE, NUMBERS, OWN, STEPS, TOTAL, holds, scenarios } from "./frames";
import { entered, exited } from "../dfs-one-way-down/walk";

const [numbers, sizes, bars] = scenarios("ko");

describe("들어갈 때와 나올 때 (DSA-002)", () => {
  it("CASE-598: 폴더마다 번호 둘, 모두 열넷이고 나온 차례는 안쪽이 먼저다", () => {
    expect(NUMBERS).toEqual({
      A: [1, 14],
      B: [2, 7],
      C: [8, 13],
      D: [3, 4],
      E: [5, 6],
      F: [9, 10],
      G: [11, 12],
    });
    expect(entered(STEPS).join("")).toBe("ABDECFG");
    expect(exited(STEPS).join("")).toBe("DEBFGCA");
    expect(numbers.frames.map((f) => f.state.clock)).toEqual([1, 2, 3, 4, 6, 7, 13, 14]);
  });

  it("나올 때 더하면 안쪽 폴더의 합을 이미 안다", () => {
    expect(TOTAL).toEqual({ D: 5, E: 3, B: 10, F: 4, G: 2, C: 7, A: 18 });
    expect(TOTAL.A).toBe(FOLDERS.reduce((n, id) => n + OWN[id], 0));
    for (const { state } of sizes.frames)
      for (const id of state.left)
        for (const x of INSIDE[id])
          expect(state.left.indexOf(x)).toBeLessThan(state.left.indexOf(id));
  });

  it("번호가 품는 것과 안에 있는 것이 같고, 두 막대는 걸치지 않는다", () => {
    const inside = (outer: string, x: string): boolean =>
      INSIDE[outer].some((c) => c === x || inside(c, x));
    for (const a of FOLDERS)
      for (const b of FOLDERS) {
        expect(holds(a, b)).toBe(inside(a, b));
        if (a === b) continue;
        const [a0, a1] = NUMBERS[a];
        const [b0, b1] = NUMBERS[b];
        expect(a1 < b0 || b1 < a0 || holds(a, b) || holds(b, a)).toBe(true);
      }
    expect(bars.frames.map((f) => f.state.ask && holds(...f.state.ask))).toEqual([
      null,
      true,
      false,
      null,
    ]);
  });
});
