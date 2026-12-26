import { describe, expect, it } from "vitest";
import { attach, baseOf, fullPath, kindOf, type Places } from "./model";

/** 이 답을 얻은 때의 자리: 명령 프롬프트에서 D: 로 옮긴 적이 없는 프로그램 */
const SYSTEM: Places = { cwd: "C:\\Windows\\System32", drives: {} };

// 윈도우 10 Pro 22H2(19045)의 GetFullPathNameW 가 돌려준 것 (2026-12-26 에 물어봄)
const ANSWERS: [string, string][] = [
  ["..\\Public//notes.txt.", "C:\\Windows\\Public\\notes.txt"],
  ["\\temp\\log.txt", "C:\\temp\\log.txt"],
  ["\\\\server\\share\\docs\\..\\..\\x.txt", "\\\\server\\share\\x.txt"],
  ["C:\\a\\...\\b", "C:\\a\\...\\b"],
  ["C:\\a.\\b", "C:\\a\\b"],
  ["C:\\a..\\b", "C:\\a..\\b"],
  ["C:\\name. . ", "C:\\name"],
  ["C:\\dir \\", "C:\\dir \\"],
  ["C:\\..\\a", "C:\\a"],
  ["D:report.txt", "D:\\report.txt"],
  ["C:report.txt", "C:\\Windows\\System32\\report.txt"],
  ["\\\\.\\C:\\temp\\..\\x.", "\\\\.\\C:\\x"],
  ["//./C:/a//b", "\\\\.\\C:\\a\\b"],
  ["//server/share/a", "\\\\server\\share\\a"],
  ["C:\\temp\\.", "C:\\temp"],
  ["C:\\temp\\..", "C:\\"],
  ["\\\\server\\share\\..", "\\\\server\\share"],
  ["C:/Users/sh", "C:\\Users\\sh"],
  ["C:\\a\\ b", "C:\\a\\ b"],
  [" C:\\a", "C:\\Windows\\System32\\ C:\\a"],
];

describe("윈도우가 경로를 읽는 모형 (OS-003)", () => {
  it.each(ANSWERS)("%s 는 진짜 윈도우의 답과 같다", (path, answer) => {
    expect(fullPath(path, SYSTEM)).toBe(answer);
  });

  it("앞부분이 종류를 정한다", () => {
    expect(
      [
        "C:\\a",
        "C:a",
        "\\a",
        "a",
        "..\\a",
        "\\\\server\\share\\a",
        "\\\\.\\COM56",
        "\\\\?\\C:\\a",
      ].map(kindOf),
    ).toEqual(["absolute", "drive", "rooted", "relative", "relative", "unc", "device", "device"]);
  });

  it("D:파일은 셸이 기억하는 D: 의 자리에 붙고, 기억이 없으면 뿌리에 붙는다", () => {
    // 실험: 명령 프롬프트에서 cd D:\develop 뒤에 띄운 프로그램은 D:\develop\report.txt 라고 답했다
    const moved: Places = { cwd: "C:\\Windows", drives: { "D:": "D:\\develop" } };
    expect(attach("D:report.txt", moved)).toBe("D:\\develop\\report.txt");
    expect(attach("D:report.txt", { cwd: "C:\\Windows", drives: {} })).toBe("D:\\report.txt");
    // 지금 있는 폴더가 D: 이면 기억이 아니라 그 폴더다
    const inside: Places = { cwd: "D:\\develop\\site", drives: { "D:": "D:\\develop" } };
    expect(attach("D:report.txt", inside)).toBe("D:\\develop\\site\\report.txt");
  });

  it("완전한 경로에는 아무것도 붙지 않는다", () => {
    for (const path of ["C:\\a", "\\\\server\\share\\a", "\\\\.\\COM56"])
      expect(baseOf(path, SYSTEM)).toBe("");
    expect(baseOf("\\a", SYSTEM)).toBe("C:");
  });
});
