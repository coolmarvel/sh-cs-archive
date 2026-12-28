import { describe as suite, expect, it } from "vitest";
import { half, mark, maxOf, minOf, results, scenarios, wrap } from "./frames";

suite("가운데를 구하다 넘친다 (CASE-549)", () => {
  it("8비트에서 100 + 120 은 -36 이고 반은 -18, 고친 식은 110 이다", () => {
    expect([minOf(8), maxOf(8)]).toEqual([-128, 127]);
    expect(results(8)).toMatchObject({ real: 220, sum: -36, bad: -18, good: 110 });
    // 100 에서 27걸음에 127, 한 걸음 더 가면 -128, 남은 92걸음이면 -36
    expect(100 + 27).toBe(127);
    expect(-128 + (120 - 27 - 1)).toBe(-36);
  });

  it("컴퓨터의 32비트, 8비트 정수와 같은 값이 나온다", () => {
    expect(wrap(3_500_000_000, 32)).toBe(new Int32Array([3_500_000_000])[0]);
    expect(wrap(220, 8)).toBe(new Int8Array([220])[0]);
    expect(results(32)).toMatchObject({
      sum: -794_967_296,
      bad: -397_483_648,
      good: 1_750_000_000,
    });
  });

  it("고친 식은 0 이상인 lo <= hi 어디서도 넘치지 않고 참값과 같다", () => {
    for (let lo = 0; lo <= 127; lo++)
      for (let hi = lo; hi <= 127; hi++) {
        expect(wrap(hi - lo, 8)).toBe(hi - lo);
        expect(lo + half(hi - lo)).toBe(Math.floor((lo + hi) / 2));
      }
  });

  it("표시는 단계마다 그 값에 선다", () => {
    expect(scenarios("ko")[0].frames.map((f) => mark(f.state))).toEqual([100, 127, -36, -18, 110]);
  });
});
