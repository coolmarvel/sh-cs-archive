import { describe as group, expect, it } from "vitest";
import { BUNDLE, answer, nameOf, scenarios, type Line, type Visitor } from "./frames";

const lines: readonly Line[] = [
  { who: "Guests", deny: true, what: "F" },
  { who: "kim", what: "F" },
  { who: "Users", what: "RX" },
];
const lee: Visitor = { name: "lee", groups: ["Users"], wants: "read" };

group("windows-acl", () => {
  it("그룹의 줄로 허락되고, 허락하는 줄이 없으면 거절이다", () => {
    expect(answer(lines, lee)).toBe(true);
    expect(answer(lines, { ...lee, wants: "write" })).toBe(false);
    expect(answer(lines, { name: "park", groups: [], wants: "read" })).toBe(false);
    expect(answer(lines, { name: "guest", groups: ["Guests"], wants: "read" })).toBe(false);
  });
  it("W 에는 읽기가 없고 M 에는 명단 고치기가 없다", () => {
    expect(BUNDLE.W).not.toContain("read");
    expect(BUNDLE.M).not.toContain("own");
    expect(BUNDLE.F).toContain("own");
  });
  it("없는 번호에는 이름이 없고, 다시 만든 계정은 번호가 다르다", () => {
    expect(nameOf([{ rid: 1001, name: "kim" }], 1002)).toBeNull();
    const last = scenarios("ko")[1].frames.at(-1)!.state;
    expect(last.view === "number" && last.opener !== last.written).toBe(true);
  });
});
