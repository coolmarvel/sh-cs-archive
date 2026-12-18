import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dns-records-and-message frames", () => {
  it("covers query, referral, answer, cname, and nxdomain message layouts", () => {
    const [msg] = scenarios("ko");
    expect(msg.frames.map((f) => (f.state.mode === "message" ? f.state.kind : ""))).toEqual([
      "query",
      "referral",
      "answer",
      "cname",
      "nxdomain",
    ]);
  });

  it("walks through CNAME alias resolution and packs both records", () => {
    const [, cname] = scenarios("ko");
    expect(cname.frames.map((f) => (f.state.mode === "cname" ? f.state.step : ""))).toEqual([
      "ask",
      "hit-cname",
      "follow-a",
      "return-both",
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
