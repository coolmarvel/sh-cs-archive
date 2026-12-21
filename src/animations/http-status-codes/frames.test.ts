import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("http-status-codes frames", () => {
  it("builds two scenarios with 4 + 4 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(4);
    expect(ko[1].frames).toHaveLength(4);
    expect(describe(ko[0].frames[2].state)).toBe("codes:unknown-471");
    expect(describe(ko[1].frames[1].state)).toBe("clients:curl-default");
    expect(describe(ko[1].frames[2].state)).toBe("clients:curl-fail");
  });
});
