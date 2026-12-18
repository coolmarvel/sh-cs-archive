import { describe as group, expect, it } from "vitest";
import { SSTHRESH, describe, next, scenarios } from "./frames";

group("느린 시작과 혼잡 회피 (NET-014)", () => {
  const states = scenarios("ko")[0].frames.map((f) => f.state);

  it("문턱 아래에서는 두 배, 문턱부터는 하나씩", () => {
    expect(states.at(-1)!.history).toEqual([2, 4, 8, 9, 10, 11, 12]);
    expect(next(6, SSTHRESH)).toBe(8);
    expect(next(8, SSTHRESH)).toBe(9);
  });

  it("느린 시작에서 는 조각 수는 돌아온 ACK 수와 같다", () => {
    for (const s of states) if (s.phase === "slow start") expect(s.grew).toBe(s.acks);
    expect(describe(states[4])).toBe(
      "round trip 3 | cwnd 2, 4, 8, 9 | 8 ACKs, +1 | congestion avoidance | ssthresh 8",
    );
  });
});
