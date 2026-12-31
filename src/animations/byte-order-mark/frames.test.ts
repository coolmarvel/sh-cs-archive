import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import { GA, MARK, SCRIPT, cellOf, fileOf, same, starts, textOf, tried } from "./frames";

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");

it("표시는 차례에 따라 FE FF 나 FF FE 가 되고, 그것을 보고 고른 차례로 '가' 를 읽는다", () => {
  expect(text(fileOf("be"))).toBe("FE FF AC 00");
  expect(text(fileOf("le"))).toBe("FF FE 00 AC");
  expect(tried(fileOf("be"))).toBe(0xfeff);
  expect(tried(fileOf("le"))).toBe(0xfffe);
  expect([textOf(fileOf("be")), textOf(fileOf("le"))]).toEqual([GA, GA]);
});

it("UTF-8 의 표시는 EF BB BF 이고, 스크립트의 첫 두 바이트를 밀어낸다", () => {
  expect(text(MARK)).toBe("EF BB BF");
  expect(text(SCRIPT.slice(0, 2))).toBe("23 21");
  expect(starts({ kind: "script", bom: false, look: true })).toBe(true);
  expect(starts({ kind: "script", bom: true, look: true })).toBe(false);
});

it("표시가 붙은 첫 칸은 다섯 바이트라 찾는 이름과 다르다", () => {
  const cell = { kind: "table", file: true, compared: true } as const;
  expect(text(cellOf({ ...cell, bom: true }))).toBe("EF BB BF 69 64");
  expect(same({ ...cell, bom: true })).toBe(false);
  expect(same({ ...cell, bom: false })).toBe(true);
});
