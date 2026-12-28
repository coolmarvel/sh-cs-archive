import { describe, expect, it } from "vitest";
import { byId, placeOf } from "../pages-and-full-scan/orders";
import { BY_PLACE, JUMPS, MEASURED, PICKED, TABLE_PAGES, fastest, scenarios } from "./frames";

const last = (n: number) => {
  const s = scenarios("ko")[n].frames.at(-1)!.state;
  if (s.view !== "scan") throw new Error("표를 읽는 장면이 아님");
  return s;
};

describe("CASE-653 색인이 지는 때", () => {
  it("이어진 여덟 항목의 줄은 표에 흩어져 있다", () => {
    expect(PICKED.map((id) => byId(id).customer)).toEqual([12, 18, 21, 25, 25, 30, 34, 36]);
    expect(JUMPS).toEqual([3, 1, 4, 2, 4, 3, 1, 4]);
  });

  it("바로 앞에서 읽은 페이지로 다시 가는 항목은 없다", () => {
    for (let i = 1; i < JUMPS.length; i++) expect(JUMPS[i]).not.toBe(JUMPS[i - 1]);
  });

  it("하나씩 가면 여덟 번, 모아서 가면 페이지마다 한 번 읽는다", () => {
    expect(last(0).reads).toBe(8);
    expect(last(1).reads).toBe(TABLE_PAGES);
    expect(last(0).got.toSorted((a, b) => a - b)).toEqual([...last(1).got]);
    expect(BY_PLACE.map((id) => placeOf(id).page)).toEqual([1, 1, 2, 3, 3, 4, 4, 4]);
  });

  it("고르는 양에 따라 가장 빠른 방법이 바뀐다", () => {
    expect(MEASURED.map(fastest)).toEqual(["index", "gather", "scan"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([10, 7, 4]);
  });
});
