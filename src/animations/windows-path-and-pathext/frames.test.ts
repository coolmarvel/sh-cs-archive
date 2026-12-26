import { describe as group, expect, it } from "vitest";
import { describe, find, findAll, FOLDERS, PATHEXT, scenarios } from "./frames";

group("PATH 와 PATHEXT (CASE-519)", () => {
  it("앞 폴더의 .cmd 가 뒤 폴더의 .com 을 이긴다", () => {
    expect(find({ "C:\\one": [".cmd"], "C:\\two": [".com", ".exe"] })).toEqual({
      folder: "C:\\one",
      ext: ".cmd",
    });
  });

  it("한 폴더 안에서는 PATHEXT 의 차례다", () => {
    expect(PATHEXT).toEqual([".com", ".exe", ".bat", ".cmd"]);
    expect(find({ "C:\\two": [".cmd", ".exe", ".bat"] })?.ext).toBe(".exe");
  });

  it("지금 폴더가 맨 앞이다", () => {
    expect(FOLDERS[0]).toBe("C:\\work");
    expect(find({ "C:\\work": [".bat"], "C:\\one": [".exe"] })?.folder).toBe("C:\\work");
  });

  it("where 는 실험과 같은 차례로 모두 보여 준다", () => {
    const { files } = scenarios("ko")[1].frames[0].state;
    expect(findAll(files).map((h) => `${h.folder}\\tool${h.ext}`)).toEqual([
      "C:\\work\\tool.bat",
      "C:\\two\\tool.bat",
      "C:\\two\\tool.cmd",
      "C:\\three\\tool.com",
      "C:\\three\\tool.exe",
    ]);
  });

  it("없으면 아무것도 고르지 않는다", () => {
    expect(find({})).toBeNull();
  });

  it("그림 설명", () => {
    expect(describe(scenarios("ko")[0].frames[3].state)).toBe(
      "tool; C:\\work: none; C:\\one: none; C:\\two: tool.bat, tool.cmd; C:\\three: tool.com, tool.exe; runs C:\\two\\tool.bat",
    );
  });
});
