import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("ip-fragmentation-fields 프레임", () => {
  it("두 시나리오가 각각 5, 4 프레임을 가진다", () => {
    const [s0, s1] = scenarios("ko");
    expect(s0.frames.length).toBe(5);
    expect(s1.frames.length).toBe(4);
  });

  it("모든 단계의 설명이 서로 다르다", () => {
    const all = scenarios("ko").flatMap((s) => s.frames.map((f) => describe(f.state)));
    expect(new Set(all).size).toBe(all.length);
  });
});
