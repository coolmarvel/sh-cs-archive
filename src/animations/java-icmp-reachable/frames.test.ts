import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("java-icmp-reachable frames", () => {
  it("권한별 시나리오는 root 의 Echo false 와 uid 1000 의 포트 7 RST true 를 보인다", () => {
    const p = scenarios("ko")[0];
    expect(p.frames.length).toBe(5);
    expect(p.frames[2].state.step).toBe("root-false");
    expect(p.frames[4].state.step).toBe("user-true");
    expect(describe(p.frames[4].state)).toContain("ECONNREFUSED");
  });

  it("서비스 확인 시나리오는 isReachable 한계와 Socket.connect 직접 연결을 견준다", () => {
    const s = scenarios("ko")[1];
    expect(s.frames.length).toBe(4);
    expect(s.frames[2].state.step).toBe("svc-sock");
  });
});
