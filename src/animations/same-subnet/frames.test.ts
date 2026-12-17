import { describe, expect, it } from "vitest";
import { describe as say, judge, scenarios } from "./frames";

const [same, mixed] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("같은 서브넷인가 (NET-006)", () => {
  it("마스크가 바뀌면 답도 바뀐다", () => {
    expect(judge("a", 24)).toEqual({ host: "a", mine: "192.0.2.0", peer: "192.0.2.0", same: true });
    expect(judge("a", 26)).toEqual({
      host: "a",
      mine: "192.0.2.0",
      peer: "192.0.2.64",
      same: false,
    });
    expect(judge("b", 24).same).toBe(true);
  });

  it("둘 다 /24 면 라우터를 거치지 않는다", () => {
    expect(same.some((s) => s.packet?.at === "router")).toBe(false);
    expect(say(same[4])).toBe(
      "A /24, B /24 | B sees 192.0.2.0 and 192.0.2.0: same subnet | reply at A",
    );
  });

  it("A 만 /26 이면 요청은 라우터를 거치고 답장은 바로 온다", () => {
    expect(mixed.flatMap((s) => (s.packet ? [[s.packet.from, s.packet.at]] : []))).toEqual([
      ["a", "router"],
      ["a", "b"],
      ["b", "a"],
    ]);
    expect(say(mixed.at(-1)!)).toBe(
      "A /26, B /24 | A sees 192.0.2.0 and 192.0.2.64: different subnet, B sees 192.0.2.0 and 192.0.2.0: same subnet | no packet",
    );
    expect(say(mixed[2])).toContain("A sees 192.0.2.0 and 192.0.2.64: different subnet");
  });
});
