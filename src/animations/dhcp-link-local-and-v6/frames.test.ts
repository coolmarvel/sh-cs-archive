import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-link-local-and-v6 frames", () => {
  it("링크 로컬 시나리오는 무응답, ARP Probe, 할당, 라우터 차단, 재탐색을 보인다", () => {
    const apipa = scenarios("ko")[0];
    expect(apipa.frames.length).toBe(5);
    expect(apipa.frames[1].state.step).toBe("probe");
    expect(apipa.frames[3].state.step).toBe("local-only");
    expect(apipa.frames[4].state.step).toBe("keep-asking");
  });

  it("DHCPv6 비교 시나리오는 멀티캐스트, 포트 546/547, SARR, SLAAC 를 다룬다", () => {
    const v6 = scenarios("ko")[1];
    expect(v6.frames.length).toBe(4);
    expect(v6.frames[1].state.step).toBe("v6-port");
    expect(v6.frames[3].state.step).toBe("v6-slaac");
    expect(describe(v6.frames[1].state)).toContain("546");
  });
});
