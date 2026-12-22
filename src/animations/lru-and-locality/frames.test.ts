import { describe as suite, expect, it } from "vitest";
import { BELADY_REFS, simulate } from "../opt-page-replacement/model";
import { scenarios } from "./frames";

suite("lru-and-locality frames", () => {
  it("matches exact LRU 3-frame simulation totals and shows ref 7 stack inclusion", () => {
    const lru3 = simulate("lru", 3, BELADY_REFS);
    const lru4 = simulate("lru", 4, BELADY_REFS);
    const fifo3 = simulate("fifo", 3, BELADY_REFS);
    const fifo4 = simulate("fifo", 4, BELADY_REFS);

    const [trace] = scenarios("ko");
    expect(trace.frames[3].state.faults).toBe(lru3.faults);
    expect(trace.frames[3].state.hits).toBe(lru3.hits);

    // Verify ref 7 (index 6) exact sets depicted in Scenario 1
    expect(new Set(lru3.steps[6].pagesAfter)).toEqual(new Set([5, 1, 2]));
    expect(new Set(lru4.steps[6].pagesAfter)).toEqual(new Set([5, 1, 2, 4]));
    expect(new Set(fifo3.steps[6].pagesAfter)).toEqual(new Set([5, 1, 2]));
    expect(new Set(fifo4.steps[6].pagesAfter)).toEqual(new Set([5, 2, 3, 4]));
  });
});
