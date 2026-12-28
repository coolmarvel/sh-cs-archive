import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type GroupState } from "./frames";

const [apart, crowd, delay] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const done = (s: GroupState) => s.txs.filter((t) => t.state === "committed").length;
const score = (s: GroupState) => [done(s), s.flushes];

describe("모아서 내리기 장면", () => {
  it("띄엄띄엄 오면 확정마다 한 번씩 내린다", () => {
    expect(apart.map(score)).toEqual([
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 3],
      [3, 3],
    ]);
  });

  it("몰려오면 뒤의 셋이 한 번에 내려간다", () => {
    expect(crowd[1].batch).toEqual(["T1"]);
    expect(crowd[3].batch).toEqual(["T2", "T3", "T4"]);
    expect(crowd[3].leader).toBe("T2");
    expect(score(crowd[4])).toEqual([4, 2]);
  });

  it("먼저 떠난 내리기에는 나중에 온 기록이 실리지 않는다", () => {
    expect(crowd[2].txs.map((t) => t.record)).toEqual(["disk", "memory", "memory", "memory"]);
  });

  it("조금 기다리면 셋이 한 번에 내려간다", () => {
    expect(delay[0].holding).toBe(true);
    expect(delay[2].batch).toEqual(["T1", "T2", "T3"]);
    expect(score(delay[3])).toEqual([3, 1]);
  });

  it("답은 기록이 디스크에 있을 때만 받는다", () => {
    for (const s of [...apart, ...crowd, ...delay])
      for (const t of s.txs) expect(t.state === "committed").toBe(t.record === "disk");
  });

  it("말로 옮긴 상태", () => {
    expect(say(crowd[3])).toContain("내리는 중: T2, T3, T4");
    expect(say(delay[0])).toContain("T1: 일부러 기다림");
  });
});
