import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("mtu-and-tunnels 프레임", () => {
  it("터널 오버헤드 시나리오는 1500 -> 1492 -> 1476 -> 1450 으로 줄어든다", () => {
    const [s0] = scenarios("ko");
    expect(s0.frames.map((f) => f.state.mtu)).toEqual([1500, 1492, 1476, 1450]);
  });

  it("두 시나리오 모든 단계 설명이 서로 다르다", () => {
    const all = scenarios("ko").flatMap((s) => s.frames.map((f) => describe(f.state)));
    expect(new Set(all).size).toBe(all.length);
  });
});
