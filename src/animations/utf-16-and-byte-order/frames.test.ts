import { expect, it } from "vitest";
import { codePoint, hexOf } from "@/lib/bytes";
import {
  FIRST_BIG,
  GA,
  MARKS,
  PIECES,
  PLAIN,
  SMILE,
  SMILE_CODE,
  UNITS,
  WORD,
  readAs,
  total,
  units,
  written,
} from "./frames";

it("적은 차례대로 읽으면 제 글자, 거꾸로 읽으면 바이트를 뒤집은 번호가 나온다", () => {
  expect(written("be")).toEqual([0xac, 0x00]);
  expect(written("le")).toEqual([0x00, 0xac]);
  expect(readAs(written("be"), "be")).toBe(GA);
  expect(readAs(written("le"), "le")).toBe(GA);
  expect(codePoint(readAs(written("le"), "be"))).toBe("U+00AC");
});

it("두 칸으로 나눈 셈은 진짜 UTF-16 의 칸과 같다", () => {
  expect(PLAIN).toHaveLength(17);
  expect(parseInt(PIECES.join(""), 2) + FIRST_BIG).toBe(SMILE_CODE);
  expect(PIECES.map((p, i) => (MARKS[i] + p).length)).toEqual([16, 16]);
  expect(UNITS).toEqual(units(SMILE));
  expect(UNITS.map((n) => hexOf(n, 4))).toEqual(["D83D", "DE00"]);
});

it("번호, 칸, 바이트로 센 길이는 2, 3, 7 이다", () => {
  expect([0, 1, 2].map(total)).toEqual([2, 3, 7]);
  const word = WORD.join("");
  expect([[...word].length, word.length, new TextEncoder().encode(word).length]).toEqual([2, 3, 7]);
});
