import { describe as group, expect, it } from "vitest";
import { FAR, describe, hear, judge, scenarios } from "./frames";

const [spread, choose, quiet] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => describe(state)),
);

group("거리 벡터", () => {
  it("이웃의 거리에 1 을 더해 적는다. 처음 듣는 16 은 적지 않는다", () => {
    expect(hear(null, "B", 3)).toEqual({ hops: 4, via: "B" });
    expect(hear(null, "B", FAR)).toBeNull();
  });

  it("다른 이웃의 말은 더 짧을 때만, 지금 쓰는 이웃의 말은 나빠져도 받아들인다", () => {
    const now = { hops: 2, via: "E" } as const;
    expect(hear(now, "B", 3)).toBe(now);
    expect(hear(now, "B", 1)).toBe(now);
    expect(hear(now, "B", 0)).toEqual({ hops: 1, via: "B" });
    expect(hear(now, "E", 5)).toEqual({ hops: 6, via: "E" });
    expect(hear(now, "E", FAR)).toEqual({ hops: FAR, via: "E" });
    expect([
      judge(null, "B", 3),
      judge(now, "B", 3),
      judge(now, "B", 0),
      judge(now, "E", 5),
    ]).toEqual(["first", "longer", "shorter", "current"]);
  });

  it("소식은 한 홉씩 퍼지고 거리는 1, 2, 3, 4 가 된다", () => {
    expect(spread[0]).toContain("A unknown, B unknown, C unknown, D 1 attached");
    expect(spread[3]).toBe("A 4 via B, B 3 via C, C 2 via D, D 1 attached | B tells A 3");
  });

  it("장면의 차례가 규칙과 같다", () => {
    expect(choose.map((s) => s.split(" | ")[1])).toEqual([
      "A unknown",
      "A 4 via B",
      "A 2 via E",
      "A 2 via E",
      "A 6 via E",
      "A 4 via B",
    ]);
    expect(quiet.map((s) => s.split(" | ").slice(1, 3).join(" "))).toEqual([
      "quiet 0s A 4 via B",
      "quiet 90s A 4 via B",
      "quiet 180s A 16 via B",
      "quiet 240s A 16 via B",
      "quiet 300s A unknown",
    ]);
  });
});
