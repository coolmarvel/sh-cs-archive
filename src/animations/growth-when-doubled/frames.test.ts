import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { GUESS, SHAPES, TIMINGS, factor, input, scenarios, work, type ShapeState } from "./frames";

suite("두 배로 늘리면 (CASE-850)", () => {
  it("n 이 4, 8, 16 일 때 다섯 모양의 걸음", () => {
    expect([4, 8, 16].map((n) => SHAPES.map((shape) => work(shape, n)))).toEqual([
      [1, 2, 4, 8, 16],
      [1, 3, 8, 24, 64],
      [1, 4, 16, 64, 256],
    ]);
  });

  it("두 배로 늘리면 log n 은 하나, n log n 은 두 배에 2n 이 더 붙고, n² 은 네 배다", () => {
    for (const n of [2, 5, 100, 1000]) {
      expect(work("log", n * 2)).toBeCloseTo(work("log", n) + 1);
      expect(work("line", n * 2)).toBe(work("line", n) * 2);
      expect(work("nlog", n * 2)).toBeCloseTo(work("nlog", n) * 2 + n * 2);
      expect(work("square", n * 2)).toBe(work("square", n) * 4);
    }
  });

  it("재어 본 삽입 정렬은 두 배마다 네 배쯤이고, 짐작은 잰 값과 1% 도 다르지 않다", () => {
    for (let i = 1; i < TIMINGS.length; i++) {
      expect(TIMINGS[i][0]).toBe(TIMINGS[i - 1][0] * 2);
      expect(Math.abs(factor(i) - 4)).toBeLessThan(0.05);
    }
    const measured = TIMINGS.at(-1)![1];
    expect(Math.round(GUESS)).toBe(2357);
    expect(Math.abs(measured - GUESS) / measured).toBeLessThan(0.01);
  });

  it("설명이 말하는 시간은 표의 값을 반올림한 것이다", () => {
    const said = scenarios("ko")[1]
      .frames.map((f) => f.caption)
      .join(" ");
    for (const ms of ["9 ms", "37 ms", "589 ms", "2,357 ms", "2,376 ms"])
      expect(said).toContain(ms);
  });
});

suite("직접 입력 (CASE-850)", () => {
  it("n² 의 수와 두 배가 된 수를 설명에 옳게 적는다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [n] = values as [number];
      const states = frames.map((f) => f.state as ShapeState);
      expect(states[0].n, label).toBe(n);
      expect(
        states.slice(1).every((s) => s.n === n * 2 && s.before === n),
        label,
      ).toBe(true);
      expect(frames[0].caption, label).toContain(`${n * n} 걸음`);
      expect(frames[4].caption, label).toContain(`${4 * n * n}`);
    }
  });
});
