import { describe as suite, expect, it } from "vitest";
import { sumOf } from "../hash-table-slots/hash";
import { BY, NUMBERS, ODD, WORDS, byTop, scenarios } from "./frames";
import { rolling, topDigits } from "./mix";

suite("해시 함수 (CASE-569)", () => {
  it("더하기만 하면 셋 다 40, 3 을 곱해 가면 498, 550, 500 으로 갈라진다", () => {
    expect(WORDS.map(sumOf)).toEqual([40, 40, 40]);
    expect(WORDS.map((w) => rolling(w, BY))).toEqual([
      [16, 53, 160, 498],
      [18, 59, 178, 550],
      [16, 49, 165, 500],
    ]);
    expect(WORDS.map((w) => (rolling(w, BY).at(-1) ?? 0) % 8)).toEqual([2, 6, 4]);
  });

  it("8 의 배수는 여덟 칸이면 한 칸, 일곱 칸이면 다섯 칸으로 간다. 7 의 배수라면 거꾸로다", () => {
    expect(new Set(NUMBERS.map((n) => n % 8)).size).toBe(1);
    expect(NUMBERS.map((n) => n % 7)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set([7, 14, 21, 28, 35].map((n) => n % 7)).size).toBe(1);
    expect(new Set([7, 14, 21, 28, 35].map((n) => n % 8)).size).toBe(5);
  });

  it("37 을 곱해 위 세 자리를 쓰면 5, 2, 7, 4, 1번으로 흩어진다", () => {
    expect(NUMBERS.map((n) => topDigits(n, ODD))).toEqual([
      { product: 296, low: 40, slot: 5 },
      { product: 592, low: 16, slot: 2 },
      { product: 888, low: 56, slot: 7 },
      { product: 1184, low: 32, slot: 4 },
      { product: 1480, low: 8, slot: 1 },
    ]);
    expect(Math.max(...byTop(NUMBERS).map((c) => c.length))).toBe(1);
  });

  it("이진수로 보면 아래 여섯 자리 가운데 위 세 자리다. 64 의 배수에는 듣지 않는다", () => {
    for (let n = 0; n < 1000; n++) {
      const { low, slot } = topDigits(n, ODD);
      expect(low).toBe((n * ODD) & 0b111111);
      expect(slot).toBe(((n * ODD) & 0b111111) >> 3);
    }
    expect([64, 128, 192].map((n) => topDigits(n, ODD).slot)).toEqual([0, 0, 0]);
  });

  it("장면의 표에는 계산한 칸에 그 키가 들어 있다", () => {
    for (const s of scenarios("en"))
      for (const { state } of s.frames)
        if (state.calc)
          expect(state.table[state.calc.slot].map((e) => e.key)).toContain(state.calc.key);
  });
});
