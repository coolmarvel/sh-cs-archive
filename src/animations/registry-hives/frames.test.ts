import { describe as suite, expect, it } from "vitest";
import {
  HIVES,
  hiveOf,
  real,
  scenarios,
  survives,
  type AttachState,
  type FindState,
} from "./frames";

suite("레지스트리 하이브 (CASE-526)", () => {
  const [attach, find] = scenarios("ko");

  it("켤 때 시스템의 것, 로그인할 때 그 사람의 것이 붙고, 로그인하지 않은 사람은 없다", () => {
    const rows = attach.frames.map((f) => f.state as AttachState);
    expect(rows.map((s) => s.attached.length)).toEqual([0, 2, 3, 4, 4, 5]);
    expect(rows[4].attached).not.toContain("kim");
    expect(rows[5].now).toEqual(["kim"]);
    expect(HIVES.filter((h) => !survives(h))).toEqual(["HARDWARE"]);
    for (const s of rows) expect(s.attached).toEqual(expect.arrayContaining([...s.now]));
  });

  it("경로가 어느 파일에 적히는지 찾는다", () => {
    const rows = find.frames.map((f) => f.state as FindState);
    expect(rows.map((s) => hiveOf(s.path)?.file)).toEqual([
      "System32\\config\\SOFTWARE",
      "Users\\sh\\NTUSER.DAT",
      "Users\\sh\\...\\UsrClass.dat",
      null,
    ]);
    expect(real("HKCU\\Software\\Classes")).toBe("HKU\\S-1-5-21-...-1001_Classes");
    expect(real("HKCU\\Software\\ClassesX")).toBe("HKU\\S-1-5-21-...-1001\\Software\\ClassesX");
    expect(hiveOf("HKLM\\SOFTWARE")?.at).toBe("HKLM\\SOFTWARE");
    expect(hiveOf("HKLM\\SOFT")).toBeNull();
  });
});
