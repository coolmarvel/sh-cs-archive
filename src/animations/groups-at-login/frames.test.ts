import { describe as group, expect, it } from "vitest";
import { LEE, login, remove, scenarios, usermod, type Group } from "./frames";

const FILE: Group[] = [
  { gid: 27, name: "sudo", members: ["kim", "lee"] },
  { gid: 1002, name: "dev", members: ["kim"] },
];

group("groups-at-login", () => {
  it("로그인은 그때의 파일에서 번호를 받는다", () => {
    expect(login(FILE)).toEqual([LEE, 27]);
    expect(login(usermod(FILE, "dev", true))).toEqual([LEE, 27, 1002]);
  });
  it("-a 가 없으면 적지 않은 그룹에서 빠진다", () => {
    expect(login(usermod(FILE, "dev", false))).toEqual([LEE, 1002]);
    expect(login(remove(FILE, "sudo"))).toEqual([LEE]);
  });
  it("떠 있던 셸의 번호는 끝까지 그대로다", () => {
    for (const { frames } of scenarios("ko")) {
      const held = frames.map(({ state }) =>
        state.shells.find(({ id }) => id === "old")?.gids.join(),
      );
      expect(new Set(held.filter(Boolean)).size).toBeLessThanOrEqual(1);
    }
  });
  it("첫 장면은 거절, 거절, 거절, 들어감이고 셋째 장면은 빼고도 들어간다", () => {
    const [first, , third] = scenarios("ko");
    expect(first.frames.map(({ state }) => state.ok)).toEqual([
      null,
      false,
      null,
      false,
      false,
      null,
      true,
    ]);
    expect(third.frames.map(({ state }) => state.ok)).toEqual([true, null, true, false, false]);
  });
});
