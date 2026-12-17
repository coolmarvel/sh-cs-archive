import { describe, expect, it } from "vitest";
import { next, scenarios } from "./frames";

const [alive, gone] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("ARP 캐시 한 줄의 상태 (NET-005)", () => {
  it("B 가 살아 있으면 한 바퀴 돌아 REACHABLE 로 돌아온다", () => {
    expect(alive.map((s) => s.nud)).toEqual([
      "INCOMPLETE",
      "REACHABLE",
      "REACHABLE",
      "STALE",
      "DELAY",
      "PROBE",
      "REACHABLE",
    ]);
    expect(alive[0].mac).toBeNull();
    expect(alive.slice(1).every((s) => s.mac !== null)).toBe(true);
  });

  it("B 가 꺼졌으면 직접 세 번 묻고 FAILED, 모두에게 묻는 것은 다음에 보낼 때다", () => {
    expect(gone.map((s) => s.nud)).toEqual([
      "STALE",
      "DELAY",
      "PROBE",
      "FAILED",
      "INCOMPLETE",
      "FAILED",
    ]);
    expect(gone.map((s) => s.mac !== null)).toEqual([true, true, true, false, false, false]);
  });

  it("시간은 앞으로만 가고, DELAY 는 5초다", () => {
    for (const states of [alive, gone]) {
      const t = states.map((s) => s.seconds);
      expect([...t].sort((a, b) => a - b)).toEqual(t);
      const delay = states.findIndex((s) => s.nud === "DELAY");
      expect(states[delay + 1].seconds - states[delay].seconds).toBe(5);
    }
  });

  it("DELAY 동안 윗계층의 소식이 오면 묻지 않고 돌아간다. 없는 길은 오류다", () => {
    expect(next("DELAY", "progress")).toBe("REACHABLE");
    expect(() => next("STALE", "timeout")).toThrow();
  });
});
