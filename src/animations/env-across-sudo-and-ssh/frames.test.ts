import { describe as group, expect, it } from "vitest";
import { across, describe, scenarios } from "./frames";

group("sudo 와 ssh 를 건너는 환경", () => {
  const how = (rows: ReturnType<typeof across>) =>
    Object.fromEntries(rows.map(({ name, how }) => [name, how]));

  it("sudo 는 정해 둔 이름만 남기고 PATH 와 HOME 을 새로 정한다", () => {
    expect(how(across("sudo"))).toEqual({
      TOKEN: "dropped",
      LANG: "kept",
      PATH: "replaced",
      HOME: "replaced",
      SUDO_USER: "added",
    });
    expect(how(across("sudo", ["TOKEN"])).TOKEN).toBe("kept");
  });

  it("ssh 는 LANG 만 보내고 나머지는 건너편이 정한다", () => {
    expect(across("ssh").map(({ there }) => there)).toEqual([
      null,
      "ko_KR.UTF-8",
      "/usr/bin:/bin",
      "/home/dev",
      "...",
    ]);
  });

  it("누가 먼저 읽는지에 따라 결과가 갈린다", () => {
    expect(scenarios("en")[2].frames.map(({ state }) => describe(state))).toEqual([
      "sudo echo $TOKEN | sudo gets nothing yet",
      "sudo echo $TOKEN | sudo gets echo abc | abc",
      "sudo sh -c 'echo $TOKEN' | sudo gets sh -c echo $TOKEN | an empty line",
      "sudo echo hi > /etc/motd | sudo gets nothing yet | /etc/motd: Permission denied",
      "echo hi | sudo tee /etc/motd | sudo gets tee /etc/motd | root opens the file",
    ]);
  });
});
