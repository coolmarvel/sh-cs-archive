import { describe, expect, it } from "vitest";
import { describe as say, probe, scenarios } from "./frames";

const [all, quiet] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("TTL 로 길 찾기 (NET-004)", () => {
  it("탐침은 보낸 TTL 만큼 떨어진 라우터에서 멈추고, 4 는 목적지에 닿는다", () => {
    expect([1, 2, 3, 4, 9].map((ttl) => probe(ttl))).toEqual([
      { hop: 1, left: 0 },
      { hop: 2, left: 0 },
      { hop: 3, left: 0 },
      { hop: 4, left: 1 },
      { hop: 4, left: 6 },
    ]);
  });

  it("알림의 출발 주소가 모여 길이 된다", () => {
    expect(say(all.at(-1)!)).toBe(
      "1 198.51.100.1 | 2 198.51.100.2 | 3 198.51.100.3 | 4 203.0.113.20",
    );
  });

  it("답하지 않는 라우터는 별표지만, 다음 탐침은 그곳을 지나간다", () => {
    expect(say(quiet.at(-1)!)).toBe("1 198.51.100.1 | 2 * | 3 198.51.100.3 | 4 203.0.113.20");
  });
});
