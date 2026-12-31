import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { LAYERS, input, layersOf, ruling, scenarios, sumOf } from "./frames";

/** 크기 n 인 문제를 정말 나누어 풀며 걸음을 센다 */
function solve(n: number, split: number, count: number): number {
  if (n === 1) return 1;
  let steps = n;
  for (let i = 0; i < count; i++) steps += solve(n / split, split, count);
  return steps;
}

suite("층마다의 일 (CASE-858)", () => {
  it("둘 다 풀면 32, 한쪽만 풀면 15, 셋을 풀면 65 걸음이다", () => {
    const works = (split: number, count: number) => layersOf(split, count).map((l) => l.work);
    expect(works(2, 2)).toEqual([8, 8, 8, 8]);
    expect(works(2, 1)).toEqual([8, 4, 2, 1]);
    expect(works(2, 3)).toEqual([8, 12, 18, 27]);
    expect([2, 1, 3].map((count) => sumOf(layersOf(2, count)))).toEqual([32, 15, 65]);
    expect([2, 1, 3].map((count) => ruling(2, count))).toEqual(["all", "top", "bottom"]);
    expect(Math.log2(3).toFixed(3)).toBe("1.585");
  });

  it("한쪽만 풀면 층이 아무리 많아도 맨 위의 두 배에 못 미친다", () => {
    for (let n = 1; n <= 2 ** 40; n *= 2) expect(solve(n, 2, 1)).toBe(2 * n - 1);
  });

  it("보기 셋은 네 층을 모두 보이고 끝난다", () => {
    for (const { frames } of scenarios("ko"))
      expect(frames.at(-1)!.state).toMatchObject({ shown: LAYERS, done: true });
  });
});

suite("직접 입력 (CASE-858)", () => {
  it("층을 더한 값이 정말 나누어 풀며 센 걸음과 같다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [split, count] = values as [number, number];
      const total = sumOf(layersOf(split, count));
      expect(total, label).toBe(solve(split ** (LAYERS - 1), split, count));
      expect(frames.at(-1)!.caption, label).toContain(`모두 ${total} 걸음`);
      expect(frames.length, label).toBe(LAYERS + 1);
    }
  });
});
