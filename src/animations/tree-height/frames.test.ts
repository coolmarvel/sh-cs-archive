import { describe, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { build, height, pathTo, shape } from "../bst-find-and-insert/tree";
import { FULL, MIXED, SORTED, input, roomFor, scenarios } from "./frames";

const [sorted, mixed, full] = scenarios("ko");

describe("높이 (DSA-009)", () => {
  it("CASE-555: 같은 여섯 값이 차례에 따라 높이 6 과 3 이 된다", () => {
    expect([...SORTED].sort()).toEqual([...MIXED].sort());
    expect(height(build(...SORTED))).toBe(6);
    expect(height(build(...MIXED))).toBe(3);
    expect(shape(build(...MIXED))).toBe("40(20(10 30) 60(50 -))");
    expect(sorted.frames.at(-1)?.state.path).toHaveLength(6);
    expect(mixed.frames.at(-1)?.state.path).toHaveLength(2);
    expect(pathTo(build(...MIXED), 60).map((n) => n.key)).toEqual([40, 60]);
  });

  it("층이 h 개면 2^h - 1 개까지 들어간다", () => {
    expect(full.frames.map((f) => f.state.room)).toEqual([1, 3, 7, 1_048_575]);
    expect(full.frames.slice(0, 3).map((f) => f.state.spots.length)).toEqual([1, 3, 7]);
    expect(height(build(...FULL))).toBe(3);
    for (let h = 1; h < 20; h += 1) expect(roomFor(h + 1)).toBe(2 * roomFor(h) + 1);
    expect(roomFor(19)).toBeLessThan(1_000_000);
    expect(roomFor(20)).toBeGreaterThan(1_000_000);
  });

  it("갈림길이 없는 차례들과 퀴즈의 차례", () => {
    expect(height(build(60, 50, 40, 30, 20, 10))).toBe(6);
    expect(height(build(1, 6, 2, 5, 3, 4))).toBe(6);
    expect(height(build(1, 7, 2, 6, 3, 5, 4))).toBe(7);
    expect(height(build(4, 2, 6, 1, 3, 5, 7))).toBe(3);
    // 정렬된 만 개를 넣으며 견준 수
    expect((10_000 * 9_999) / 2).toBe(49_995_000);
  });

  it("일곱 값의 5,040 가지 차례에서 높이는 3 부터 7 까지다. 가장 낮은 것은 80 가지, 한 줄은 64 가지", () => {
    const count = new Map<number, number>();
    const walk = (left: number[], done: number[]) => {
      if (!left.length) {
        const h = height(build(...done));
        count.set(h, (count.get(h) ?? 0) + 1);
        return;
      }
      left.forEach((k, i) => walk([...left.slice(0, i), ...left.slice(i + 1)], [...done, k]));
    };
    walk([1, 2, 3, 4, 5, 6, 7], []);
    expect([...count.keys()].sort()).toEqual([3, 4, 5, 6, 7]);
    expect(count.get(3)).toBe(80);
    expect(count.get(7)).toBe(64);
    expect([...count.values()].reduce((a, b) => a + b, 0)).toBe(5040);
  });
});

describe("직접 입력 (CASE-841)", () => {
  it("끝에 짚는 길은 맨 위에서 이어져 있고, 그 길이가 높이다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { path, spots, ...last } = frames[frames.length - 1].state;
      expect(last.height, label).toBe(height(build(...keys)));
      expect(path, label).toHaveLength(last.height);
      const parents = path.map((id) => spots.find((s) => s.id === id)?.parent);
      expect(parents, label).toEqual([null, ...path.slice(0, -1)]);
      expect(last.waiting, label).toEqual([]);
    }
  });
});
