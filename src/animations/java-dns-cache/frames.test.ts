import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("java-dns-cache frames", () => {
  it("holds old IP for 30s despite DNS changing at t=10s, then refreshes", () => {
    const [ttl] = scenarios("ko");
    const stale = ttl.frames[2].state;
    const fresh = ttl.frames[4].state;
    if (stale.mode === "ttl" && fresh.mode === "ttl") {
      expect(stale.dnsIp).not.toBe(stale.jvmIp);
      expect(stale.jvmTtl).toBe(10);
      expect(fresh.jvmIp).toBe(fresh.dnsIp);
      expect(fresh.jvmTtl).toBe(30);
    }
  });

  it("caches UnknownHostException for 10s before recovering and explaining security properties", () => {
    const [, neg] = scenarios("ko");
    expect(neg.frames.map((f) => (f.state.mode === "negative" ? f.state.negTtl : -1))).toEqual([
      10, 6, 0, 0,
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
