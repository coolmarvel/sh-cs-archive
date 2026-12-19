import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-dora frames", () => {
  it("keeps client IP at 0.0.0.0 until BOUND after ACK while pool moves free -> offered -> leased", () => {
    const [sc] = scenarios("ko");
    expect(sc.frames).toHaveLength(6);
    expect(sc.frames.slice(0, 5).every((f) => f.state.clientIp === "0.0.0.0")).toBe(true);
    expect(sc.frames[5].state.clientIp).toBe("192.0.2.100/24");
    expect(sc.frames[5].state.clientState).toBe("BOUND");
    expect(sc.frames.map((f) => f.state.poolState)).toEqual([
      "free",
      "free",
      "offered",
      "offered",
      "leased",
      "leased",
    ]);
  });

  it("provides both locales and describes every state", () => {
    for (const locale of ["ko", "en"] as const) {
      const list = scenarios(locale);
      expect(list).toHaveLength(1);
      for (const frame of list[0].frames) {
        expect(frame.caption.length).toBeGreaterThan(0);
        expect(describe(frame.state).length).toBeGreaterThan(0);
      }
    }
  });
});
