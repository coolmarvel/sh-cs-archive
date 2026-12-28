import { describe as suite, expect, it } from "vitest";
import type { Scenario } from "@/components/stage/scenario";
import {
  NEEDS,
  all,
  dependents,
  refusal,
  scenarios,
  startOrder,
  type DependState,
  type Name,
} from "./frames";

suite("서비스의 의존 관계 (CASE-534)", () => {
  const [start, stop, off] = scenarios("ko");
  const states = (s: Scenario<DependState>) => s.frames.map((f) => f.state);

  it("시작은 먼저 떠야 하는 것부터, 멈춤은 그 거꾸로다", () => {
    expect(startOrder("Report")).toEqual(["DB", "Web", "Report"]);
    expect(dependents("DB")).toEqual(["Report", "Web"]);
    expect(dependents("Report")).toEqual([]);
    expect(states(start)[4].order).toEqual(["DB", "Web", "Report"]);
    expect(states(stop).at(-1)!.order).toEqual(["Report", "Web", "DB"]);
  });

  it("어느 단계에서도 있어야 하는 것 없이 도는 서비스가 없다", () => {
    for (const s of [...states(start), ...states(stop)])
      for (const [name, before] of Object.entries(NEEDS) as [Name, Name | null][])
        if (before && s.cells[name] === "RUNNING") expect(s.cells[before]).toBe("RUNNING");
  });

  it("기대는 것이 돌고 있으면 1051, 먼저 떠야 하는 것이 실패하면 1068", () => {
    expect(refusal("DB", all("RUNNING"))).toBe(1051);
    expect(refusal("DB", { ...all("RUNNING"), Report: "STOPPED" })).toBe(1051);
    expect(refusal("DB", { Report: "STOPPED", Web: "STOPPED", DB: "RUNNING" })).toBeNull();
    expect(states(stop)[1]).toMatchObject({ code: 1051, cells: all("RUNNING") });
    expect(states(start).at(-1)).toMatchObject({
      code: 1068,
      cells: { DB: "failed", Web: "STOPPED", Report: "STOPPED" },
    });
  });

  it("컴퓨터를 끌 때는 차례가 없어 DB 가 먼저 끝날 수 있다", () => {
    expect(states(off).every((s) => s.order.length === 0)).toBe(true);
    expect(states(off)[2].cells).toEqual({ Report: "closing", Web: "closing", DB: "STOPPED" });
  });
});
