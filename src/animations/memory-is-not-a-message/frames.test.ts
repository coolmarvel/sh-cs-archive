import { expect, it } from "vitest";
import { hex } from "@/lib/bytes";
import { FIELDS, PARTS, agreed, memoryOf, partBytes, readField, type Slot } from "./frames";

const show = (slots: readonly Slot[]) =>
  slots.map((s) => (s.field === null ? ".." : hex(s.byte))).join(" ");

it("메모리의 모습은 컴파일러가 놓은 것과 같다: 여섯 바이트의 값이 열두 칸을 쓴다", () => {
  expect(show(memoryOf("little"))).toBe("14 .. .. .. E8 03 00 00 03 .. .. ..");
  expect(show(memoryOf("big"))).toBe("14 .. .. .. 00 00 03 E8 03 .. .. ..");
  expect(show(agreed())).toBe("14 00 00 03 E8 03");
});

it("적은 차례로 읽으면 처음의 값이고, 다른 차례로 읽으면 엉뚱한 수다", () => {
  FIELDS.forEach(({ value }, i) => {
    expect(readField(memoryOf("little"), i, "little")).toBe(value);
    expect(readField(memoryOf("big"), i, "big")).toBe(value);
    expect(readField(agreed(), i, "big")).toBe(value);
  });
  expect(readField(memoryOf("little"), 1, "big")).toBe(3892510720);
});

it("약속한 차례로 적은 바이트는 다섯이다", () => {
  expect(PARTS.flatMap(partBytes).map(hex).join(" ")).toBe("03 4B 69 6D 14");
});
