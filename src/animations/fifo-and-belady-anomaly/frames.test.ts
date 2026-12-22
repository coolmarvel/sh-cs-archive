import { describe as suite, expect, it } from "vitest";
import { BELADY_REFS, simulate } from "../opt-page-replacement/model";
import { scenarios } from "./frames";

suite("fifo-and-belady-anomaly frames", () => {
  it("matches exact FIFO 3-frame (9 faults) and 4-frame (10 faults) totals", () => {
    const sim3 = simulate("fifo", 3, BELADY_REFS);
    const sim4 = simulate("fifo", 4, BELADY_REFS);
    const [f3, f4] = scenarios("ko");

    expect(f3.frames[f3.frames.length - 1].state.faults).toBe(sim3.faults);
    expect(f4.frames[f4.frames.length - 1].state.faults).toBe(sim4.faults);
    expect(sim4.faults).toBeGreaterThan(sim3.faults);
  });
});
