import { describe as suite, expect, it } from "vitest";
import { makeLoopRefs, simulate } from "../opt-page-replacement/model";
import { scenarios } from "./frames";

suite("thrashing-and-oom frames", () => {
  it("shows 0% hit rate for 4-page loop in 3 frames (matches model)", () => {
    const sim = simulate("lru", 3, makeLoopRefs(4, 2));
    expect(sim.faults).toBe(8);
    expect(sim.hits).toBe(0);

    const [thrash] = scenarios("ko");
    expect(thrash.frames[3].state.faults).toBe(8);
    expect(thrash.frames[3].state.hits).toBe(0);
  });

  it("distinguishes memory.high throttling (oomKills 0) from memory.max OOM kill (1)", () => {
    const [, oom] = scenarios("en");
    expect(oom.frames[1].state.oomKills).toBe(0);
    expect(oom.frames[1].state.verdictTone).toBe("focus");
    expect(oom.frames[2].state.oomKills).toBe(1);
    expect(oom.frames[3].state.verdictTone).toBe("danger");
  });
});
