import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-two-servers-and-nak frames", () => {
  it("두 서버 시나리오는 옵션 54 브로드캐스트 뒤 서버 B 제안 해제를 보인다", () => {
    const two = scenarios("ko")[0];
    expect(two.frames.length).toBe(5);
    expect(two.frames[2].state.step).toBe("request");
    expect(two.frames[3].state.step).toBe("clear-b");
    expect(two.frames[4].state.step).toBe("ack-a");
  });

  it("NAK 시나리오는 INIT-REBOOT, 브로드캐스트 NAK, DISCOVER 재시작을 거친다", () => {
    const nak = scenarios("ko")[1];
    expect(nak.frames.length).toBe(5);
    expect(nak.frames[1].state.step).toBe("init-req");
    expect(nak.frames[2].state.step).toBe("nak");
    expect(nak.frames[3].state.step).toBe("restart");
    expect(describe(nak.frames[2].state)).toContain("NAK");
  });
});
