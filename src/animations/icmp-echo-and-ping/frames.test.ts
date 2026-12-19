import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-echo-and-ping frames", () => {
  it("ping 왕복 시나리오는 TTL 64->62 와 체크섬 +0x0800 Echo Reply 를 보인다", () => {
    const rtt = scenarios("ko")[0];
    expect(rtt.frames.length).toBe(5);
    expect(rtt.frames[2].state.step).toBe("reply");
    expect(describe(rtt.frames[2].state)).toContain("0x68e5");
  });

  it("핑 소켓 시나리오는 커널의 식별자 배정과 응답 분리를 보인다", () => {
    const sock = scenarios("ko")[1];
    expect(sock.frames.length).toBe(4);
    expect(sock.frames[1].state.step).toBe("p-alloc");
    expect(sock.frames[3].state.step).toBe("p-demux");
  });
});
