import { describe, expect, it } from "vitest";
import { PLACES, pathSearchFrames, roleLabel } from "./frames";
import { ENV_LINE, SCENE_TEXT, stageLabel } from "./path-search-demo";
import { CHIP_W, DIR_X, FILES_X, ROLE_X, VIEW_W, chipX } from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[\u3131-\uD7A3]/.test(c) ? px : px * 0.6), 0);

const run = (sc: Parameters<typeof pathSearchFrames>[0]) =>
  pathSearchFrames(sc, "ko").at(-1)!.state.result;

describe("CASE-037 같은 폴더에서 셸마다 다른 tool", () => {
  it("명령 프롬프트는 현재 디렉터리의 tool.bat (현재 디렉터리가 PATH 보다 먼저)", () => {
    const f = pathSearchFrames("cmd", "ko");
    expect(run("cmd")).toBe("C:\\lab\\cur\\tool.bat");
    // .COM, .EXE 를 붙여 보고 .BAT 에서 찾는다
    expect(f[1].state.tried[0]).toBe(3);
    expect(f).toHaveLength(3);
  });

  it("빈 폴더에서는 p2 의 tool.bat: 폴더를 먼저 고르므로 p3 의 tool.com 까지 가지 않는다", () => {
    const f = pathSearchFrames("cmdEmpty", "ko");
    expect(run("cmdEmpty")).toBe("C:\\lab\\p2\\tool.bat");
    expect(f.at(-1)!.state.status).toEqual(["miss", "miss", "hit", "todo"]);
    expect(f.at(-1)!.caption).toContain("p3 의 tool.com 까지 가지 않는다");
  });

  it("PowerShell 은 이름 표를 먼저 보고 현재 디렉터리는 건너뛰어 p2 의 tool.bat", () => {
    const f = pathSearchFrames("ps", "en");
    expect(f.at(-1)!.state.result).toBe("C:\\lab\\p2\\tool.bat");
    expect(f.at(-1)!.state.status).toEqual(["miss", "skip", "miss", "hit", "todo"]);
  });

  it("CreateProcess 는 여섯 곳을 .exe 하나로 보고 p3 의 tool.exe (cur, p2 의 .bat .cmd 는 건너뜀)", () => {
    const f = pathSearchFrames("create", "ko");
    expect(PLACES.create.map((p) => p.role)).toEqual([
      "parent",
      "cur",
      "sys32",
      "sys16",
      "win",
      "path",
      "path",
      "path",
    ]);
    expect(run("create")).toBe("C:\\lab\\p3\\tool.exe");
    expect(f.at(-1)!.state.status.slice(0, 7)).toEqual(Array(7).fill("miss"));
    expect(f[2].caption).toContain("tool.bat 파일이 있지만");
    expect(f).toHaveLength(10);
    expect(stageLabel(f.at(-1)!.state)).toBe("run C:\\lab\\p3\\tool.exe");
  });
});

describe("실행 파일 찾기 장면 배치", () => {
  it("역할, 폴더, 칩, 파일 열이 겹치지 않고 그림 안에 든다", () => {
    for (const loc of ["ko", "en"] as const) {
      for (const sc of ["cmd", "cmdEmpty", "ps", "create"] as const) {
        for (const p of PLACES[sc]) {
          expect(ROLE_X + textW(roleLabel(p, loc), 12)).toBeLessThan(DIR_X - 6);
          const dir = p.role === "names" ? SCENE_TEXT[loc].namesRow : p.dir;
          expect(DIR_X + textW(dir, 12)).toBeLessThan(chipX(0) - 6);
        }
        expect(16 + textW(ENV_LINE(sc, loc), 12)).toBeLessThan(VIEW_W - 8);
      }
      expect(chipX(3) + CHIP_W).toBeLessThan(FILES_X - 6);
      expect(FILES_X + textW("tool.bat tool.cmd", 12)).toBeLessThan(VIEW_W - 4);
      expect(textW(".COM", 11)).toBeLessThan(CHIP_W - 6);
    }
  });
});
