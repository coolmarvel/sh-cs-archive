import { describe as group, expect, it } from "vitest";
import {
  GONE,
  ITEMS,
  RING,
  SERVERS,
  byRemainder,
  countOf,
  marksOf,
  moved,
  onRing,
  remainder,
  ringed,
} from "./frames";

const left = SERVERS.filter((id) => id !== GONE);
const counts = (all: ReturnType<typeof remainder>) => SERVERS.map((id) => countOf(all, id));

group("서버가 빠져도 자리를 지키는 셈", () => {
  it("나머지로 고르면 빠진 서버의 셋 말고도 여섯이 더 옮긴다", () => {
    const [four, three] = [remainder(SERVERS), remainder(left)];
    expect(counts(four)).toEqual([3, 3, 3, 3]);
    expect(counts(three)).toEqual([4, 4, 4, 0]);
    expect(moved(four, three)).toHaveLength(9);
    expect(ITEMS.filter((v) => four[v] === GONE)).toEqual([3, 11, 19]);
    expect(byRemainder(11, SERVERS)).toBe("s4");
  });

  it("고리에서는 빠진 서버의 것만 옮긴다", () => {
    const [before, after] = [ringed(SERVERS, 1), ringed(left, 1)];
    expect(counts(before)).toEqual([5, 1, 3, 3]);
    expect(counts(after)).toEqual([8, 1, 3, 0]);
    expect(moved(before, after)).toEqual([14, 16, 19]);
    expect(moved(before, after).every((v) => after[v] === "s1")).toBe(true);
  });

  it("자리를 셋씩 두면 고르게 맡고, 빠진 몫도 하나씩 흩어진다", () => {
    const [before, after] = [ringed(SERVERS, 3), ringed(left, 3)];
    expect(counts(before)).toEqual([3, 3, 3, 3]);
    expect(counts(after)).toEqual([4, 4, 4, 0]);
    expect(moved(before, after).every((v) => before[v] === GONE)).toBe(true);
  });

  it("그림과 서버의 자리는 겹치지 않고, 끝을 지나면 처음으로 이어진다", () => {
    const marks = marksOf(SERVERS, 3);
    expect(marks.size + ITEMS.length).toBe(RING);
    expect(ITEMS.some((v) => marks.has(v))).toBe(false);
    expect(onRing(21, marksOf(SERVERS, 1))).toBe("s1");
    expect(() => onRing(1, new Map())).toThrow();
  });
});
