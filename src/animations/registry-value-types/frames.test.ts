import { describe as suite, expect, it } from "vitest";
import {
  TEXT,
  WANTED,
  hex,
  read,
  scenarios,
  stored,
  usable,
  type NumberState,
  type TextState,
} from "./frames";

suite("레지스트리 값의 종류 (CASE-524)", () => {
  const [text, number] = scenarios("ko");

  it("REG_EXPAND_SZ 만, 그것도 읽는 쪽이 제 변수로 펼친다", () => {
    const rows = text.frames.map((f) => f.state as TextState);
    expect(rows.map((s) => s.reader && s.types.map((t) => read(t, s.reader!)))).toEqual([
      null,
      [TEXT, TEXT],
      [TEXT, "C:\\Users\\sh\\bin"],
      [TEXT, "C:\\Users\\kim\\bin"],
      [TEXT, TEXT],
    ]);
    expect(usable(TEXT)).toBe(false);
    expect(usable(read("REG_EXPAND_SZ", "sh"))).toBe(true);
  });

  it("10 이라고 쳐도 .reg 파일과 16진수 창에서는 16 이 들어간다", () => {
    const last = number.frames.at(-1)!.state as NumberState;
    expect(last.tried.map(stored)).toEqual([10, 16, 16, 10]);
    expect(last.tried.map((w) => stored(w) === WANTED)).toEqual([true, false, false, true]);
    expect([hex(10), hex(16)]).toEqual(["0xa", "0x10"]);
  });
});
