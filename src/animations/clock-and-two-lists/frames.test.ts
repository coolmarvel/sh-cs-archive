import { describe as suite, expect, it } from "vitest";
import { CLOCK_REFS, simulate } from "../opt-page-replacement/model";
import { scenarios } from "./frames";

suite("clock-and-two-lists frames", () => {
  it("matches exact clock 3-frame simulation totals (6 faults, 4 hits)", () => {
    const sim = simulate("clock", 3, CLOCK_REFS);
    const [clock] = scenarios("ko");
    expect(clock.frames).toHaveLength(5);
    const last = clock.frames[clock.frames.length - 1].state;
    expect(last.faults).toBe(sim.faults);
    expect(last.hits).toBe(sim.hits);
    expect(last.handIdx).toBe(sim.steps[sim.steps.length - 1].handAfter);
  });

  it("shows Linux Inactive -> Active promotion and scan eviction", () => {
    const [, lists] = scenarios("en");
    expect(lists.frames).toHaveLength(4);
    expect(lists.frames[1].state.activeList[1].label).toBe("P");
    expect(lists.frames[3].state.inactiveList[1].tone).toBe("danger");
  });
});
