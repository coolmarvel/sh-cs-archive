import { describe as group, expect, it } from "vitest";
import { TOOLS, describe, reached, scenarios, upgrades } from "./frames";

group("세 가지 upgrade", () => {
  it("필요한 일이 모두 허락된 명령만 올린다", () => {
    expect(TOOLS.map((tool) => upgrades(tool, ["up"]))).toEqual([true, true, true]);
    expect(TOOLS.map((tool) => upgrades(tool, ["up", "add"]))).toEqual([false, true, true]);
    expect(TOOLS.map((tool) => upgrades(tool, ["up", "remove"]))).toEqual([false, false, true]);
  });

  it("풀린 비율 안에 들어야 받는다. 보안 판은 늘 받는다", () => {
    expect([reached(42, 10, false), reached(42, 60, false)]).toEqual([false, true]);
    expect(reached(99, 0, true)).toBe(true);
  });

  it("장면의 말과 결과가 어긋나지 않는다", () => {
    for (const { frames } of scenarios("en"))
      for (const { state } of frames) {
        const last = describe(state);
        if (!state.said) continue;
        const kept = state.said.text.includes("kept back");
        expect(state.said.ok).toBe(!kept);
        const now = last.split(" | ").at(-2)!;
        expect(now.includes("kept back")).toBe(kept);
      }
  });
});
