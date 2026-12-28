import { describe, expect, it } from "vitest";
import {
  CHANGED,
  FRESH,
  INDEXES,
  MEASURED,
  OLD,
  ROWS,
  entries,
  placeText,
  rowsAt,
  scenarios,
} from "./frames";

const last = (n: number) => {
  const s = scenarios("ko")[n].frames.at(-1)!.state;
  if (s.view !== "write") throw new Error("쓰는 장면이 아님");
  return s;
};

describe("CASE-655 색인의 비용", () => {
  it("새 줄의 항목은 색인마다 다른 자리에 들어간다", () => {
    const at = INDEXES.map((x) => rowsAt(last(0), x).findIndex((r) => r.key === FRESH.key));
    expect(at).toEqual([0, 4, 3]);
    expect(entries(ROWS, "amount").map((r) => r.amount)).toEqual([200, 300, 400, 600, 700]);
  });

  it("한 줄을 넣으면 표와 색인 셋, 네 곳에 쓴다", () => {
    expect(last(0).wrote).toHaveLength(1 + INDEXES.length);
  });

  it("금액만 고쳐도 자리가 바뀌어 모든 색인에 새 항목이 들어간다", () => {
    expect([OLD, CHANGED].map(placeText)).toEqual(["(1,2)", "(2,3)"]);
    expect([OLD.customer, OLD.day]).toEqual([CHANGED.customer, CHANGED.day]);
    for (const x of INDEXES)
      expect(rowsAt(last(1), x).filter((r) => r.id === OLD.id)).toHaveLength(2);
    expect(last(1).wrote).toHaveLength(1 + INDEXES.length);
  });

  it("색인이 많을수록 넣는 데 오래 걸린다", () => {
    const ms = MEASURED.map((m) => m.ms);
    expect(ms.toSorted((a, b) => a - b)).toEqual(ms);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 6, 5]);
  });
});
