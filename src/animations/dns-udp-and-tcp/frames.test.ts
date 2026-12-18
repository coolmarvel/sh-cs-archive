import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dns-udp-and-tcp frames", () => {
  it("walks through 512B overflow, TC truncation, and TCP retry", () => {
    const [tcp] = scenarios("ko");
    expect(tcp.frames.map((f) => (f.state.mode === "tcp" ? f.state.step : ""))).toEqual([
      "udp-query",
      "overflow",
      "truncated",
      "tcp-retry",
      "tcp-full",
    ]);
  });

  it("walks through EDNS OPT 1232B negotiation fitting 840B in UDP", () => {
    const [, edns] = scenarios("ko");
    expect(edns.frames.map((f) => (f.state.mode === "edns" ? f.state.step : ""))).toEqual([
      "edns-query",
      "widen",
      "udp-fits",
      "no-cache-opt",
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
