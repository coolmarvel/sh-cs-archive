import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("lock-ordering frames", () => {
  it("keeps single-direction wait and finishes both transfers in id-order scenario", () => {
    const [idOrder] = scenarios("ko");
    expect(idOrder.frames).toHaveLength(5);
    expect(idOrder.frames.every((f) => f.state.verdictTone !== "danger")).toBe(true);
    expect(idOrder.frames[1].state.edges).toHaveLength(1);
    expect(idOrder.frames[4].state.t1Tone).toBe("done");
    expect(idOrder.frames[4].state.t2Tone).toBe("done");
  });

  it("shows a reverse edge causing deadlock in partial-break scenario", () => {
    const [, brk] = scenarios("en");
    expect(brk.frames).toHaveLength(4);
    expect(brk.frames[0].state.verdictTone).toBe("done");
    expect(brk.frames[3].state.verdictTone).toBe("danger");
  });
});
