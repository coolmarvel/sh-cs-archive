import { describe, expect, it } from "vitest";
import { TOP, asksWithNotes, ways } from "../repeated-subproblems/stairs";
import { highest, scenarios, waits, waysWithBadNotes, waysWithLimit } from "./frames";

/** 두 칸 걸음을 k 번까지 쓰는 방법을 하나하나 늘어놓는다 */
const listed = (n: number, k: number): string[] =>
  n === 0
    ? [""]
    : [
        ...listed(n - 1, k).map((s) => `${s}1`),
        ...(n >= 2 && k > 0 ? listed(n - 2, k - 1).map((s) => `${s}2`) : []),
      ];

describe("CASE-611 답을 적어 두기", () => {
  it("적어 두면 2n - 3 번 묻고 n - 4 번은 꺼내기만 한다", () => {
    for (let n = 4; n <= 40; n++) {
      const { asked, lookedUp } = asksWithNotes(n);
      expect(asked).toHaveLength(2 * n - 3);
      expect(lookedUp).toHaveLength(n - 4);
    }
  });

  it("장면이 적는 값은 계단의 답이다", () => {
    const [first] = scenarios("ko");
    const last = first.frames[first.frames.length - 1].state;
    expect(last.view === "notes" && last.noted.map(ways)).toEqual([1, 2, 3, 5, 8, 13]);
    expect(last.view === "notes" && last.lookedUp).toEqual(["LR", "R"]);
  });

  it("기다리는 물음은 n - 1 까지 쌓인다", () => {
    expect(waits(TOP)[4]).toEqual([6, 5, 4, 3, 2]);
    for (let n = 3; n <= 30; n++) expect(highest(n)).toBe(n - 1);
    // 장면의 모습은 모두 실제로 지나는 모습이다
    const seen = waits(TOP).map((s) => s.join(" "));
    for (const { state } of scenarios("ko")[1].frames)
      expect(state.view === "wait" && seen).toContain(
        state.view === "wait" && state.stack.join(" "),
      );
  });

  it("두 칸 적은 쪽부터 물으면 반쯤만 쌓인다", () => {
    const high = (n: number, done = new Set<number>(), depth = 1): number => {
      if (n <= 2 || done.has(n)) return depth;
      const deepest = Math.max(high(n - 2, done, depth + 1), high(n - 1, done, depth + 1));
      done.add(n);
      return deepest;
    };
    expect([6, 10, 40, 100].map((n) => high(n))).toEqual([4, 6, 21, 51]);
  });

  it("두 칸 걸음을 한 번까지만 쓰면 4칸은 4가지인데, 칸 수만 적으면 5 라고 답한다", () => {
    expect(listed(4, 1).sort()).toEqual(["1111", "112", "121", "211"]);
    expect(waysWithLimit(4, 1)).toBe(4);
    expect(waysWithBadNotes(4, 1)).toBe(5);
    expect([waysWithLimit(3, 1), waysWithLimit(2, 1), waysWithLimit(2, 0)]).toEqual([3, 2, 1]);
    for (let n = 1; n <= 9; n++)
      for (let k = 0; k <= 4; k++) expect(waysWithLimit(n, k)).toBe(listed(n, k).length);
  });
});
