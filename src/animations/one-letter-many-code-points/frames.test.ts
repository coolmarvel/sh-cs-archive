import { expect, it } from "vitest";
import { codePoint, hex, utf8 } from "@/lib/bytes";
import { FAMILY, LOOSE, NAMES, NUMBERS, SOLID, TYPED, secondOf } from "./frames";

const text = (s: string) => utf8(s).map(hex).join(" ");

it("'각' 은 번호 하나나 셋이고, 바이트는 셋이나 아홉이다", () => {
  expect([...SOLID].map(codePoint)).toEqual(["U+AC01"]);
  expect([...LOOSE].map(codePoint)).toEqual(["U+1100", "U+1161", "U+11A8"]);
  expect(text(SOLID)).toBe("EA B0 81");
  expect(text(LOOSE)).toBe("E1 84 80 E1 85 A1 E1 86 A8");
  expect(SOLID === LOOSE).toBe(false);
  expect(secondOf({ kind: "form", loose: true, bytes: true, joined: true })).toBe(SOLID);
});

it("보고서.txt 는 13바이트와 22바이트이고, 자판으로 친 이름은 첫째다", () => {
  expect(NAMES.map((n) => utf8(n).length)).toEqual([13, 22]);
  expect(NAMES.indexOf(TYPED)).toBe(0);
});

it("가족 그림 문자는 번호 다섯, UTF-16 여덟 칸, UTF-8 열여덟 바이트다", () => {
  expect(NUMBERS.map(codePoint)).toEqual(["U+1F468", "U+200D", "U+1F469", "U+200D", "U+1F466"]);
  expect([FAMILY.length, utf8(FAMILY).length]).toEqual([8, 18]);
});
