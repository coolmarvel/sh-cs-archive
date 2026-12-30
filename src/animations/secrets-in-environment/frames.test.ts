import { describe as group, expect, it } from "vitest";
import { canRead, describe, look, scenarios } from "./frames";

group("환경에 둔 비밀", () => {
  it("인자는 누구나, 환경과 파일은 주인과 root 만 읽는다", () => {
    expect((["lee", "kim", "root"] as const).map((who) => canRead("args", who))).toEqual([
      true,
      true,
      true,
    ]);
    expect((["env", "file"] as const).map((what) => canRead(what, "lee"))).toEqual([false, false]);
  });

  it("비밀을 환경에 두면 ps 에는 이름만 보인다", () => {
    expect(look("lee", "args", "env")).toMatchObject({ sees: "tool", open: false });
    expect(look("lee", "args", "args").open).toBe(true);
    expect(look("kim", "env", "env").open).toBe(true);
    expect(look("kim", "env", "file").open).toBe(false);
  });

  it("마지막 단계의 모습", () => {
    expect(scenarios("en").map(({ frames }) => describe(frames.at(-1)!.state))).toEqual([
      "secret in args | lee sees tool --password=hunter2 | kim sees tool --password=hunter2 | root sees tool --password=hunter2 | ~/.bash_history: tool --password=hunter2",
      "secret in env | child got SECRET=hunter2 | error.log: SECRET=hunter2",
      "secret in file | tool reads the file | child got KEY_FILE=/etc/tool.key",
    ]);
  });
});
