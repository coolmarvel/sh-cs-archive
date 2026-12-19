import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("http-caching-etag frames", () => {
  it("builds two scenarios with 5 + 4 steps", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(en).toHaveLength(2);
    expect(ko[0].frames).toHaveLength(5);
    expect(ko[1].frames).toHaveLength(4);
    expect(describe(ko[0].frames[3].state)).toBe("revalidate:reply-304");
    expect(describe(ko[1].frames[3].state)).toBe("directives:no-store");
  });
});
