import { describe as group, expect, it } from "vitest";
import {
  describe,
  knowsRegister,
  looked,
  ORDER,
  PLACES,
  scenarios,
  search,
  withExe,
} from "./frames";

group("프로그램이 프로그램을 찾는 차례 (CASE-521)", () => {
  it("여섯 곳의 차례는 문서와 같다", () => {
    expect(PLACES).toEqual(["app", "current", "system32", "system", "windows", "path"]);
  });

  it("확장자가 없을 때만 .exe 를 붙인다", () => {
    expect(withExe("helper")).toBe("helper.exe");
    expect(withExe("helper.com")).toBe("helper.com");
    expect(withExe("helper.")).toBe("helper.");
  });

  it(".bat 은 있어도 지나치고 PATH 의 .exe 를 찾는다", () => {
    expect(search("helper", { current: "helper.bat", path: "helper.exe" })).toBe("path");
  });

  it("띄우는 프로그램 옆의 것이 지금 폴더보다 먼저다", () => {
    expect(search("helper", { app: "helper.exe", current: "helper.exe" })).toBe("app");
    expect(search("helper", {})).toBeNull();
  });

  it("등록표는 명령 프롬프트만 모른다", () => {
    expect((["cmd", "run", "start"] as const).map(knowsRegister)).toEqual([false, true, true]);
  });

  it("실행 창은 등록표를 먼저, start 는 폴더를 먼저 본다", () => {
    expect(ORDER.run[0]).toBe("register");
    expect(ORDER.start[0]).toBe("folders");
    const at = (who: "cmd" | "run" | "start") =>
      looked({ kind: "register", who, typed: "excel", asking: false });
    expect(at("cmd")).toEqual(["folders"]);
    expect(at("run")).toEqual(["register"]);
    expect(at("start")).toEqual(["folders", "register"]);
  });

  it("그림 설명", () => {
    const [six, register] = scenarios("ko");
    expect(describe(six.frames[3].state)).toBe(
      "main.exe asks for helper.exe; app: nothing, current: helper.bat",
    );
    expect(register.frames.map((f) => describe(f.state))).toEqual([
      "cmd excel; looks at folders; not recognized",
      "run excel; looks at register; no result yet",
      "run excel; looks at register; found in App Paths, opens",
      "start start excel; looks at folders, register; found in App Paths, opens",
    ]);
  });
});
