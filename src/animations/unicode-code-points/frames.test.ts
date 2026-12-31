import { expect, it } from "vitest";
import { BASE, BLOCK, CODE, ENDS, FIRSTS, ORDER, VOWELS, cell } from "./frames";

it("한글의 번호를 셈하면 유니코드 번호와 같다", () => {
  expect(ORDER).toBe(10588);
  expect(CODE).toBe("한".codePointAt(0));
  expect(BLOCK).toBe(588);
  expect(FIRSTS * VOWELS * ENDS).toBe(11172);
  expect(String.fromCodePoint(BASE)).toBe("가");
  expect(String.fromCodePoint(BASE + 11171)).toBe("힣");
});

it("같은 번호를 세 가지로 적은 바이트 (iconv 로 얻은 값과 같다)", () => {
  expect([0, 1, 2].map((i) => cell("한", i))).toEqual(["ED 95 9C", "D5 5C", "00 00 D5 5C"]);
  expect([0, 1, 2].map((i) => cell("A", i))).toEqual(["41", "00 41", "00 00 00 41"]);
});
