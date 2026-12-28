import { describe, expect, it } from "vitest";
import { askedTo, isFirst, scenarios, timesAsked } from "./frames";
import { TOP, asks, asksWithNotes, countAsks, ways } from "./stairs";

/** 오르는 방법을 하나하나 늘어놓아 센다 */
const listed = (n: number): string[] =>
  n === 0
    ? [""]
    : [...listed(n - 1).map((s) => `${s}1`), ...(n >= 2 ? listed(n - 2).map((s) => `${s}2`) : [])];

describe("CASE-610 같은 문제를 몇 번이나 푸나", () => {
  it("오르는 방법의 수는 하나하나 늘어놓은 것과 같다", () => {
    expect([1, 2, 3, 4, 5, 6].map(ways)).toEqual([1, 2, 3, 5, 8, 13]);
    for (let n = 1; n <= 12; n++) expect(new Set(listed(n)).size).toBe(ways(n));
  });

  it("여섯 칸이면 열다섯 번 묻고, 서로 다른 물음은 여섯이다", () => {
    const all = asks(TOP);
    expect(all).toHaveLength(15);
    expect([0, 1, 2, 4].map(askedTo)).toEqual([1, 3, 7, 15]);
    expect([6, 5, 4, 3, 2, 1].map(timesAsked)).toEqual([1, 1, 2, 3, 5, 3]);
    expect(all.filter((a) => isFirst(a.path))).toHaveLength(6);
  });

  it("칸이 늘 때 물은 수", () => {
    for (let n = 1; n <= 15; n++) expect(countAsks(n)).toBe(asks(n).length);
    expect([10, 20, 30, 40].map(countAsks)).toEqual([109, 13529, 1664079, 204668309]);
    expect(countAsks(40) / countAsks(30)).toBeCloseTo(123, 0);
  });

  it("적어 두면 아홉 번만 묻고 그 가운데 둘은 꺼내기만 한다", () => {
    const { asked, lookedUp } = asksWithNotes(TOP);
    expect(asked.map((a) => a.n)).toEqual([6, 5, 4, 3, 2, 1, 2, 3, 4]);
    expect(lookedUp.map((a) => a.n)).toEqual([3, 4]);
    expect(asksWithNotes(40).asked).toHaveLength(77);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 6, 4]);
  });
});
