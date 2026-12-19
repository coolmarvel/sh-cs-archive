import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-rate-limit frames", () => {
  it("토큰 버킷 시나리오는 6개 시작, 0 소진, 14 억제, 재충전, 제한 끄기를 보인다", () => {
    const b = scenarios("ko")[0];
    expect(b.frames.length).toBe(5);
    expect(b.frames[0].state.tokens).toBe(6);
    expect(b.frames[2].state.tokens).toBe(0);
    expect(describe(b.frames[2].state)).toContain("14");
  });

  it("마스크와 예외 시나리오는 6168 비트마스크와 Echo Reply, Frag Needed 예외를 보인다", () => {
    const m = scenarios("ko")[1];
    expect(m.frames.length).toBe(4);
    expect(m.frames[2].state.step).toBe("m-echo");
    expect(m.frames[3].state.step).toBe("m-frag");
  });
});
