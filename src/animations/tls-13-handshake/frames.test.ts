import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("tls-13-handshake frames", () => {
  it("builds two scenarios with 6 + 5 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(6);
    expect(ko[1].frames).toHaveLength(5);
    expect(describe(ko[0].frames[0].state)).toBe("rtt1:ch");
    expect(describe(ko[0].frames[4].state)).toBe("rtt1:req");
    expect(describe(ko[1].frames[1].state)).toBe("hrr:hrr");
  });
});
