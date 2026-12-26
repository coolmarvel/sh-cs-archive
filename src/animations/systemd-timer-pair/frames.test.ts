import { describe, expect, it } from "vitest";
import { stamp } from "../systemd-calendar-events/model";
import { LENGTH, RUNS, pendingAt, runningAt, scenarios, timerRuns, type PairState } from "./frames";

describe("timer 와 service 의 짝 (OS-012, CASE-506)", () => {
  it("켠 때 다음의 2시, 그다음 날의 2시를 기다린다", () => {
    const pair = scenarios("ko")[0].frames.map((f) => f.state as PairState);
    expect(pair.map((s) => (s.next === null ? null : stamp(s.next)))).toEqual([
      null,
      "Sat 2026-12-19 02:00:00",
      null,
      "Sun 2026-12-20 02:00:00",
      "Sun 2026-12-20 02:00:00",
    ]);
    // 서비스가 도는 동안에만 timer 의 SUB 가 running 이다
    for (const s of pair) expect(s.timer === "running").toBe(s.service === "start");
  });

  it("간격보다 오래 걸려도 겹치지 않고, 밀린 때는 하나로 합쳐진다", () => {
    expect(RUNS.map((r) => r.from)).toEqual([0, 7, 14, 21]);
    expect(RUNS.map((r) => r.due)).toEqual([[0], [5], [10], [15, 20]]);
    for (let i = 1; i < RUNS.length; i++)
      expect(RUNS[i].from).toBeGreaterThanOrEqual(RUNS[i - 1].from + LENGTH);
    // 옛 실험: 10초마다 울리는 timer 에 25초짜리 일. 두 번째는 첫 실행이 끝난 직후였다
    expect(timerRuns(2)[1]).toEqual({ from: 7, due: [5] });
  });

  it("장면의 글이 말하는 때와 상태가 맞는다", () => {
    expect([0, 5, 7, 14, 21].map(runningAt)).toEqual([0, 0, 1, 2, 3]);
    expect(pendingAt(5)).toEqual([5]);
    expect(pendingAt(7)).toEqual([]);
    expect(pendingAt(20)).toEqual([15, 20]);
    expect(pendingAt(21)).toEqual([]);
  });
});
