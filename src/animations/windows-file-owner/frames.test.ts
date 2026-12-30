import { describe as group, expect, it } from "vitest";
import { CASES, decide, describe, doorsOf, scenarios } from "./frames";

const [own, take, doors] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const last = (s: (typeof own)[number]) => describe(s).split(" | ").at(-1);

group("파일의 주인과 소유권", () => {
  it("주인은 명단에 없어도 명단을 고치지만 읽지는 못한다", () => {
    expect(own.map(last)).toEqual([
      "kim",
      "read: no by list",
      "edit: no by list",
      "edit: yes by owner",
      "read: yes by list",
    ]);
  });

  it("관리자는 주인부터 된 다음 명단을 고친다", () => {
    expect(take.map(last)).toEqual([
      "kim (admin)",
      "read: no by list",
      "edit: no by list",
      "take: yes by privilege",
      "edit: yes by owner",
      "read: yes by list",
    ]);
    const base = { who: "kim", owner: "lee", list: [], ask: "take" } as const;
    expect(decide({ ...base, admin: false }).ok).toBe(false);
  });

  it("F 를 가진 사람은 주인이 아니어도 명단을 고친다", () => {
    const list = [{ who: "lee", what: "F" }];
    expect(decide({ who: "lee", owner: "kim", list, admin: false, ask: "edit" }).ok).toBe(true);
  });

  it("지우기는 두 곳 가운데 하나가 허락하면 된다", () => {
    expect(doors).toHaveLength(5);
    expect(CASES.map((c) => Object.values(doorsOf(c)).some(Boolean))).toEqual([
      true,
      false,
      true,
      false,
    ]);
  });
});
