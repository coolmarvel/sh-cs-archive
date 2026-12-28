import { describe as suite, expect, it } from "vitest";
import { landing, merge, scenarios, type ReadState, type WriteState } from "./frames";

suite("HKEY_CLASSES_ROOT (CASE-527)", () => {
  const [read, write] = scenarios("ko");

  it("값 하나마다 따로 겹치고, 이름이 같은 값만 내 쪽 것이 보인다", () => {
    const views = read.frames.map((f) => {
      const s = f.state as ReadState;
      return merge(s.machine, s.user).map((m) => `${m.name}=${m.data}:${m.from}`);
    });
    const all = ["=Abc.File:machine", "Content Type=text/plain:machine"];
    expect(views).toEqual([
      all,
      all,
      ["=My.File:user", all[1]],
      ["=My.File:user", all[1], "PerceivedType=text:user"],
      [...all, "PerceivedType=text:user"],
    ]);
  });

  it("HKCR 로 적으면 내 쪽에 있는 키의 값만 내 쪽으로 간다", () => {
    expect(landing("value", true)).toBe("user");
    expect([landing("value", false), landing("key", true), landing("key", false)]).toEqual([
      "machine",
      "machine",
      "machine",
    ]);
    const rows = write.frames.map((f) => f.state as WriteState);
    expect(rows.map((s) => [s.side, s.ok])).toEqual([
      ["machine", false],
      ["user", true],
      ["machine", false],
      ["user", true],
    ]);
    expect(rows[3].asked.startsWith("HKCU")).toBe(true);
  });
});
