import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("os-stub-resolver frames", () => {
  it("contrasts getent via nsswitch/hosts against dig straight to DNS", () => {
    const [diverge] = scenarios("ko");
    expect(diverge.frames.map((f) => (f.state.mode === "diverge" ? f.state.step : ""))).toEqual([
      "setup",
      "getent-nss",
      "getent-hit",
      "dig-dns",
      "dig-nx",
    ]);
  });

  it("covers ndots:1 for 0 dots, >=1 dots, and trailing-dot absolute names", () => {
    const [, ndots] = scenarios("ko");
    expect(ndots.frames.map((f) => (f.state.mode === "ndots" ? f.state.step : ""))).toEqual([
      "rules",
      "short",
      "dotted",
      "trailing-dot",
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
