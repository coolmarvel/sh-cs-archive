import { describe as group, expect, it } from "vitest";
import { describe, resolve, scenarios, type Known } from "./frames";

group("이름 하나에 후보가 여럿일 때", () => {
  const all: Known = { alias: "a", function: "f", builtin: "b", hash: "h", path: "p" };

  it("적는 법마다 처음 만나는 자리가 다르다", () => {
    expect(resolve(all, "plain").hit).toBe("alias");
    expect(resolve(all, "quoted").hit).toBe("function");
    expect(resolve(all, "command").hit).toBe("builtin");
    expect(resolve(all, "env").hit).toBe("path");
  });

  it("없는 이름은 모두 지나고, 기억한 자리는 PATH 보다 먼저다", () => {
    expect(resolve({}, "plain")).toEqual({
      passed: ["alias", "function", "builtin", "hash", "path"],
      hit: null,
    });
    expect(resolve({ hash: "h", path: "p" }, "plain").hit).toBe("hash");
  });

  it("장면마다 나온 자리와 결과", () => {
    const seen = scenarios("ko").map(({ frames }) =>
      frames.map(({ state }) => `${state.command}: ${state.hit ?? "-"}`),
    );
    expect(seen[0].at(-1)).toBe("cd /srv: builtin");
    expect(seen[1]).toEqual([
      ": -",
      "echo hi: alias",
      "\\echo hi: function",
      "command echo hi: builtin",
      "env echo hi: path",
    ]);
    expect(seen[2]).toEqual([": -", ": -", "tool: hash", "hash -r: -", "tool: path"]);
    expect(describe(scenarios("en")[2].frames[2].state)).toBe(
      "tool | knows hash path | not in alias function builtin | found in hash | No such file or directory",
    );
  });
});
