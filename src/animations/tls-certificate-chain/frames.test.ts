import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("tls-certificate-chain frames", () => {
  it("builds two scenarios with 5 + 5 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(5);
    expect(ko[1].frames).toHaveLength(5);
    expect(describe(ko[0].frames[4].state)).toBe("valid:ok");
    expect(describe(ko[1].frames[4].state)).toBe("untrusted:alert");
  });
});
