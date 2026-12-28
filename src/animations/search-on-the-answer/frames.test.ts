import { describe as suite, expect, it } from "vitest";
import { BROKEN_FROM, DAYS, LARGEST, LOADS, SMALLEST, VERSIONS, firstTrue, pack } from "./frames";

suite("답으로 이진 탐색 (CASE-550)", () => {
  it("열여섯 판에서 처음 고장 난 11번을 네 번 만에 찾는다", () => {
    const steps = firstTrue(1, VERSIONS, (n) => n >= BROKEN_FROM);
    expect(steps.slice(1).map((s) => [s.mid, s.ok])).toEqual([
      [8, false],
      [12, true],
      [10, false],
      [11, true],
    ]);
    expect(steps.at(-1)).toMatchObject({ lo: 11, hi: 11 });
  });

  it("사흘 안에 나르는 가장 작은 트럭은 6 이다", () => {
    expect([SMALLEST, LARGEST, LARGEST - SMALLEST + 1]).toEqual([4, 16, 13]);
    const steps = firstTrue(SMALLEST, LARGEST, (room) => pack(room).length <= DAYS);
    expect(steps.slice(1).map((s) => s.mid)).toEqual([10, 7, 5, 6]);
    expect(steps.at(-1)!.lo).toBe(6);
    expect([5, 6, 7, 10].map((room) => pack(room).length)).toEqual([4, 3, 3, 2]);
    expect(pack(6)).toEqual([
      [3, 2],
      [2, 4],
      [1, 4],
    ]);
  });

  it("트럭이 커지면 걸리는 날은 늘지 않는다. 그래서 반씩 버려도 된다", () => {
    for (let room = SMALLEST; room < LARGEST; room++)
      expect(pack(room + 1).length).toBeLessThanOrEqual(pack(room).length);
    expect(pack(LARGEST)).toEqual([[...LOADS]]);
  });

  it("어디서 바뀌든 처음부터 하나씩 해 본 답과 같다", () => {
    for (let at = 1; at <= VERSIONS; at++)
      expect(firstTrue(1, VERSIONS, (n) => n >= at).at(-1)!.lo).toBe(at);
  });
});
