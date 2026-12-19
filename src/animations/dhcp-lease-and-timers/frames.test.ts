import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-lease-and-timers frames", () => {
  it("T1 시나리오는 50% 시점에 유니캐스트 갱신 후 타이머를 되돌린다", () => {
    const t1 = scenarios("ko")[0];
    expect(t1.frames.length).toBe(4);
    expect(t1.frames[1].state.step).toBe("t1-req");
    expect(t1.frames[1].state.gauge).toBe(0.5);
    expect(t1.frames[3].state.gauge).toBeLessThan(0.2);
  });

  it("T2 시나리오는 87.5% 에서 브로드캐스트 재바인딩과 만료를 모두 다룬다", () => {
    const t2 = scenarios("ko")[1];
    expect(t2.frames.length).toBe(5);
    expect(t2.frames[2].state.step).toBe("t2-bcast");
    expect(t2.frames[2].state.gauge).toBe(0.875);
    expect(t2.frames[4].state.step).toBe("expire");
    expect(t2.frames[4].state.gauge).toBe(1);
    expect(describe(t2.frames[2].state)).toContain("T2");
  });
});
