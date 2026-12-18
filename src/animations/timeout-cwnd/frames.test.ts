import { describe as group, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

group("시간 초과와 혼잡 창 (NET-014)", () => {
  const states = scenarios("ko")[0].frames.map((f) => f.state);
  const end = states.at(-1)!;

  it("기다림은 300, 600 ms 로 두 배가 되고 창은 1 로 떨어졌다가 다시 자란다", () => {
    expect(end.waits).toEqual([
      { from: 0, to: 300 },
      { from: 300, to: 900 },
    ]);
    expect(end.towers.map((t) => [t.at, t.cwnd])).toEqual([
      [0, 8],
      [300, 1],
      [900, 1],
      [1000, 2],
      [1100, 4],
      [1200, 5],
    ]);
  });

  it("ssthresh 는 첫 시간 초과에서 4 로 정해지고 되풀이해도 그대로다 (RFC 5681 3.1절)", () => {
    expect(states.map((s) => s.ssthresh)).toEqual([null, null, 4, 4, 4, 4, 4, 4]);
    expect(describe(states[3])).toContain("silent 300 to 900 ms");
  });
});
