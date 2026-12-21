import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("five-process-states frames", () => {
  it("builds two scenarios with 6 + 5 steps and never jumps Waiting -> Running", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(6);
    expect(ko[1].frames).toHaveLength(5);
    expect(describe(ko[0].frames[3].state)).toBe("lifecycle:waiting");
    expect(describe(ko[0].frames[4].state)).toBe("lifecycle:wake");
    expect(describe(ko[1].frames[1].state)).toBe("timeslice:preempt1");
  });
});
