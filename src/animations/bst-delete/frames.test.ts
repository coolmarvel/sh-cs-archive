import { describe, expect, it } from "vitest";
import { build, height, insert, keysOf, shape, type Node } from "../bst-find-and-insert/tree";
import { START, remove, scenarios } from "./frames";

const [easy, two] = scenarios("ko");

describe("지우기 (DSA-009)", () => {
  it("CASE-554: 20, 30, 50 을 빼면", () => {
    expect(shape(START)).toBe("50(30(20 40) 70(60(- 65) 80))");
    const a = remove(START, 20);
    expect(shape(a)).toBe("50(30(- 40) 70(60(- 65) 80))");
    const b = remove(a, 30);
    expect(shape(b)).toBe("50(40 70(60(- 65) 80))");
    const c = remove(b, 50);
    expect(shape(c)).toBe("60(40 70(65 80))");
    expect(height(c)).toBe(3);
  });

  it("둘이면 맨 위 노드는 남고 값만 다음 값으로 바뀐다. 빠지는 것은 60 이 있던 노드다", () => {
    const last = two.frames.at(-1)?.state;
    expect(last?.spots[0]).toMatchObject({ id: "n50", key: 60 });
    expect(last?.spots.map((s) => s.id)).not.toContain("n60");
    expect(two.frames[2].state.order.map((o) => o.key)).toEqual([20, 30, 40, 60, 60, 65, 70, 80]);
    expect(last?.order.map((o) => o.key)).toEqual([20, 30, 40, 60, 65, 70, 80]);
    expect(easy.frames.at(-1)?.state.order.map((o) => o.key)).toEqual([40, 50, 60, 65, 70, 80]);
  });

  it("어떤 차례로 빼도 남은 값은 정렬된 차례다", () => {
    const keys = [50, 20, 80, 10, 30, 70, 90, 25, 35, 65, 5, 15, 85, 95];
    for (let turn = 0; turn < keys.length; turn += 1) {
      let tree: Node | null = build(...keys);
      const order = [...keys.slice(turn), ...keys.slice(0, turn)].reverse();
      const left = new Set(keys);
      for (const key of order) {
        tree = remove(tree, key);
        left.delete(key);
        expect(keysOf(tree)).toEqual([...left].sort((a, b) => a - b));
      }
      expect(tree).toBeNull();
    }
    expect(remove(insert(null, 1), 2)).toEqual(insert(null, 1));
  });
});
