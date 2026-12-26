import { describe as suite, expect, it } from "vitest";
import {
  ASK,
  PATH,
  keyNameAllowed,
  open,
  query,
  scenarios,
  type Key,
  type UnlikeState,
  type WalkState,
} from "./frames";

suite("레지스트리의 키와 값 (CASE-523)", () => {
  const [walk, unlike] = scenarios("ko");

  it("키를 셋 따라 내려가 값 하나를 읽고, 대소문자는 가리지 않는다", () => {
    expect(walk.frames.map((f) => (f.state as WalkState).opened)).toEqual([1, 2, 3, 3, 3]);
    expect(query(PATH.join("\\"), ASK)).toEqual({ name: ASK, type: "REG_SZ", data: "500" });
    expect(query("hkey_current_user\\control panel\\MOUSE", "doubleclickspeed")?.data).toBe("500");
    expect(open("HKEY_CURRENT_USER\\Control Panel\\Mice")).toBeNull();
    // 값의 이름을 경로에 이어 붙이면 그런 키는 없다
    expect(open(`${PATH.join("\\")}\\${ASK}`)).toBeNull();
  });

  it("이름이 같은 하위 키와 값, 이름 없는 값, 역슬래시가 든 값 이름이 함께 있을 수 있다", () => {
    const last = unlike.frames.at(-1)!.state as UnlikeState;
    const app: Key = {
      keys: { Window: { keys: {}, values: [] } },
      values: last.values,
    };
    const root: Key = { keys: { App: app }, values: [] };
    expect(open("App\\Window", root)).not.toBeNull();
    expect(query("App", "Window", root)?.data).toBe("open");
    expect(query("App", "", root)?.data).toBe("hello");
    expect(query("App", "C:\\a.exe", root)?.data).toBe("1");
    expect(keyNameAllowed("Window")).toBe(true);
    expect(keyNameAllowed("C:\\a.exe")).toBe(false);
  });
});
