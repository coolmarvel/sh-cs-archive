import { describe, expect, it } from "vitest";
import { ways } from "../repeated-subproblems/stairs";
import { COLS, ROWS, fillGrid, scenarios, withTwoNumbers } from "./frames";

/** 바둑판 길을 하나하나 걸어 센다 */
const walks = (r: number, c: number): number =>
  r === 0 && c === 0 ? 1 : (r ? walks(r - 1, c) : 0) + (c ? walks(r, c - 1) : 0);

describe("CASE-612 작은 것부터 표 채우기", () => {
  it("두 수만 들고 가도 답이 같다", () => {
    for (let n = 1; n <= 50; n++) expect(withTwoNumbers(n)).toBe(ways(n));
  });

  it("윗줄부터 채우면 바둑판 길의 수가 맞다", () => {
    const cells = fillGrid([1, 2]);
    expect(cells).toEqual([
      [1, 1, 1, 1],
      [1, 2, 3, 4],
      [1, 3, 6, 10],
    ]);
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) expect(cells[r][c]).toBe(walks(r, c));
  });

  it("맨 아랫줄부터 채우면 답이 1 이 된다", () => {
    expect(fillGrid([2, 1])[2]).toEqual([1, 1, 1, 1]);
    expect(fillGrid([2], 3)[1]).toEqual([1, null, null, null]);
  });

  it("바로 아는 답은 읽지 않고, 나머지는 읽은 두 칸을 더한 값이다", () => {
    for (const { state } of scenarios("ko")[0].frames) {
      if (state.view !== "row" || !state.read.length) continue;
      expect(ways(state.wrote[0])).toBe(ways(state.read[0]) + ways(state.read[1]));
    }
  });
});
