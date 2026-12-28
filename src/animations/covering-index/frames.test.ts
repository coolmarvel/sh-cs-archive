import { describe, expect, it } from "vitest";
import { byId, placeOf } from "../pages-and-full-scan/orders";
import { COUNT, ENTRIES, MATCHES, WANTED, amountOf, scenarios, sum } from "./frames";

const last = (n: number) => scenarios("ko")[n].frames.at(-1)!.state;

describe("CASE-652 덮는 색인", () => {
  it("25번 손님의 금액은 300 과 500 이다", () => {
    expect(ENTRIES).toHaveLength(COUNT);
    expect(MATCHES.every((id) => byId(id).customer === WANTED)).toBe(true);
    expect(MATCHES.map(amountOf)).toEqual([300, 500]);
  });

  it("어느 길이든 합은 같고, 표에서 읽은 페이지만 다르다", () => {
    expect([0, 1, 2].map((n) => sum(last(n)))).toEqual([800, 800, 800]);
    expect([0, 1, 2].map((n) => last(n).read)).toEqual([[2, 4], [], [4]]);
  });

  it("색인에서 얻은 금액은 색인에 금액이 있을 때뿐이다", () => {
    for (const { frames } of scenarios("ko"))
      for (const { state } of frames)
        if (state.taken.some((t) => t.from === "index")) expect(state.wide).toBe(true);
  });

  it("표시가 없는 페이지의 줄만 표에 가서 확인한다", () => {
    for (const { state } of scenarios("ko")[2].frames.slice(0, -1))
      for (const t of state.taken) {
        const flag = state.flags![placeOf(t.id).page - 1];
        expect(t.from).toBe("index");
        expect(state.checked === t.id).toBe(!flag);
      }
    expect(last(2).flags!.every(Boolean)).toBe(true);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 4, 5]);
  });
});
