import { describe as suite, expect, it } from "vitest";
import {
  ACCOUNTS,
  MINE,
  PLACES,
  SHARED,
  TARGETS,
  found,
  isTree,
  resolve,
  scenarios,
  type CallerState,
  type NamesState,
  type Root,
} from "./frames";

suite("레지스트리의 뿌리 키 (CASE-525)", () => {
  const [names, caller] = scenarios("ko");

  it("다섯 이름 가운데 나무는 둘이고, 나머지는 그 안의 자리를 가리킨다", () => {
    const last = names.frames.at(-1)!.state as NamesState;
    expect([...last.linked].sort()).toEqual((Object.keys(TARGETS) as Root[]).sort());
    expect(last.linked.filter(isTree)).toEqual(["HKLM", "HKU"]);
    const trees = (root: Root) =>
      TARGETS[root].map((t) => (t in PLACES ? PLACES[t as keyof typeof PLACES].tree : t));
    expect(trees("HKCU")).toEqual(["HKU"]);
    expect(trees("HKCC")).toEqual(["HKLM"]);
    expect(trees("HKCR")).toEqual(["HKLM", "HKU"]);
  });

  it("HKCU 는 부른 계정의 가지로 바뀌고, HKLM 은 누가 불러도 같다", () => {
    expect(resolve(MINE, "sh")).toBe("HKU\\S-1-5-21-...-1001\\Software\\App");
    expect(resolve("hkcu\\Software\\App", "system")).toBe("HKU\\S-1-5-18\\Software\\App");
    expect(new Set(ACCOUNTS.map((a) => resolve(MINE, a))).size).toBe(3);
    expect(new Set(ACCOUNTS.map((a) => resolve(SHARED, a))).size).toBe(1);
    const rows = caller.frames.map((f) => f.state as CallerState);
    expect(rows.map((s) => s.who.map((a) => found(s, a)))).toEqual([
      [true],
      [false],
      [false],
      [true, true, true],
    ]);
  });
});
