import { describe as group, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

group("ss -ti 로 병목 찾기 (NET-014)", () => {
  const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));

  it("장면마다 용의자 셋 가운데 둘을 지우고 하나가 남는다", () => {
    expect(all.map((s) => s.at(-1)!.guilty)).toEqual(["reader", "road", "writer"]);
    for (const states of all) {
      const end = states.at(-1)!;
      expect(new Set([...end.cleared, end.guilty]).size).toBe(3);
      expect(states.slice(0, -1).every((s) => s.guilty === null)).toBe(true);
    }
  });

  it("줄을 위에서 아래로 하나씩 모두 읽는다", () => {
    for (const states of all)
      expect(states.map((s) => s.row)).toEqual([null, ...states[0].rows.map((_, i) => i)]);
    expect(describe(all[0][2])).toContain("reading rwnd_limited | cleared writer, road");
  });
});
