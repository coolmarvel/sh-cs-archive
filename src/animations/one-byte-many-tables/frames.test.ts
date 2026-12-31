import { expect, it } from "vitest";
import { byteIn, decode, hex } from "@/lib/bytes";
import { PAIR, RUSSIAN, TABLES, letterIn, wordIn } from "./frames";

it("앞의 절반은 모든 표에서 ASCII 와 같고, 뒤의 절반은 표마다 다르다", () => {
  for (const { label } of [...TABLES, ...RUSSIAN])
    for (let b = 0x20; b < 0x7f; b++) expect(decode([b], label)).toBe(String.fromCharCode(b));
  expect(TABLES.map((t) => letterIn(t, 0xc7)).join(" ")).toBe("Ç Ч Η");
  for (const t of TABLES)
    for (const c of t.sample.split(" ")) expect(byteIn(c, t.label)).toBeGreaterThan(0x9f);
});

it("같은 낱말의 바이트가 세 표에서 다르다 (iconv 로 얻은 값)", () => {
  expect(RUSSIAN.map((t) => wordIn(t.label).map(hex).join(" "))).toEqual([
    "B4 D0",
    "E4 C1",
    "C4 E0",
  ]);
  expect(decode(wordIn("windows-1251"), "koi8-r")).toBe("дЮ");
  expect(decode(wordIn("windows-1251"), "windows-1251")).toBe("Да");
});

it("두 글자를 함께 담은 표가 없다", () => {
  expect(TABLES.map((t) => PAIR.map((c) => byteIn(c, t.label)))).toEqual([
    [0xe9, null],
    [null, 0xef],
    [null, null],
  ]);
});
