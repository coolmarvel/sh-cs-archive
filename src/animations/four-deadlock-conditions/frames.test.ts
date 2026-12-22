import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("four-deadlock-conditions frames", () => {
  it("turns on each condition one by one until all four hit deadlock", () => {
    const [all4] = scenarios("ko");
    expect(all4.frames).toHaveLength(5);
    expect(all4.frames[1].state.cond.mutex).toBe("active");
    expect(all4.frames[2].state.cond.hold).toBe("active");
    expect(all4.frames[3].state.cond.nopreempt).toBe("active");
    expect(all4.frames[4].state.cond).toEqual({
      mutex: "deadlock",
      hold: "deadlock",
      nopreempt: "deadlock",
      circular: "deadlock",
    });
  });

  it("marks hold-and-wait broken in coarse lock and mutual exclusion broken in CAS", () => {
    const [, coarse, cas] = scenarios("en");
    expect(coarse.frames.every((f) => f.state.cond.hold === "broken")).toBe(true);
    expect(cas.frames.every((f) => f.state.cond.mutex === "broken")).toBe(true);
  });
});
