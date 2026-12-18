import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dns-negative-caching frames", () => {
  it("caches NXDOMAIN with min(3600, 900) = 900 and reduces TTL to 870 after 30s", () => {
    const [nx] = scenarios("ko");
    const cached = nx.frames[2].state;
    const hit = nx.frames[4].state;
    if (cached.mode === "nx" && hit.mode === "nx") {
      expect(cached.cachedTtl).toBe(900);
      expect(hit.elapsed).toBe(30);
      expect(hit.cachedTtl).toBe(870);
    }
  });

  it("distinguishes NXDOMAIN, NODATA, and referral empty-Answer cases", () => {
    const [, cmp] = scenarios("ko");
    expect(cmp.frames.map((f) => (f.state.mode === "compare" ? f.state.focus : ""))).toEqual([
      "all",
      "nxdomain",
      "nodata",
      "referral",
    ]);
  });

  it("provides both locales and describes every state", () => {
    for (const locale of ["ko", "en"] as const) {
      const list = scenarios(locale);
      expect(list).toHaveLength(2);
      for (const sc of list) {
        for (const frame of sc.frames) {
          expect(frame.caption.length).toBeGreaterThan(0);
          expect(describe(frame.state).length).toBeGreaterThan(0);
        }
      }
    }
  });
});
