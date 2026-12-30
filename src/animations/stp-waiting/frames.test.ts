import { describe, expect, it } from "vitest";
import { scenarios, MEASURED } from "./frames";
import { FORWARD_DELAY, MAX_AGE, phaseAt, planFrom, rowAt } from "./timer";

const [boot, near, far] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

describe("CASE-713 30초와 50초", () => {
  it("경계: 듣기는 14.9초까지, 배우기는 29.9초까지, 30초부터 전달", () => {
    expect([0, 14.9, 15, 29.9, 30, 300].map((t) => phaseAt(0, t))).toEqual([
      "listening",
      "listening",
      "learning",
      "learning",
      "forwarding",
      "forwarding",
    ]);
  });

  it("먼 선이 끊기면 앞에 20초가 붙어 50초다", () => {
    expect(planFrom(MAX_AGE).map(({ from }) => from)).toEqual([0, 20, 35, 50]);
    expect([0, 19.9, 20, 35, 50].map((t) => rowAt(MAX_AGE, t))).toEqual([0, 0, 1, 2, 3]);
    expect(planFrom(0)).toHaveLength(3);
  });

  it("실험에서 끊긴 시간은 셈한 시간보다 길고 2초를 넘지 않는다", () => {
    const near30 = 2 * FORWARD_DELAY;
    for (const [real, plan] of [
      [MEASURED.boot, near30],
      [MEASURED.near, near30],
      [MEASURED.far, MAX_AGE + near30],
    ]) {
      expect(real).toBeGreaterThan(plan);
      expect(real).toBeLessThan(plan + 2);
    }
  });

  it("장면: 전달이 되는 단계에서만 길이 열린다", () => {
    const ways = (frames: typeof boot) => frames.map((s) => s.way.join("-"));
    expect(ways(boot)).toEqual(["", "", "", "c-3-1-a", "c-3-1-a"]);
    expect(ways(near)).toEqual(["c-3-1-a", "", "", "c-3-2-1-a"]);
    expect(ways(far)).toEqual(["", "", "", "", "b-2-3-1-a", "b-2-3-1-a"]);
    expect(far.map((s) => s.clock)).toEqual([0, 2, 20, 35, 50, 50]);
    // 켤 때는 B 와 C 가 함께 기다리고, 선이 끊기면 그 선에 기대던 PC 만 기다린다
    expect([boot[0], near[1], far[0]].map((s) => s.alone.join(""))).toEqual(["bc", "c", "b"]);
  });
});
