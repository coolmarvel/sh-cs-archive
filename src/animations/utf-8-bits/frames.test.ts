import { expect, it } from "vitest";
import { decode, hex, utf8 } from "@/lib/bytes";
import {
  BYTES,
  CODE,
  LETTER,
  MARKS,
  PIECES,
  SIZES,
  STREAM,
  TEXT,
  lengthOf,
  markOf,
  runs,
} from "./frames";

it("조각을 이으면 번호의 비트이고, 표시를 붙이면 진짜 UTF-8 바이트다", () => {
  expect(parseInt(PIECES.join(""), 2)).toBe(CODE);
  expect(PIECES.map((p, i) => (MARKS[i] + p).length)).toEqual([8, 8, 8]);
  expect(BYTES).toEqual(utf8(LETTER));
  expect(BYTES.map(hex).join(" ")).toBe("ED 95 9C");
});

it("첫 바이트가 알려 주는 길이는 실제 길이와 같다", () => {
  expect(SIZES.map((c) => utf8(c).length)).toEqual([1, 2, 3, 4]);
  for (const c of SIZES) expect(lengthOf(utf8(c)[0])).toBe(utf8(c).length);
  expect(SIZES.map((c) => markOf(utf8(c)[0]))).toEqual([1, 3, 4, 5]);
  for (const c of SIZES) for (const b of utf8(c).slice(1)) expect(lengthOf(b)).toBe(0);
});

it("맨 앞 한 바이트를 잃으면 한 글자만 잃고, 결과는 진짜 디코더와 같다", () => {
  const read = (lost: 0 | 1) =>
    runs({ kind: "lost", lost, read: true })
      .map((r) => r.letter ?? "\ufffd")
      .join("");
  expect(read(0)).toBe(TEXT);
  expect(read(1)).toBe("\ufffd\ufffd아온다");
  expect(read(1)).toBe(decode(STREAM.slice(1), "utf-8"));
});
