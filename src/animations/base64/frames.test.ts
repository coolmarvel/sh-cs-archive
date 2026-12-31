import { expect, it } from "vitest";
import { utf8 } from "@/lib/bytes";
import { ENCODED, LETTERS, SECRET, WHOLE, encode, pads, sextets } from "./frames";

it("세 바이트를 여섯 비트씩 끊으면 네 글자다", () => {
  expect(LETTERS).toHaveLength(64);
  expect(sextets(WHOLE).map((s) => [s.value, s.letter])).toEqual([
    [34, "i"],
    [21, "V"],
    [1, "B"],
    [14, "O"],
  ]);
});

it("모든 길이에서 진짜 Base64 와 같고, 길이는 4의 배수다", () => {
  for (const text of ["", "H", "Hi", "Hi!", "가", "한글 A", SECRET]) {
    const bytes = utf8(text);
    expect(encode(bytes)).toBe(btoa(String.fromCharCode(...bytes)));
    expect(encode(bytes).length).toBe(Math.ceil(bytes.length / 3) * 4);
  }
  expect([encode(utf8("Hi")), encode(utf8("H"))]).toEqual(["SGk=", "SA=="]);
  expect([pads(utf8("Hi")), pads(utf8("H"))]).toEqual([1, 2]);
  expect(atob(ENCODED)).toBe(SECRET);
});
