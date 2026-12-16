import { describe, expect, it } from "vitest";
import { currentHeading, scrollToShow, tocTree, type TocItem } from "./lesson-toc";

describe("쪽 목차의 지금 절 고르기 (CASE-044)", () => {
  const ids = ["a", "b", "c"];
  it("기준선(96)을 지난 마지막 제목", () => {
    expect(currentHeading(ids, [-400, 40, 500], false)).toBe("b");
    expect(currentHeading(ids, [-400, 96, 500], false)).toBe("b");
    expect(currentHeading(ids, [-400, 97, 500], false)).toBe("a");
  });
  it("아직 첫 제목 위면 첫 절, 끝까지 내렸으면 마지막 절", () => {
    expect(currentHeading(ids, [300, 600, 900], false)).toBe("a");
    expect(currentHeading(ids, [-900, -300, 400], true)).toBe("c");
  });
  it("제목이 없으면 null", () => {
    expect(currentHeading([], [], false)).toBeNull();
  });
});

describe("쪽 목차 트리 (CASE-044)", () => {
  const item = (id: string, depth: 2 | 3): TocItem => ({ id, text: id, depth });
  it("### 은 바로 앞 ## 의 자식, 앞에 ## 이 없으면 맨 위 단계", () => {
    const tree = tocTree([item("x", 3), item("a", 2), item("a1", 3), item("a2", 3), item("b", 2)]);
    expect(tree.map((n) => [n.item.id, n.children.map((c) => c.id)])).toEqual([
      ["x", []],
      ["a", ["a1", "a2"]],
      ["b", []],
    ]);
  });
});

describe("긴 쪽 목차가 지금 절을 따라가기 (CASE-330)", () => {
  const view = { top: 100, height: 200 };
  it("이웃 줄까지 보이면 그대로", () => {
    expect(scrollToShow(view, { top: 140, height: 20 }, 40)).toBe(100);
    expect(scrollToShow(view, { top: 240, height: 20 }, 40)).toBe(100);
  });
  it("위나 아래로 벗어나면 이웃 줄 둘까지 보이게 옮긴다", () => {
    expect(scrollToShow(view, { top: 139, height: 20 }, 40)).toBe(99);
    expect(scrollToShow(view, { top: 241, height: 20 }, 40)).toBe(101);
    expect(scrollToShow(view, { top: 900, height: 20 }, 40)).toBe(760);
  });
  it("맨 위 줄은 0 아래로 내려가지 않고, 아주 낮은 목록에서는 가운데에 둔다", () => {
    expect(scrollToShow(view, { top: 0, height: 20 }, 40)).toBe(0);
    expect(scrollToShow({ top: 0, height: 60 }, { top: 300, height: 20 }, 40)).toBe(280);
  });
});
