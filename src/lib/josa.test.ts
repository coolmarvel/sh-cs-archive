import { describe, expect, it } from "vitest";
import { hasFinal, josa, plural, ro, times } from "./josa";

describe("숫자 뒤의 조사", () => {
  it("영, 일, 삼, 육, 칠, 팔, 십, 백에 받침이 있다", () => {
    const withFinal = [0, 1, 3, 6, 7, 8, 10, 40, 100, 21, 0.1];
    const without = [2, 4, 5, 9, 12, 45, 99, 4.75, 2.5];
    expect(withFinal.filter((n) => !hasFinal(n))).toEqual([]);
    expect(without.filter(hasFinal)).toEqual([]);
  });

  it("받침에 맞는 쪽을 띄어서 붙인다", () => {
    expect(josa(7, "을", "를")).toBe("7 을");
    expect(josa(2, "을", "를")).toBe("2 를");
    expect(josa(4.75, "이", "가")).toBe("4.75 가");
  });

  it("ㄹ 받침 뒤에는 으로가 아니라 로", () => {
    expect([1, 3, 8, 6, 2.5, 0.1, 10].map(ro)).toEqual([
      "1 로",
      "3 으로",
      "8 로",
      "6 으로",
      "2.5 로",
      "0.1 로",
      "10 으로",
    ]);
  });
});

describe("하나일 때의 말", () => {
  it("한 번은 1번이 아니라 한 번이다. 1번은 칸의 번호다", () => {
    expect([1, 2, 11].map(times)).toEqual(["한 번", "2번", "11번"]);
  });

  it("영어는 하나일 때만 단수다", () => {
    expect([0, 1, 2].map((n) => plural(n, "swap"))).toEqual(["0 swaps", "1 swap", "2 swaps"]);
  });
});
