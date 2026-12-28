import { describe, expect, it } from "vitest";
import {
  DIAMOND,
  PLAIN,
  ROUND,
  RUN,
  cycleOf,
  nexts,
  scenarios,
  search,
  type Arrows,
} from "./frames";

const [round, diamond, plain] = scenarios("ko");
const has = (g: Arrows) => g.dots.some((d) => cycleOf(search(g, d).at(-1)!).length > 0);

/** 한 곳에서 화살표를 따라가 제자리로 돌아올 수 있나. 다른 방법으로 답을 구한다 */
function comesBack(g: Arrows): boolean {
  return g.dots.some((start) => {
    const reach = new Set(nexts(g, start));
    for (let again = true; again;) {
      again = false;
      for (const x of [...reach])
        for (const y of nexts(g, x))
          if (!reach.has(y)) {
            reach.add(y);
            again = true;
          }
    }
    return reach.has(start);
  });
}

describe("사이클 찾기 (DSA-002)", () => {
  it("CASE-599: 아직 나오지 않은 C 를 다시 만나면 C, D, E 가 사이클이다", () => {
    expect(cycleOf(RUN.round.at(-1)!)).toEqual(["C", "D", "E"]);
    expect(round.frames.map((f) => f.state.found)).toEqual([null, null, null, "left", "cycle"]);
  });

  it("마름모에서는 D 를 두 번 만나지만 이미 나온 곳이라 사이클이 아니다", () => {
    expect(cycleOf(RUN.diamond.at(-1)!)).toEqual([]);
    expect(RUN.diamond.filter((s) => s.found === "left").map((s) => s.look)).toEqual([["C", "D"]]);
    expect(diamond.frames.at(-1)?.state.path).toEqual([]);
  });

  it("방향이 없으면 온 선만 빼고 표시된 이웃을 찾는다", () => {
    expect(cycleOf(RUN.plain.at(-1)!)).toEqual(["B", "C", "D"]);
    expect(plain.frames.map((f) => f.state.found)).toEqual([null, "came", null, "cycle"]);
    // 나무에는 사이클이 없다
    expect(has({ ...PLAIN, lines: PLAIN.lines.slice(0, 3) })).toBe(false);
  });

  it("화살표로 만들 수 있는 네 곳짜리 그래프 4,096개에서 모두 바르게 답한다", () => {
    const dots = ["A", "B", "C", "D"];
    const all = dots.flatMap((a) => dots.filter((b) => b !== a).map((b) => [a, b] as const));
    let cyclic = 0;
    for (let bits = 0; bits < 1 << all.length; bits++) {
      const g: Arrows = { dots, lines: all.filter((_, i) => bits & (1 << i)), oneWay: true };
      const answer = comesBack(g);
      if (answer) cyclic++;
      expect(has(g)).toBe(answer);
    }
    // 사이클이 없는 것은 543개다
    expect(4096 - cyclic).toBe(543);
    expect([ROUND, DIAMOND].map(has)).toEqual([true, false]);
  });
});
