import { describe as group, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

group("빠른 재전송과 빠른 회복 (NET-014, RFC 5681 3.2절)", () => {
  const states = scenarios("ko")[0].frames.map((f) => f.state);

  it("창은 8 에서 4, 7, 11 을 거쳐 4 로 간다", () => {
    expect(states.map((s) => s.cwnd)).toEqual([8, 8, 8, 4, 7, 11, 11, 11, 4]);
    expect(states.map((s) => s.ssthresh)).toEqual([null, null, null, 4, 4, 4, 4, 4, 4]);
  });

  it("중복 ACK 는 모두 빠진 1 을 부르고, 구멍이 메워지면 9 를 부른다", () => {
    expect(states[1].acks.map((a) => a.want)).toEqual([1, 1, 1]);
    expect(states[5].acks.map((a) => a.want)).toEqual([1, 1, 1, 1]);
    expect(states[7].acks.map((a) => a.want)).toEqual([9]);
  });

  it("고치는 동안 새 조각 9, 10, 11 이 나가고, 끝나면 길에 넷이 있다", () => {
    expect(states[6].road.map((p) => p.n)).toEqual([1, 9, 10, 11]);
    expect(states[8].road.map((p) => p.n)).toEqual([9, 10, 11, 12]);
    expect(describe(states[4])).toContain("cwnd 7 (4 + 3)");
  });
});
