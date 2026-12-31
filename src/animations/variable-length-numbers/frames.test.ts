import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import {
  BITS,
  BYTES,
  NUMBERS,
  ORDER,
  PIECES,
  RAW,
  SAMPLES,
  STREAM,
  numbersIn,
  varint,
  zigzag,
} from "./frames";

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");

it("일곱 비트씩 나눈 조각이 바이트가 된다. 형식 문서의 보기와 같다", () => {
  expect([BITS, PIECES]).toEqual(["100101100", ["10", "0101100"]]);
  expect(text(BYTES)).toBe("AC 02");
  expect(text(varint(150n))).toBe("96 01");
  expect([127n, 128n, 16383n, 16384n].map((n) => varint(n).length)).toEqual([1, 2, 2, 3]);
});

it("맨 앞 비트만 보고 이어진 줄에서 처음의 수를 되찾는다", () => {
  expect(text(STREAM)).toBe("05 AC 02 96 01");
  expect(numbersIn(STREAM).map((n) => n.value)).toEqual([...NUMBERS]);
});

it("-1 은 그대로면 열 바이트, 번호를 다시 매기면 한 바이트다", () => {
  expect(text(RAW)).toBe("FF FF FF FF FF FF FF FF FF 01");
  expect(ORDER.map(zigzag)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  expect(SAMPLES.map((n) => text(varint(BigInt(zigzag(n)))))).toEqual(["01", "02", "7F", "7E"]);
  expect([-65, 64].map((n) => varint(BigInt(zigzag(n))).length)).toEqual([2, 2]);
});
