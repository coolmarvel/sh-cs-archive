import { describe, expect, it } from "vitest";
import { height, inOrder, node, shape, type Color, type Node } from "../bst-find-and-insert/tree";
import { SIX, scenarios } from "./frames";
import { blackCounts, broken } from "./red-black";

const [check, line] = scenarios("ko");

describe("레드블랙 트리의 색 규칙 (DSA-009)", () => {
  it("CASE-557: 여섯 값의 나무는 규칙을 지키고 어느 빈자리까지든 검정이 둘이다", () => {
    expect(shape(SIX)).toBe("20B(10B 35R(30B 40B(- 50R)))");
    expect(broken(SIX)).toEqual([]);
    expect(new Set(blackCounts(SIX))).toEqual(new Set([2]));
    expect(blackCounts(SIX)).toHaveLength(inOrder(SIX).length + 1);
    expect(check.frames.at(-1)?.state.ends.map((e) => e.blacks)).toEqual([2, 2]);
    // 가장 긴 길은 노드 넷, 가장 짧은 길은 둘
    expect(height(SIX)).toBe(4);
  });

  it("한 줄로 늘어진 셋은 어떻게 칠해도 규칙이 깨진다", () => {
    const colors: Color[] = ["red", "black"];
    for (const a of colors)
      for (const b of colors)
        for (const c of colors) {
          const t = node(10, null, node(20, null, node(30, null, null, c), b), a);
          expect(broken(t), `${a} ${b} ${c}`).not.toEqual([]);
        }
    expect(line.frames.map((f) => f.state.verdict)).toEqual(["none", "broken", "none", "broken"]);
  });

  it("규칙을 지키는 가장 높은 나무는 천 개에서 17층, 백만 개에서 37층이다", () => {
    // 높이가 꼭 h 인 나무의 가장 적은 노드 수. 한쪽만 빨강을 끼워 높이고 나머지는 검정으로 꽉 채운다
    const seen = new Map<string, number>();
    const least = (h: number, b: number, red: boolean): number => {
      if (h === 0) return !red && b === 0 ? 0 : Infinity;
      const under = red ? b : b - 1;
      if (under < 0) return Infinity;
      const name = `${h} ${b} ${red}`;
      const known = seen.get(name);
      if (known !== undefined) return known;
      const tall = Math.min(least(h - 1, under, false), red ? Infinity : least(h - 1, under, true));
      seen.set(name, 1 + tall + 2 ** under - 1);
      return 1 + tall + 2 ** under - 1;
    };
    const fewest = (h: number) =>
      Math.min(...Array.from({ length: h }, (_, i) => least(h, i + 1, false)));
    expect([fewest(17), fewest(18)]).toEqual([766, 1_022]);
    expect([fewest(37), fewest(38)]).toEqual([786_430, 1_048_574]);
  });

  it("검정이 b 개면 노드는 적어도 2^b - 1 개, 높이는 많아야 2b 다", () => {
    // 가장 높은 모양: 왼쪽 등뼈만 빨강과 검정을 번갈아 두고 나머지는 모두 검정
    const full = (b: number): Node | null =>
      b ? node(0, full(b - 1), full(b - 1), "black") : null;
    const tall = (b: number): Node | null =>
      b ? node(0, node(0, tall(b - 1), full(b - 1), "red"), full(b - 1), "black") : null;
    const size = (t: Node | null): number => (t ? 1 + size(t.left) + size(t.right) : 0);
    for (let b = 1; b <= 8; b += 1) {
      const t = tall(b) as Node;
      expect(broken(t)).toEqual([]);
      expect(height(t)).toBe(2 * b);
      expect(size(t)).toBeGreaterThanOrEqual(2 ** b - 1);
      expect(height(t)).toBeLessThanOrEqual(2 * Math.log2(size(t) + 1));
      expect(size(full(b))).toBe(2 ** b - 1);
    }
  });
});
