import { describe as suite, expect, it } from "vitest";
import {
  FILE,
  STOPS,
  commandFor,
  extension,
  scenarios,
  winner,
  type ChainState,
  type WinState,
} from "./frames";

suite("확장자와 연결 프로그램 (CASE-528)", () => {
  const [chain, win] = scenarios("ko");

  it("확장자, 종류의 이름, 명령을 차례로 지나 파일의 경로가 든 한 줄이 된다", () => {
    expect(extension(FILE)).toBe(".abc");
    expect(extension("C:\\a.b\\REPORT.Final.ABCX")).toBe(".abcx");
    expect(commandFor(FILE)).toBe('"C:\\App\\abc.exe" "C:\\Docs\\memo.abc"');
    expect(commandFor("C:\\Docs\\my $& memo.abcx")).toBe(
      '"C:\\App\\abc.exe" "C:\\Docs\\my $& memo.abcx"',
    );
    const passed = chain.frames.map((f) => (f.state as ChainState).passed);
    expect(passed.map((p) => p[p.length - 1])).toEqual([...STOPS]);
  });

  it("고른 것, 내 쪽, 모두의 쪽 차례로 이기고, 표시가 어긋난 선택은 버려진다", () => {
    const rows = win.frames.map((f) => f.state as WinState);
    expect(rows.map(winner)).toEqual(["everyone", "mine", "choice", "choice", null]);
    expect(rows.map((s) => (winner(s) ? s.set[winner(s)!] : null))).toEqual([
      "Abc.File",
      "X.File",
      "Y.File",
      "Y.File",
      null,
    ]);
  });
});
