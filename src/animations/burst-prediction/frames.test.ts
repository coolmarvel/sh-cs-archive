// 다음 버스트 짐작하기 장면의 값 (OS-018, CASE-245).
import { describe, expect, it } from "vitest";
import { BURSTS, meanError, predict, scenarios, show } from "./frames";

describe("지수 평균", () => {
  it("a = 1/2: 10, 8, 6, 6, 5, 9, 11, 12", () => {
    expect(predict(0.5)).toEqual([10, 8, 6, 6, 5, 9, 11, 12]);
  });
  it("a = 1: 바로 전 버스트를 그대로 다음 예측으로", () => {
    expect(predict(1)).toEqual([10, ...BURSTS]);
  });
  it("a = 0: 실제 값을 무시하고 첫 예측을 그대로", () => {
    expect(predict(0)).toEqual(Array(BURSTS.length + 1).fill(10));
  });
  it("a = 1/8: 소수 첫째 자리로 10, 9.5, 8.8, 8.5, 7.9, 8.5, 9.1, 9.6", () => {
    expect(predict(0.125).map(show)).toEqual([
      "10",
      "9.5",
      "8.8",
      "8.5",
      "7.9",
      "8.5",
      "9.1",
      "9.6",
    ]);
  });
  it("펼쳐 쓰면 무게가 a, a(1 - a), a(1 - a)^2 ... 로 줄고, 첫 예측의 무게는 (1 - a)^n", () => {
    const a = 0.5;
    const n = BURSTS.length;
    const unrolled =
      BURSTS.reduce((sum, t, i) => sum + a * (1 - a) ** (n - 1 - i) * t, 0) + (1 - a) ** n * 10;
    expect(unrolled).toBeCloseTo(predict(a)[n], 10);
  });
  it("평균 차이: a = 1 이 2.71 로 가장 작고, 1/2 는 3.43, 1/8 은 4.32", () => {
    expect([1, 0.5, 0.125].map((a) => Math.round(meanError(a) * 100) / 100)).toEqual([
      2.71, 3.43, 4.32,
    ]);
  });
  it("문구와 그림: 단계마다 버스트가 하나씩 드러나고, 끝 단계에 평균 차이", () => {
    const [half] = scenarios("ko");
    expect(half.frames.map((f) => f.state.actual.length)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 7]);
    expect(half.frames[5].state.formula).toEqual({
      a: "1/2",
      rest: "1/2",
      t: 13,
      prev: "5",
      next: "9",
    });
    expect(half.frames.at(-1)!.state.error).toBe("3.43");
    expect(half.frames[5].caption).toContain("다음은 9 로 오릅니다");
  });
});
