import { describe as suite, expect, it } from "vitest";
import { BELADY_REFS, simulate } from "./model";
import { scenarios } from "./frames";

suite("opt-page-replacement frames", () => {
  it("matches exact OPT 3-frame simulation totals (7 faults, 5 hits)", () => {
    const sim = simulate("opt", 3, BELADY_REFS);
    const [opt3] = scenarios("ko");
    expect(opt3.frames).toHaveLength(5);
    const last = opt3.frames[opt3.frames.length - 1].state;
    expect(last.faults).toBe(sim.faults);
    expect(last.hits).toBe(sim.hits);
  });

  it("shows yardstick comparison across 3 and 4 frames", () => {
    const [, yard] = scenarios("en");
    expect(yard.frames).toHaveLength(4);
    expect(yard.frames[1].state.faults).toBe(7);
    expect(yard.frames[2].state.faults).toBe(6);
    expect(yard.frames[3].state.verdictTone).toBe("done");
  });
});
