import { describe, expect, it } from "vitest";
import { DOORS, opens, reaches, scenarios } from "./frames";

const results = (n: number) =>
  scenarios("ko")[n].frames.flatMap(({ state: { visit: v } }) =>
    v ? [`${v.who}-${v.door}-${v.ok}`] : [],
  );

describe("0.0.0.0 과 127.0.0.1 (NET-013)", () => {
  it("127.0.0.1 에 묶으면 그 주소로 부른 손님만 받는다", () => {
    expect(results(0)).toEqual(["local-loop-true", "pc1-lan-false", "local-lan-false"]);
  });

  it("0.0.0.0 은 모든 문을 연다", () => {
    expect(DOORS.every((d) => opens("0.0.0.0", d))).toBe(true);
    expect(results(1).every((r) => r.endsWith("true"))).toBe(true);
  });

  it("카드 주소 하나에 묶으면 루프백도 거절한다", () => {
    expect(results(2)).toEqual([
      "pc1-lan-true",
      "pc2-vpn-false",
      "local-loop-false",
      "local-lan-true",
    ]);
  });

  it("밖의 PC 가 127.0.0.1 로 들어오는 장면은 없다", () => {
    expect(reaches("pc1", "loop")).toBe(false);
    for (const s of scenarios("ko"))
      for (const { state } of s.frames)
        if (state.visit) expect(reaches(state.visit.who, state.visit.door)).toBe(true);
  });
});
