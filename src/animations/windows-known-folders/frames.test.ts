import { describe as suite, expect, it } from "vitest";
import {
  FOLDERS,
  ITEMS,
  NEW_DESKTOP,
  OLD_DESKTOP,
  appears,
  follows,
  scenarios,
  target,
  type AskState,
  type PlaceState,
} from "./frames";

suite("윈도우의 알려진 폴더 (CASE-514)", () => {
  const [ask, place] = scenarios("ko");

  it("자리를 적어 둔 프로그램은 옮긴 뒤에 옛 자리로 가고, 묻는 프로그램은 새 자리로 간다", () => {
    expect(target("written", NEW_DESKTOP)).toBe(OLD_DESKTOP);
    expect(target("asking", NEW_DESKTOP)).toBe(NEW_DESKTOP);
    const rows = ask.frames.map((f) => f.state as AskState);
    expect(rows.map((s) => s.saving.map((p) => appears(p, s.desktop)))).toEqual([
      [],
      [true, true],
      [],
      [false],
      [true],
    ]);
    expect(rows.filter((s) => s.moved)).toHaveLength(1);
  });

  it("네 가지가 하나씩 제자리에 놓이고, 다른 컴퓨터로는 Roaming 만 따라간다", () => {
    const rows = place.frames.map((f) => f.state as PlaceState);
    expect(rows.map((s) => s.placed)).toEqual([0, 1, 2, 3, 4, 4]);
    expect(rows.map((s) => s.elsewhere)).toEqual([false, false, false, false, false, true]);
    expect(follows()).toEqual(["settings"]);
    expect(ITEMS.filter((i) => FOLDERS[i].everyone)).toEqual(["program", "shared"]);
  });
});
