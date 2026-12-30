import { describe as group, expect, it } from "vitest";
import { EXIT, describe, lookUp, scenarios } from "./frames";

group("PATH 로 명령 찾기", () => {
  const front = ["/home/kim/bin", "/usr/local/bin", "/usr/bin"];

  it("처음 나온 것에서 멈춘다", () => {
    expect(lookUp("report", front)).toEqual({ looked: 1, dir: "/home/kim/bin", outcome: "run" });
    expect(lookUp("report", [...front.slice(1), front[0]])).toEqual({
      looked: 2,
      dir: "/usr/bin",
      outcome: "run",
    });
    expect(lookUp("ls", front).looked).toBe(3);
  });

  it("지금 폴더는 / 를 적거나 빈 칸이 있을 때만 본다", () => {
    const usual = front.slice(1);
    expect(lookUp("tool", usual).outcome).toBe("none");
    expect(lookUp("./tool", usual)).toEqual({ looked: 0, dir: "/home/kim/work", outcome: "run" });
    expect(lookUp("tool", ["", ...usual])).toEqual({
      looked: 1,
      dir: "/home/kim/work",
      outcome: "run",
    });
  });

  it("실행 권한이 없는 파일뿐이면 126, 아예 없으면 127", () => {
    expect(EXIT[lookUp("notes", front).outcome as "denied"]).toBe(126);
    expect(EXIT[lookUp("nope", front).outcome as "none"]).toBe(127);
  });

  it("시나리오마다 마지막 단계의 결과", () => {
    expect(scenarios("ko").map(({ frames }) => describe(frames.at(-1)!.state))).toEqual([
      "report | PATH=/usr/local/bin:/usr/bin:/home/kim/bin | runs /usr/bin/report",
      "notes | PATH=/usr/local/bin:/usr/bin | not on PATH: /home/kim/work | exit 126",
      "tool | PATH=:/usr/local/bin:/usr/bin | runs /home/kim/work/tool",
    ]);
  });
});
