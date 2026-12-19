import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("dhcp-relay-agent frames", () => {
  it("단일 시나리오 5프레임으로 릴레이의 giaddr 기록과 서버 선택을 보인다", () => {
    const list = scenarios("ko");
    expect(list.length).toBe(1);
    expect(list[0].frames.length).toBe(5);
    expect(list[0].frames[1].state.step).toBe("relay-req");
    expect(list[0].frames[2].state.step).toBe("pick");
    expect(describe(list[0].frames[1].state)).toContain("giaddr");
  });
});
