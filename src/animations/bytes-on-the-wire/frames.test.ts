import { describe, expect, it } from "vitest";
import { bits, hex, utf8 } from "@/lib/bytes";
import { arrived, cp1252, scenarios } from "./frames";

const [hello, broken] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const row = (s: (typeof hello)[number]) => s.cells.map((c) => c.label).join(" ");

describe("글자에서 바이트, 비트로 (NET-002)", () => {
  it("Hello 는 UTF-8 로 48 65 6C 6C 6F, H 의 비트는 01001000", () => {
    expect(utf8("Hello").map(hex).join(" ")).toBe("48 65 6C 6C 6F");
    expect(bits(0x48)).toBe("01001000");
    expect(row(hello[1])).toBe("48 65 6C 6C 6F");
    expect(hello[2].open).toEqual({ index: 0, bits: "01001000" });
  });

  it("받는 쪽은 같은 비트 여덟 개로 같은 바이트를 되찾는다", () => {
    expect(hello.map(arrived)).toEqual([false, false, false, false, true, false]);
    expect(hello[4].open).toEqual(hello[3].open);
    expect(row(hello[4])).toBe(row(hello[1]));
  });

  it("받는 쪽이 같은 문자 집합으로 읽으면 처음 글자가 된다", () => {
    expect(row(hello.at(-1)!)).toBe("H e l l o");
    expect(row(broken.at(-1)!)).toBe("가");
  });

  it("가 는 EA B0 80 이고, 바이트는 그대로인데 windows-1252 로 읽으면 다른 글자 셋이 된다", () => {
    expect(row(broken[1])).toBe("EA B0 80");
    expect(row(broken[2])).toBe(row(broken[1]));
    expect(row(broken[3])).toBe("ê ° €");
    // 브라우저의 디코더와 같은 결과다
    expect(utf8("가").map(cp1252).join("")).toBe(
      new TextDecoder("windows-1252").decode(new Uint8Array(utf8("가"))),
    );
  });
});
