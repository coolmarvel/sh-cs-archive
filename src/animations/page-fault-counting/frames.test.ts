import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("page-fault-counting frames", () => {
  it("shows clean drop, dirty file flush, and anonymous swap reclaim paths", () => {
    const [reclaim] = scenarios("ko");
    expect(reclaim.frames).toHaveLength(4);
    expect(reclaim.frames[1].state.verdictTone).toBe("done");
    expect(reclaim.frames[2].state.verdictTone).toBe("focus");
    expect(reclaim.frames[3].state.verdictTone).toBe("violet");
  });

  it("reaches 5 unavoidable compulsory misses for 5 distinct pages", () => {
    const [, comp] = scenarios("en");
    expect(comp.frames).toHaveLength(4);
    expect(comp.frames[0].state.faults).toBe(0);
    expect(comp.frames[3].state.faults).toBe(5);
    expect(comp.frames[3].state.distinct).toBe(5);
  });
});
