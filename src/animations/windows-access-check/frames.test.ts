import { describe as group, expect, it } from "vitest";
import { scenarios, walk, walked, type Line, type Visitor } from "./frames";

const me: Visitor = { name: "kim", groups: ["Users", "Team"] };
const no = (who: string, inherited = false): Line => ({
  who,
  deny: true,
  what: "write",
  inherited,
});
const ok = (lines: readonly Line[], ...wants: ("read" | "write")[]) => walk(lines, me, wants).ok;

group("windows-access-check", () => {
  it("재어 본 명단 일곱의 결과와 같다", () => {
    // 나에게 쓰기 거부, 그룹에 수정, 다른 그룹에 읽기와 실행
    const first: readonly Line[] = [
      no("kim"),
      { who: "Team", what: "modify" },
      { who: "Users", what: "run" },
    ];
    expect([ok(first, "read"), ok(first, "write"), ok(first, "read", "write")]).toEqual([
      true,
      false,
      false,
    ]);
    // 두 줄에서 모음, 그룹의 줄을 뺀 것
    const parts: readonly Line[] = [
      { who: "kim", what: "read" },
      { who: "Team", what: "write" },
    ];
    expect(ok(parts, "read", "write")).toBe(true);
    expect(ok(parts.slice(0, 1), "read", "write")).toBe(false);
    // 물려받은 거부, 직접 준 허락, 직접 준 거부
    const down: readonly Line[] = [
      no("Users", true),
      { who: "kim", what: "full", inherited: true },
    ];
    const allowed: readonly Line[] = [{ who: "kim", what: "modify" }, ...down];
    expect(ok(down, "write")).toBe(false);
    expect(ok(down, "read")).toBe(true);
    expect(ok(allowed, "write")).toBe(true);
    expect(ok([no("Users"), ...allowed], "write")).toBe(false);
  });
  it("차례가 뒤집힌 명단에서는 뒤의 거부가 듣지 않는다", () => {
    expect(ok([{ who: "kim", what: "full" }, no("Users")], "read", "write")).toBe(true);
  });
  it("빈 명단은 거절이고, 덜 읽었으면 아직 답이 없다", () => {
    expect(ok([], "read")).toBe(false);
    expect(walk([{ who: "lee", what: "full" }, no("kim")], me, ["read"], 1).ok).toBeNull();
  });
  it("장면마다의 답", () => {
    const answers = scenarios("ko").map(({ frames }) =>
      frames.map(({ state }) => walked(state).ok),
    );
    expect(answers).toEqual([
      [null, null, true, null, false],
      [null, null, null, true, false],
      [null, false, null, true, false, null],
    ]);
  });
});
