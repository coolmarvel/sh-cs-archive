import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-decline-and-release frames", () => {
  it("충돌 시나리오는 ACK, ARP Probe, 응답, DECLINE, 새 주소 순서를 밟는다", () => {
    const dec = scenarios("ko")[0];
    expect(dec.frames.length).toBe(5);
    expect(dec.frames[1].state.step).toBe("probe");
    expect(dec.frames[3].state.step).toBe("decline");
    expect(dec.frames[4].state.step).toBe("next-ip");
  });

  it("가짜 서버 시나리오는 비신뢰 포트 OFFER 차단과 신뢰 포트 통과를 보인다", () => {
    const rog = scenarios("ko")[1];
    expect(rog.frames.length).toBe(4);
    expect(rog.frames[2].state.step).toBe("s-drop");
    expect(rog.frames[3].state.step).toBe("s-safe");
    expect(describe(rog.frames[2].state)).toContain("snooping");
  });
});
