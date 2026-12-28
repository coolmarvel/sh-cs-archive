import { describe, expect, it } from "vitest";
import { byId, placeText } from "../pages-and-full-scan/orders";
import { ABSENT, FOUND, indexOf, pagesRead, scenarios, seatOf } from "./frames";

describe("CASE-647 색인으로 찾기", () => {
  it("손님 번호 차례이고 같은 번호는 들어온 차례다", () => {
    expect(indexOf(12).map((id) => byId(id).customer)).toEqual([
      3, 7, 9, 12, 18, 21, 25, 25, 30, 34, 36, 40,
    ]);
    expect(indexOf(12).slice(6, 8).map(placeText)).toEqual(["(2,1)", "(4,2)"]);
  });

  it("찾는 번호가 있으면 그 줄이 든 페이지만 읽는다", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state;
    expect(pagesRead(last)).toEqual([2, 4]);
    expect(last.met.every((id) => byId(id).customer === FOUND)).toBe(true);
  });

  it("없는 번호면 표를 읽지 않는다", () => {
    expect(indexOf(12).some((id) => byId(id).customer === ABSENT)).toBe(false);
    for (const { state } of scenarios("ko")[2].frames) expect(pagesRead(state)).toEqual([]);
    expect(byId(indexOf(12)[seatOf(indexOf(12), ABSENT)]).customer).toBe(30);
  });

  it("새 항목은 34 와 40 사이에 들어간다", () => {
    const before = indexOf(11);
    const at = seatOf(before, 36);
    expect([before[at - 1], before[at]].map((id) => byId(id).customer)).toEqual([34, 40]);
    expect(indexOf(12)[at]).toBe(12);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 4, 4]);
  });
});
