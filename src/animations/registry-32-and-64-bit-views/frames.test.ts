import { describe as suite, expect, it } from "vitest";
import {
  NAMES,
  REAL,
  found,
  isSplit,
  resolve,
  scenarios,
  type FindState,
  type SplitState,
} from "./frames";

suite("32비트 보기와 64비트 보기 (CASE-529)", () => {
  const [find, split] = scenarios("ko");

  it("같은 이름이 보기에 따라 다른 자리가 되고, 64비트 도구는 32비트 보기에서 찾는다", () => {
    expect(REAL).toEqual({ 32: "HKLM\\SOFTWARE\\WOW6432Node\\App", 64: "HKLM\\SOFTWARE\\App" });
    const rows = find.frames.map((f) => f.state as FindState);
    expect(rows.map((s) => [s.who, s.view, found(s)])).toEqual([
      [32, 32, false],
      [32, 32, true],
      [32, 32, true],
      [64, 64, false],
      [64, 32, true],
    ]);
  });

  it("갈라지는 키와 함께 쓰는 키를 가린다", () => {
    expect(NAMES.map(isSplit)).toEqual([true, false, false, false, true]);
    expect(resolve("HKLM\\Software\\Classes\\CLSID\\{1}", 32)).toBe(
      "HKLM\\SOFTWARE\\Classes\\WOW6432Node\\CLSID\\{1}",
    );
    expect(resolve("HKLM\\SOFTWARE\\Classes\\CLSIDX", 32)).toBe("HKLM\\SOFTWARE\\Classes\\CLSIDX");
    expect(resolve("HKLM\\SOFTWAREX", 32)).toBe("HKLM\\SOFTWAREX");
    expect(split.frames.map((f) => (f.state as SplitState).shown)).toEqual([1, 2, 3, 4, 5]);
  });
});
