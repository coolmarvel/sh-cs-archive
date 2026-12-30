import { describe as group, expect, it } from "vitest";
import { CASES, LEGS, STAMPS, describe, grown, legs, scenarios, spent, total } from "./frames";

group("느린 칸 찾기", () => {
  it("칸을 모두 더하면 마지막 시각이다", () => {
    expect(LEGS.map(spent)).toEqual([21, 100, 104, 162, 101]);
    expect(LEGS.reduce((sum, leg) => sum + spent(leg), 0)).toBe(STAMPS.rest * 1000);
  });

  it("셈한 보통 때는 잰 값과 한 칸에 몇 ms 만 다르다", () => {
    for (const leg of LEGS) expect(Math.abs(legs("normal")[leg] - spent(leg))).toBeLessThan(5);
  });

  it("한 가지만 나쁘면 그 칸만 길어진다", () => {
    expect(CASES.map(grown)).toEqual([
      [],
      ["dns"],
      ["tcp", "tls", "ask", "rest"],
      ["ask"],
      ["rest"],
    ]);
    expect(CASES.map(total)).toEqual([480, 760, 1280, 980, 680]);
  });

  it("줄은 하나씩 늘고 마지막에 되짚는다", () => {
    const [, compare] = scenarios("ko");
    expect(compare.frames.map(({ state }) => state.rows)).toEqual([1, 2, 3, 4, 5, 5]);
    expect(describe(compare.frames.at(-1)!.state)).toContain("app 980 ms (ask)");
  });
});
