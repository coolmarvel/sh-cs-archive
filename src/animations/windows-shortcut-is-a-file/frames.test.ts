import { describe as group, expect, it } from "vitest";
import {
  RENAMED,
  TARGET,
  describe,
  openByExplorer,
  openByProgram,
  scenarios,
  type Disk,
} from "./frames";

const [open, carry, move] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => describe(state)),
);
const disk: Disk = {
  "note.lnk": { kind: "lnk", to: TARGET },
  [TARGET]: { kind: "text", text: "hello" },
};

group("바로 가기는 파일", () => {
  it("탐색기는 대상을, 프로그램은 바로 가기 자신을 연다", () => {
    expect(openByExplorer(disk, "note.lnk")).toEqual({ path: TARGET, text: "hello" });
    expect(openByProgram(disk, "note.lnk").path).toBe("note.lnk");
    expect(openByProgram(disk, "note.lnk").text).not.toContain("hello");
    expect(open.at(2)).toContain("hello");
    expect(open.at(-1)).toContain("note.lnk: 4C");
  });

  it("대상이 아닌 보통 파일은 두 길이 같다", () => {
    expect(openByExplorer(disk, TARGET)).toEqual(openByProgram(disk, TARGET));
    expect(openByExplorer(disk, "none.txt").text).toBeNull();
  });

  it("바로 가기만 담아 가면 다른 컴퓨터에서 열리지 않는다", () => {
    expect(carry).toEqual([
      "home | usb empty",
      "home | usb lnk",
      "away | usb lnk | lnk missing",
      "away | usb lnk txt | txt opens",
    ]);
  });

  it("이름을 바꾸면 심볼릭 링크만 끊기고, 지우면 둘 다 끊긴다", () => {
    // 셸이 대상을 찾아낸 다음에는 바로 가기에 적힌 경로도 새 이름이다
    expect(move.map((s) => s.split(" | ").slice(1).join(" "))).toEqual([
      `symlink opens shortcut opens (${TARGET})`,
      `symlink - shortcut - (${TARGET})`,
      `symlink broken shortcut - (${TARGET})`,
      `symlink broken shortcut opens (${RENAMED})`,
      `symlink broken shortcut broken (${RENAMED})`,
    ]);
  });
});
