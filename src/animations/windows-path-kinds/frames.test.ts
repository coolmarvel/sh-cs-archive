import { describe, expect, it } from "vitest";
import { PLACES, scenarios, type ShapeState, type ShellState } from "./frames";
import { fullPath } from "./model";

describe("경로의 앞부분이 기준을 정한다 (OS-003, CASE-510)", () => {
  it("모양마다 붙는 것과 결과", () => {
    const shapes = scenarios("ko")[0].frames.map((f) => f.state as ShapeState);
    expect(shapes.map((s) => [s.path, s.base, s.result])).toEqual([
      ["C:\\temp\\log.txt", "", "C:\\temp\\log.txt"],
      ["notes.txt", "C:\\Users\\sh\\", "C:\\Users\\sh\\notes.txt"],
      ["\\temp\\log.txt", "C:", "C:\\temp\\log.txt"],
      ["D:report.txt", "D:\\data\\", "D:\\data\\report.txt"],
      ["C:temp\\log.txt", "C:\\Users\\sh\\", "C:\\Users\\sh\\temp\\log.txt"],
      ["\\\\server\\share\\a.txt", "", "\\\\server\\share\\a.txt"],
    ]);
    // 이 경로들은 붙이기만 해도 이미 다듬어져 있다
    for (const s of shapes) expect(fullPath(s.path, PLACES)).toBe(s.result);
  });

  it("같은 D:report.txt 가 D: 의 자리에 따라 달라진다", () => {
    const shell = scenarios("ko")[1].frames.map((f) => f.state as ShellState);
    expect(shell.map((s) => s.result)).toEqual([
      "D:\\report.txt",
      "D:\\data\\report.txt",
      "D:\\logs\\report.txt",
      "D:\\logs\\report.txt",
      "D:\\report.txt",
    ]);
    // cd D:\... 는 지금 있는 폴더를 바꾸지 않는다. 바탕 화면에서 띄운 것은 프로그램이 든 폴더에서 시작한다
    expect(shell.map((s) => s.places.cwd)).toEqual([
      "C:\\Windows",
      "C:\\Windows",
      "C:\\Windows",
      "C:\\Windows",
      "C:\\Users\\sh\\Desktop",
    ]);
  });
});
