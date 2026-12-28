import { describe, expect, it } from "vitest";
import {
  CUSTOMERS,
  ORDER_LINES,
  describe as say,
  isCandidate,
  isSuperkey,
  reach,
  scenarios,
  tableOf,
  type Col,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const subsets = (cols: readonly Col[]): Col[][] =>
  cols.reduce<Col[][]>((a, c) => [...a, ...a.map((s) => [...s, c])], [[]]);

describe("후보 키 장면", () => {
  it("모든 열 묶음을 따져 보면 후보 키는 장부에 하나, 손님 표에 둘이다", () => {
    const keys = (t: typeof ORDER_LINES) => subsets(t.cols).filter((c) => isCandidate(t, c));
    expect(keys(ORDER_LINES)).toEqual([["no", "item"]]);
    expect(keys(CUSTOMERS)).toEqual([["id"], ["email"]]);
  });

  it("아는 열은 시작한 열에서 규칙으로 닿는 만큼을 넘지 않고, 끝에서는 꼭 그만큼이다", () => {
    for (const states of all)
      for (const s of states) {
        const can = reach(tableOf(s), s.start);
        expect(s.known.every((c) => can.has(c))).toBe(true);
        if (s.verdict) expect(s.known).toHaveLength(can.size);
      }
  });

  it("판정이 정의와 같다", () => {
    const [one, two, both] = all;
    expect(isSuperkey(ORDER_LINES, one.at(-1)!.start)).toBe(false);
    expect(isSuperkey(ORDER_LINES, two[3].start)).toBe(true);
    expect(isSuperkey(ORDER_LINES, two[4].start)).toBe(false);
    expect(isCandidate(ORDER_LINES, two[5].start)).toBe(true);
    expect(isSuperkey(CUSTOMERS, both[4].start)).toBe(true);
    expect(isCandidate(CUSTOMERS, both[4].start)).toBe(false);
  });

  it("말로 옮긴 상태", () => {
    expect(say(all[0][3])).toBe(
      "아는 열 주문, 손님, 도시 / 모르는 열 상품, 개수 / 쓸 수 없는 규칙 주문, 상품 -> 개수",
    );
  });
});
