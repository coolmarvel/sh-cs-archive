import { describe, expect, it } from "vitest";
import { TABLE, describe as say, matches, pick, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("라우팅 표 따라가기 (NET-006)", () => {
  it("목적지마다 나가는 길", () => {
    expect(states.filter((s) => s.packet?.at === "out").map(say)).toEqual([
      "to 192.168.0.30 | 192.168.0.0/24 via nobody dev eth0 | sent",
      "to 10.20.1.5 | 10.20.0.0/16 via nobody dev tun0 | sent",
      "to 203.0.113.20 | 0.0.0.0/0 via 192.168.0.1 dev eth0 | sent",
    ]);
  });

  it("처음과 끝은 패킷 없이 세 줄을 모두 보인다", () => {
    expect(states.flatMap((s, i) => (s.all ? [[i, s.all, s.packet]] : []))).toEqual([
      [1, "exits", null],
      [states.length - 1, "sum", null],
    ]);
  });

  it("기본 경로는 모든 목적지와 맞지만 다른 줄이 없을 때만 고른다", () => {
    const fallback = TABLE.find((r) => r.len === 0)!;
    for (const dst of ["192.168.0.30", "10.20.1.5", "203.0.113.20"])
      expect(matches(fallback, dst)).toBe(true);
    expect(pick("192.168.0.30").id).toBe("lan");
    expect(states.find((s) => s.missed.length)!.missed).toEqual(["lan", "vpn"]);
  });
});
