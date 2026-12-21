import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("http-host-header frames", () => {
  it("builds two scenarios with 4 + 4 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(4);
    expect(ko[1].frames).toHaveLength(4);
    expect(describe(ko[0].frames[1].state)).toBe("vhost:route-shop");
    expect(describe(ko[1].frames[2].state)).toBe("strict:uri-to-host");
    expect(describe(ko[1].frames[3].state)).toBe("strict:absolute-form");
  });
});
