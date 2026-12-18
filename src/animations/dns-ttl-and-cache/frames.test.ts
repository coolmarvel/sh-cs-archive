import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dns-ttl-and-cache frames", () => {
  it("counts down www TTL from 300 to 180, expires, and refreshes while NS stays cached", () => {
    const [ttl] = scenarios("ko");
    const ttls = ttl.frames.map((f) => (f.state.mode === "ttl" ? f.state.wwwTtl : -1));
    expect(ttls).toEqual([300, 180, 180, null, 300]);
    for (const f of ttl.frames) {
      if (f.state.mode === "ttl") {
        expect(f.state.nsTtl).toBeGreaterThan(172000);
      }
    }
  });

  it("shows stale cache split before both resolvers converge on the new IP", () => {
    const [, prop] = scenarios("ko");
    const split = prop.frames[2].state;
    const done = prop.frames[3].state;
    if (split.mode === "propagation" && done.mode === "propagation") {
      expect(split.resAIp).not.toBe(split.resBIp);
      expect(done.resAIp).toBe(done.authIp);
      expect(done.resBIp).toBe(done.authIp);
    }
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
