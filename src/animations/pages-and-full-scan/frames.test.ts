import { describe, expect, it } from "vitest";
import { MEASURED, NEEDED, PAGES, ROWS_ON_A_PAGE, foundAfter, scenarios } from "./frames";
import { ORDERS, placeOf, placeText, tablePages } from "./orders";

describe("CASE-646 표를 다 읽는다는 것", () => {
  it("열두 줄이 네 페이지에 들어온 차례대로 있다", () => {
    expect(PAGES.map((p) => p.map((o) => o.id))).toEqual([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
      [10, 11, 12],
    ]);
    expect(placeOf(11)).toEqual({ page: 4, row: 2 });
    expect(placeText(4)).toBe("(2,1)");
    expect(tablePages(13)[4].map((o) => o.id)).toEqual([13]);
  });

  it("25번 손님은 둘째와 넷째 페이지에 있어 끝까지 읽어야 다 찾는다", () => {
    expect([0, 1, 2, 3, 4].map((n) => foundAfter(n))).toEqual([[], [], [4], [4], [4, 11]]);
    expect(ORDERS.filter((o) => o.customer === 25).map((o) => o.id)).toEqual([4, 11]);
  });

  it("필요한 줄이 메모리에 있는 페이지에 들어 있을 때만 얻는다", () => {
    for (const { state: s } of scenarios("ko")[1].frames)
      if (s.view === "unit") for (const id of s.got) expect(s.loaded).toContain(placeOf(id).page);
  });

  it("잰 페이지 수는 줄 수를 88 로 나눈 것과 맞는다", () => {
    for (const m of MEASURED) expect(m.pages).toBe(Math.ceil(m.rows / ROWS_ON_A_PAGE));
    expect(NEEDED).toBe(12);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 6, 4]);
  });
});
