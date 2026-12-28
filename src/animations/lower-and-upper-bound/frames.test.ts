import { describe as suite, expect, it } from "vitest";
import { VALUES, boundary, cuts, yes } from "./frames";

suite("경계 찾기 (CASE-548)", () => {
  it("20 의 첫 자리는 1, 다음 자리는 4 이고 빼면 개수 3 이다", () => {
    expect(boundary(VALUES, "atLeast", 20)).toBe(1);
    expect(boundary(VALUES, "above", 20)).toBe(4);
    expect(cuts(VALUES, "atLeast", 20).map((c) => c.mid)).toEqual([null, 4, 2, 1, 0]);
    expect(cuts(VALUES, "above", 20).map((c) => c.mid)).toEqual([null, 4, 2, 3]);
  });

  it("없는 값은 두 물음의 답이 같고, 그 자리가 넣을 자리다", () => {
    for (const key of [5, 25, 35, 45, 60]) {
      const at = boundary(VALUES, "atLeast", key);
      expect(boundary(VALUES, "above", key)).toBe(at);
      const next = [...VALUES.slice(0, at), key, ...VALUES.slice(at)];
      expect(next).toEqual([...next].sort((a, b) => a - b));
    }
    expect(boundary(VALUES, "atLeast", 25)).toBe(4);
    expect(boundary(VALUES, "atLeast", 60)).toBe(8);
  });

  it("단계마다 왼쪽은 모두 아니오, 오른쪽은 모두 예다", () => {
    for (const ask of ["atLeast", "above"] as const)
      for (const key of [5, 10, 20, 25, 40, 50, 60])
        for (const c of cuts(VALUES, ask, key)) {
          VALUES.slice(0, c.lo).forEach((x) => expect(yes(ask, x, key)).toBe(false));
          VALUES.slice(c.hi).forEach((x) => expect(yes(ask, x, key)).toBe(true));
        }
  });

  it("20 이상 40 미만은 두 경계를 빼서 4개다", () => {
    expect(boundary(VALUES, "atLeast", 40) - boundary(VALUES, "atLeast", 20)).toBe(4);
    expect(VALUES.filter((x) => x >= 20 && x < 40)).toHaveLength(4);
  });
});
