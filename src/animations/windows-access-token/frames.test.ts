import { describe as group, expect, it } from "vitest";
import { judge, matches, outcome, scenarios, sign, type DeskState } from "./frames";

const desks = (i: number) => scenarios("ko")[i].frames.map(({ state }) => state as DeskState);

group("windows-access-token", () => {
  it("관리자는 표를 둘 받고, 보통 표의 관리자 그룹은 거부에만 맞는다", () => {
    expect(sign(["Users"])).toHaveLength(1);
    const [standard, admin] = sign(["Users", "Administrators"]);
    const allow = { who: "Administrators", what: "F" };
    expect(matches(allow, standard.groups)).toBe(false);
    expect(matches({ ...allow, deny: true }, standard.groups)).toBe(true);
    expect(matches(allow, admin.groups)).toBe(true);
  });
  it("그룹에 넣은 것은 다시 로그인한 뒤에야 듣는다", () => {
    expect(desks(0).map(outcome)).toEqual([null, null, false, null, false, null, true]);
  });
  it("관리자 창만 열고, 먼저 뜬 편집기는 그대로 거절된다", () => {
    expect(desks(1).map(outcome)).toEqual([null, null, false, null, true, false]);
  });
  it("맞는 줄이 없으면 거절이다", () => {
    expect(judge([{ who: "Team", what: "M" }], [{ name: "kim" }])).toEqual({
      hit: null,
      ok: false,
    });
  });
});
