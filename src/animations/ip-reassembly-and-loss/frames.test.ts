import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("ip-reassembly-and-loss 프레임", () => {
  it("구멍 채우기 시나리오는 0 -> 552 -> 928 -> 1480 -> 1480 바이트로 찬다", () => {
    const [s0] = scenarios("ko");
    expect(s0.frames.map((f) => f.state.filled)).toEqual([0, 552, 928, 1480, 1480]);
  });

  it("두 시나리오의 모든 단계 설명이 서로 다르다", () => {
    const all = scenarios("ko").flatMap((s) => s.frames.map((f) => describe(f.state)));
    expect(new Set(all).size).toBe(all.length);
  });
});
