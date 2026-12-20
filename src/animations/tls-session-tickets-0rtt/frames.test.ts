import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("tls-session-tickets-0rtt frames", () => {
  it("builds two scenarios with 5 + 5 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(5);
    expect(ko[1].frames).toHaveLength(5);
    expect(describe(ko[0].frames[2].state)).toBe("resume:skip-cert");
    expect(describe(ko[1].frames[4].state)).toBe("early-pqc:pqc-size");
  });
});
