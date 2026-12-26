import { describe as group, expect, it } from "vitest";
import { describe, KINDS, lookup, scenarios, TOOL, WHERE } from "./frames";

group("PowerShell 이 명령을 찾는 차례 (CASE-520)", () => {
  it("별칭, 함수, cmdlet, 바깥 프로그램의 차례다", () => {
    expect(KINDS).toEqual(["alias", "function", "cmdlet", "program"]);
  });

  it("where 는 별칭에서 멈추고 where.exe 는 끝까지 간다", () => {
    expect(lookup("where", WHERE)).toEqual({ kind: "alias", found: "Where-Object" });
    expect(lookup("where.exe", WHERE)).toEqual({
      kind: "program",
      found: "System32\\where.exe",
    });
  });

  it("함수는 파일보다 앞서고 별칭은 함수보다 앞선다", () => {
    const f = { ...TOOL, function: { tool: "function" } };
    expect(lookup("tool", f)?.kind).toBe("function");
    expect(lookup("tool", { ...f, alias: { tool: "Get-Location" } })?.kind).toBe("alias");
  });

  it("이름만 치면 PATH 의 것이 실행되고, 어디에도 없으면 못 찾는다", () => {
    expect(lookup("tool", TOOL)?.found).toBe("C:\\two\\tool.bat");
    expect(lookup("tool", {})).toBeNull();
  });

  it("그림 설명", () => {
    expect(describe(scenarios("ko")[0].frames[2].state)).toBe(
      "where git; stops at alias: Where-Object; hidden program: System32\\where.exe",
    );
    expect(describe(scenarios("ko")[1].frames[3].state)).toBe(
      ".\\tool; runs the file in the current folder",
    );
  });
});
