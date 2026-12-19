import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-blackhole-and-v6 frames", () => {
  it("블랙홀 시나리오는 작은 헤더 통과, 1500B 드롭, Frag Needed 차단, 시간 초과, 해결을 보인다", () => {
    const bh = scenarios("ko")[0];
    expect(bh.frames.length).toBe(5);
    expect(bh.frames[2].state.step).toBe("icmp-drop");
    expect(bh.frames[3].state.step).toBe("stall");
    expect(describe(bh.frames[3].state)).toContain("curl 28");
  });

  it("ICMPv6 시나리오는 Next Header 58, Packet Too Big, 이웃 찾기 133~137 을 다룬다", () => {
    const v6 = scenarios("ko")[1];
    expect(v6.frames.length).toBe(4);
    expect(v6.frames[2].state.step).toBe("v6-ptb");
    expect(v6.frames[3].state.step).toBe("v6-ndp");
  });
});
