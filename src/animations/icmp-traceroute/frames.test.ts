import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-traceroute frames", () => {
  it("단일 시나리오 6프레임으로 TTL 1, 2 의 Time Exceeded 와 TTL 3 의 Port Unreachable 을 보인다", () => {
    const list = scenarios("ko");
    expect(list.length).toBe(1);
    expect(list[0].frames.length).toBe(6);
    expect(list[0].frames[1].state.step).toBe("t1-r1");
    expect(list[0].frames[3].state.step).toBe("t2-r2");
    expect(list[0].frames[5].state.step).toBe("t3-b");
    expect(describe(list[0].frames[5].state)).toContain("Port Unreachable");
  });
});
