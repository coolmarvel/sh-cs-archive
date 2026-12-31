import { describe as group, expect, it } from "vitest";
import { COUNT, DRAWS, NEWS, loads, pick, scenarios, send } from "./frames";

const [one, two, stale] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("둘만 뽑아 덜 바쁜 쪽으로", () => {
  it("뽑기는 늘 같고 서로 다른 둘이다", () => {
    expect(DRAWS).toHaveLength(COUNT);
    expect(DRAWS.every(([a, b]) => a !== b)).toBe(true);
    expect(DRAWS.slice(0, 5).map((d) => d.map((k) => k + 1))).toEqual([
      [7, 3],
      [1, 4],
      [2, 5],
      [1, 8],
      [2, 6],
    ]);
  });

  it("하나만 뽑으면 셋이 몰린 서버와 노는 서버 셋이 생긴다", () => {
    expect(loads(one.at(-1)!)).toEqual([2, 3, 0, 0, 1, 1, 1, 0]);
    expect(loads(one[2]).filter((n) => n === 0)).toHaveLength(5);
  });

  it("같은 뽑기에서 둘을 견주면 가장 많은 곳이 둘이다", () => {
    expect(loads(two.at(-1)!)).toEqual([1, 2, 0, 1, 1, 1, 1, 1]);
    expect(two[2].to.at(-1)).toBe(7);
    expect(two[3].to.at(-1)).toBe(5);
  });

  it("소식이 멈춰 있으면 가장 적은 곳을 고르는 여덟이 모두 한 곳으로 간다", () => {
    expect(new Set(send("best", COUNT, NEWS))).toEqual(new Set([3]));
    expect(loads(stale[2])).toEqual([2, 1, 3, 8, 2, 1, 2, 3]);
    expect(loads(stale.at(-1)!)).toEqual([3, 4, 3, 2, 3, 1, 3, 3]);
    expect(pick("best", 0, NEWS)).toBe(3);
  });
});
