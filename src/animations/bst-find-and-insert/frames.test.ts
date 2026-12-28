import { describe, expect, it } from "vitest";
import { BROKEN, TREE, droppedAfter, scenarios } from "./frames";
import { build, height, insert, keysOf, pathTo, shape } from "./tree";

const [find, add, wrong] = scenarios("ko");

describe("찾기와 넣기 (DSA-009)", () => {
  it("CASE-551: 60 은 세 번 만에 찾고 나머지 넷은 보지 않는다", () => {
    expect(shape(TREE)).toBe("50(30(20 40) 70(60 80))");
    expect(find.frames.map((f) => f.state.seen.length)).toEqual([0, 1, 2, 3]);
    const last = find.frames[3].state;
    expect(last.seen).toEqual(["n50", "n70", "n60"]);
    expect([...last.dropped].sort()).toEqual(["n20", "n30", "n40", "n80"]);
    expect(last.result).toBe("found");
  });

  it("65 를 찾다가 멈춘 빈자리가 넣을 자리다", () => {
    const grown = insert(TREE, 65);
    expect(shape(grown)).toBe("50(30(20 40) 70(60(- 65) 80))");
    expect(height(TREE)).toBe(3);
    expect(height(grown)).toBe(4);
    const empty = add.frames[2].state.empty;
    const put = add.frames[3].state.spots.find((s) => s.key === 65);
    expect(empty).toEqual({ column: put?.id, depth: put?.depth, parent: put?.parent });
    // 먼저 있던 노드는 층도 부모도 그대로다
    expect(add.frames[4].state.spots.filter((s) => s.key !== 65)).toEqual(
      add.frames[0].state.spots,
    );
  });

  it("부모와 자식만 보면 맞아 보여도, 어긋난 나무에서는 있는 값을 못 찾는다", () => {
    expect(keysOf(BROKEN)).toEqual([20, 30, 60, 50, 70]);
    expect(pathTo(BROKEN, 60).map((n) => n.key)).toEqual([50, 70]);
    expect(droppedAfter(BROKEN, 60, 1)).toContain("n60");
    expect(wrong.frames.at(-1)?.state.result).toBe("lost");
  });

  it("같은 값을 또 넣으면 나무가 그대로다", () => {
    expect(insert(TREE, 60)).toEqual(TREE);
    expect(shape(build(2, 1, 3, 1))).toBe("2(1 3)");
  });
});
