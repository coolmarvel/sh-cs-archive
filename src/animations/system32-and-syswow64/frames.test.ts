import { describe as suite, expect, it } from "vitest";
import { resolve, scenarios, type AskState, type NameState } from "./frames";

suite("System32 와 SysWOW64 (CASE-515)", () => {
  // 윈도우 10 (19045)에서 64비트와 32비트 PowerShell 로 물은 답
  it.each([
    [64, "System32\\cmd.exe", 289792],
    [64, "System32\\OpenSSH\\ssh.exe", 1246208],
    [64, "Sysnative\\cmd.exe", null],
    [64, "Sysnative\\OpenSSH\\ssh.exe", null],
    [64, "SysWOW64\\cmd.exe", 236544],
    [64, "System32\\drivers\\etc\\hosts", 1060],
    [32, "System32\\cmd.exe", 236544],
    [32, "System32\\OpenSSH\\ssh.exe", null],
    [32, "Sysnative\\cmd.exe", 289792],
    [32, "Sysnative\\OpenSSH\\ssh.exe", 1246208],
    [32, "SysWOW64\\cmd.exe", 236544],
    [32, "System32\\drivers\\etc\\hosts", 1060],
  ] as const)("%i비트 프로그램이 %s 를 열면", (bits, path, size) => {
    expect(resolve(bits, path).size).toBe(size);
  });

  it("장면은 여섯 번 묻고, 길이 갈리는 네 가지를 모두 보인다", () => {
    const asked = scenarios("ko")[0].frames.map((f) => f.state as AskState);
    expect(asked.map((s) => resolve(s.bits, s.path).route)).toEqual([
      "plain",
      "redirected",
      "redirected",
      "alias",
      "plain",
      "exempt",
    ]);
    expect(asked.map((s) => resolve(s.bits, s.path).size !== null)).toEqual([
      true,
      true,
      false,
      true,
      false,
      true,
    ]);
  });

  it("이름의 까닭: 두 폴더가 생긴 뒤에야 리디렉터가 필요하다", () => {
    const names = scenarios("en")[1].frames.map((f) => f.state as NameState);
    expect(names.map((s) => [s.windows, s.program, s.second, s.redirector])).toEqual([
      [32, 32, false, false],
      [64, 64, false, false],
      [64, 32, true, false],
      [64, 32, true, true],
    ]);
  });
});
