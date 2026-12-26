import { describe, expect, it } from "vitest";
import { at } from "../crontab-five-fields/model";
import { stamp } from "../systemd-calendar-events/model";
import { GAP, history, isOff, scenarios, simulate, type Kind, type Story } from "./frames";

const FRIDAY = at(2026, 12, 25, 3);
const runs = (kind: Kind, story: Story = "power") =>
  simulate(kind, story, FRIDAY).runs.map((r) => `${stamp(r.at)}${r.late ? " late" : ""}`);

describe("놓친 실행 (OS-012, CASE-113)", () => {
  it("cron 과 보통 timer 는 놓친 때를 돌리지 않는다", () => {
    for (const kind of ["cron", "timer"] as const) {
      expect(runs(kind)).toEqual(["Tue 2026-12-22 03:00:00", "Fri 2026-12-25 03:00:00"]);
      expect(simulate(kind, "power", FRIDAY).missed).toHaveLength(2);
    }
  });

  it("Persistent=true 는 여러 번 놓쳤어도 켜진 직후 한 번만 돌린다", () => {
    expect(runs("persistent")).toEqual([
      "Tue 2026-12-22 03:00:00",
      "Thu 2026-12-24 08:20:00 late",
      "Fri 2026-12-25 03:00:00",
    ]);
    expect(stamp(simulate("persistent", "power", GAP.on).stamp)).toBe("Thu 2026-12-24 08:20:00");
  });

  it("잠들었다 깨면 둘 다 한 번 따라잡는다", () => {
    for (const kind of ["timer", "persistent"] as const) {
      expect(runs(kind, "sleep")).toEqual(runs("persistent"));
    }
  });

  it("켜진 순간을 두 단계로 나눈다: 읽고, 돌린다", () => {
    const frames = scenarios("ko")[0].frames.map((f) => f.state);
    expect(frames.map(isOff)).toEqual([false, true, true, false, false, false]);
    expect(history(frames[3], "persistent").runs).toHaveLength(1);
    expect(history(frames[4], "persistent").runs).toHaveLength(2);
  });
});
