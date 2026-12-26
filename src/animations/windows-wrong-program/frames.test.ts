import { describe as group, expect, it } from "vitest";
import { candidates, describe, LINE, looksHere, pick, PLANTED, REAL, scenarios } from "./frames";

group("이름은 같은데 다른 프로그램 (CASE-522)", () => {
  it("지금 폴더를 보는 것은 변수가 없는 명령 프롬프트뿐이다", () => {
    expect((["cmd", "powershell", "guarded"] as const).map(looksHere)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("문서의 예: 빈칸마다 끊은 네 후보", () => {
    expect(candidates("c:\\program files\\sub dir\\program name")).toEqual([
      "c:\\program.exe",
      "c:\\program files\\sub.exe",
      "c:\\program files\\sub dir\\program.exe",
      "c:\\program files\\sub dir\\program name.exe",
    ]);
  });

  it("C:\\my.exe 가 생기기 전에는 진짜가 실행되고 생긴 뒤에는 그것이 실행된다", () => {
    expect(pick(LINE, [REAL])).toBe(REAL);
    expect(pick(LINE, [REAL, PLANTED])).toBe(PLANTED);
  });

  it("따옴표로 감싸면 후보가 하나다", () => {
    expect(candidates(`"${REAL}" one`)).toEqual([REAL]);
    expect(pick(`"${REAL}" one`, [REAL, PLANTED])).toBe(REAL);
  });

  it("그림 설명", () => {
    const [folder, quote] = scenarios("ko");
    expect(describe(folder.frames[1].state)).toBe(
      "cmd hostname; runs the one in the current folder",
    );
    expect(describe(quote.frames[3].state)).toBe(
      "C:\\my app\\tool.exe one; candidate C:\\my.exe; runs C:\\my.exe",
    );
  });
});
