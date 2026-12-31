import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { FASTER, SHAPES, SPEED, input, largest, lasts, stepsLog, type TimeState } from "./frames";

/** 걸음을 큰 정수로 그대로 셈한다 */
const exact = (shape: string, n: number): bigint => {
  const big = BigInt(n);
  if (shape === "n") return big;
  if (shape === "n²") return big ** 2n;
  if (shape === "n³") return big ** 3n;
  if (shape === "2ⁿ") return 2n ** big;
  return Array.from({ length: n }, (_, i) => BigInt(i + 1)).reduce((a, b) => a * b, 1n);
};

suite("1초 안에 다룰 수 있는 n (CASE-857)", () => {
  it("10억 걸음과 100억 걸음 안에 드는 가장 큰 n", () => {
    expect(SHAPES.map((shape) => largest(shape, SPEED))).toEqual([
      1_000_000_000, 39_620_077, 31_622, 1_000, 29, 12,
    ]);
    expect(SHAPES.map((shape) => largest(shape, FASTER))).toEqual([
      10_000_000_000, 352_213_444, 100_000, 2_154, 33, 13,
    ]);
  });

  it("하나만 더 커도 넘친다", () => {
    for (const shape of SHAPES)
      for (const power of [SPEED, FASTER]) {
        const n = largest(shape, power);
        if (shape === "n log n") {
          expect(n * Math.log2(n)).toBeLessThanOrEqual(10 ** power);
          expect((n + 1) * Math.log2(n + 1)).toBeGreaterThan(10 ** power);
        } else {
          expect(exact(shape, n) <= 10n ** BigInt(power), shape).toBe(true);
          if (shape !== "n") expect(exact(shape, n + 1) > 10n ** BigInt(power), shape).toBe(true);
        }
      }
  });

  it("n 이 100,000 일 때 걸리는 시간", () => {
    expect(SHAPES.map((shape) => lasts(stepsLog(shape, 100_000), true))).toEqual([
      "0.1 ms",
      "1.7 ms",
      "10초",
      "11.6일",
      "100만 년 넘게",
      "100만 년 넘게",
    ]);
  });

  it("n! 의 어림은 하나씩 곱한 값과 같고, 큰 수로 넘어가는 곳에서 끊기지 않는다", () => {
    let sum = 0;
    for (let i = 2; i <= 1_000; i++) {
      sum += Math.log10(i);
      if (i % 100 === 0 || (i > 195 && i < 210)) expect(stepsLog("n!", i)).toBeCloseTo(sum, 6);
    }
  });
});

suite("직접 입력 (CASE-857)", () => {
  it("1초 안에 끝나는 모양의 수를 옳게 적는다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [n] = values as [number];
      expect((frames.at(-1)!.state as TimeState).n, label).toBe(n);
      // 2ⁿ 과 n! 은 n 이 60 을 넘으면 볼 것도 없이 넘친다
      const fits = (shape: (typeof SHAPES)[number]) => {
        if (shape === "n log n") return n * Math.log2(n) <= 1e9;
        if ((shape === "2ⁿ" || shape === "n!") && n > 60) return false;
        return exact(shape, n) <= 10n ** 9n;
      };
      const inside = SHAPES.filter(fits);
      const said = frames.at(-1)!.caption;
      if (inside.length === SHAPES.length) expect(said, label).toContain("모두 1초 안에");
      else expect(said, label).toContain(`${inside.length}개입니다: ${inside.join(", ")}`);
    }
  });
});
