import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [far, short, round] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("TTL (NET-004, CASE-029)", () => {
  it("라우터 셋을 지나 61 로 도착하고, 목적지는 줄이지 않는다", () => {
    expect(far.map((s) => `${s.at} ${s.ttl}`)).toEqual(["A 64", "R1 63", "R2 62", "R3 61", "B 61"]);
    expect(far.at(-1)?.fate).toBe("arrived");
  });

  it("TTL 2 는 둘째 라우터에서 0 이 되어 버려지고, 알림이 A 로 돌아온다", () => {
    expect(say(short[2])).toBe("TTL 0 at R2 dropped");
    expect(say(short[4])).toBe("TTL 0 at R2 dropped | Time Exceeded at A");
    expect(short[4].notice?.path).toEqual(["R2", "R1", "A"]);
  });

  it("맴도는 패킷은 64번째 홉인 R2 에서 사라진다", () => {
    expect(round.map((s) => `${s.at} ${s.ttl}`)).toEqual([
      "A 64",
      "R2 62",
      "R3 61",
      "R2 60",
      "R3 1",
      "R2 0",
      "R2 0",
    ]);
    expect(round[5].fate).toBe("dropped");
    expect(say(round[6])).toBe("TTL 0 at R2 dropped | Time Exceeded at A | loop R2 R3");
  });
});
