import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-message-and-options frames", () => {
  it("walks through message structure across DISCOVER, OFFER, ACK, and RENEW", () => {
    const [fmt] = scenarios("ko");
    expect(fmt.frames.map((f) => (f.state.mode === "format" ? f.state.step : ""))).toEqual([
      "layout",
      "discover",
      "offer",
      "ack",
      "renew",
    ]);
  });

  it("compares unicast (0x0000), broadcast (0x8000), and giaddr/ciaddr exceptions", () => {
    const [, flag] = scenarios("ko");
    expect(flag.frames.map((f) => (f.state.mode === "flag" ? f.state.step : ""))).toEqual([
      "compare",
      "unicast",
      "broadcast",
      "exception",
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
