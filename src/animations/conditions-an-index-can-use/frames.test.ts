import { describe, expect, it } from "vitest";
import {
  BY_MONTH,
  DATES,
  LEAVES,
  NAMES,
  PER_LEAF,
  hits,
  leavesRead,
  matches,
  monthOf,
  scenarios,
} from "./frames";

const last = (n: number) => scenarios("ko")[n].frames.at(-1)!.state;

describe("CASE-654 색인이 알아보는 조건", () => {
  it("이름과 날짜는 차례대로 놓여 있다", () => {
    expect([...NAMES].toSorted()).toEqual([...NAMES]);
    expect([...DATES].toSorted()).toEqual([...DATES]);
    expect(NAMES).toHaveLength(LEAVES * PER_LEAF);
    expect(DATES).toHaveLength(LEAVES * PER_LEAF);
  });

  it("앞 글자로 찾으면 이어져 있고 잎 하나에서 끝난다", () => {
    expect(hits(last(0))).toEqual(["mia", "min"]);
    expect(leavesRead(last(0))).toEqual([2]);
  });

  it("뒤 글자로 찾으면 잎을 모두 읽는다", () => {
    expect(hits(last(1))).toEqual(["ben", "dan", "jon", "min"]);
    expect(NAMES.filter((x) => matches("end", x))).toHaveLength(4);
    expect(leavesRead(last(1))).toHaveLength(LEAVES);
  });

  it("달의 차례로 만든 색인에서는 5월이 이어져 있다", () => {
    expect(BY_MONTH.map(monthOf)).toEqual([
      "01",
      "03",
      "05",
      "05",
      "05",
      "06",
      "07",
      "08",
      "10",
      "11",
      "12",
      "12",
    ]);
    expect(hits(last(2))).toEqual(["2023-05", "2024-05", "2025-05"]);
    expect(leavesRead(last(2))).toEqual([0, 1]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 6, 5]);
  });
});
