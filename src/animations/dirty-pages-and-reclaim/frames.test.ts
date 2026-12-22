import { describe as suite, expect, it } from "vitest";
import { CLOCK_REFS, simulate } from "../opt-page-replacement/model";
import { scenarios } from "./frames";

suite("dirty-pages-and-reclaim frames", () => {
  it("matches Clock 1 writeback vs FIFO 2 writebacks on CLOCK_REFS", () => {
    const clk = simulate("clock", 3, CLOCK_REFS);
    const fifo = simulate("fifo", 3, CLOCK_REFS);
    expect(clk.writeBacks).toBe(1);
    expect(fifo.writeBacks).toBe(2);

    const [dirty] = scenarios("ko");
    expect(dirty.frames[3].state.writeBacks).toBe(clk.writeBacks);
  });

  it("drops free ratio from high to low (kswapd) to min (direct reclaim)", () => {
    const [, wm] = scenarios("en");
    expect(wm.frames[0].state.freeRatio).toBeGreaterThan(wm.frames[1].state.freeRatio);
    expect(wm.frames[1].state.freeRatio).toBeGreaterThan(wm.frames[2].state.freeRatio);
    expect(wm.frames[2].state.verdictTone).toBe("danger");
  });
});
