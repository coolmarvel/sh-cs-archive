import { describe as group, expect, it } from "vitest";
import { describe, handOver, scenarios } from "./frames";

group("환경 변수의 복사", () => {
  const [exported, once] = scenarios("ko");

  it("표시를 붙인 변수만 자식에게 건넨다", () => {
    expect(handOver({ color: "blue", exported: false })).toEqual({ PATH: "/usr/bin" });
    expect(handOver({ color: "blue", exported: true })).toEqual({
      COLOR: "blue",
      PATH: "/usr/bin",
    });
  });

  it("띄운 순간의 값이 가고, 그 뒤로는 서로 남남이다", () => {
    const got = exported.frames.map(({ state }) => [state.shell.color, state.child?.env.COLOR]);
    expect(got.slice(4)).toEqual([
      ["blue", "blue"],
      ["blue", "red"],
      ["green", "red"],
      ["green", "green"],
    ]);
  });

  it("명령 앞에 적은 값은 셸에 남지 않고, env -i 는 빈 목록을 건넨다", () => {
    expect(once.frames.every(({ state }) => state.shell.color === null)).toBe(true);
    expect(once.frames.map(({ state }) => describe(state))).toEqual([
      "quiet | shell has no COLOR | no program",
      "COLOR=red ./app | shell has no COLOR | program 1 got PATH=/usr/bin COLOR=red",
      "quiet | shell has no COLOR | no program",
      "env -i ./app | shell has no COLOR | program 2 got nothing",
    ]);
  });
});
