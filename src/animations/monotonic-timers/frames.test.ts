import { describe, expect, it } from "vitest";
import { LENGTH, history, runningIn, scenarios, simulate } from "./frames";

const from = (...args: Parameters<typeof simulate>) => simulate(...args).runs.map((r) => r.from);

describe("지난 시간으로 재는 timer (OS-012, CASE-508)", () => {
  it("OnUnitActiveSec 은 시작한 때부터, OnUnitInactiveSec 은 끝난 때부터 잰다", () => {
    expect(from({ OnBootSec: 10, OnUnitActiveSec: 30 }, 100)).toEqual([10, 40, 70, 100]);
    expect(from({ OnBootSec: 10, OnUnitInactiveSec: 30 }, 100)).toEqual([10, 50, 90]);
  });

  it("OnBootSec 은 한 번만 쓴다", () => {
    expect(simulate({ OnBootSec: 10 }, 100)).toMatchObject({ runs: [{ from: 10 }], next: null });
  });

  it("시작한 적이 없으면 울리지 않고, 손으로 시작하면 그때부터 잰다", () => {
    expect(simulate({ OnUnitActiveSec: 30 }, 1000)).toEqual({ runs: [], next: null });
    const after = simulate({ OnUnitActiveSec: 30 }, 65, 55);
    expect(after.runs).toEqual([{ from: 55, why: null }]);
    expect(after.next).toEqual({ by: "OnUnitActiveSec", from: 55, to: 85 });
  });

  it("간격보다 오래 걸리면 끝나자마자 다시 시작한다", () => {
    expect(from({ OnBootSec: 0, OnUnitActiveSec: 5 }, 25)).toEqual([0, LENGTH, 2 * LENGTH]);
  });

  it("장면의 글이 말하는 때와 맞는다", () => {
    const [start, end, alone] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
    expect(start.map(runningIn)).toEqual([-1, 0, -1, 1, 2]);
    expect(end.map(runningIn)).toEqual([0, -1, 1, -1]);
    expect(history(end[1]).next).toEqual({ by: "OnUnitInactiveSec", from: 20, to: 50 });
    expect(history(alone[1])).toEqual({ runs: [], next: null });
    expect(history(alone[2]).next?.to).toBe(85);
  });
});
