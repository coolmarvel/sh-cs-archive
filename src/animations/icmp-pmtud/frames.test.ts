import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-pmtud frames", () => {
  it("단일 시나리오 6프레임으로 Frag Needed, 경로 캐시, 커널 로컬 거절, 1400B 성공을 보인다", () => {
    const list = scenarios("ko");
    expect(list.length).toBe(1);
    expect(list[0].frames.length).toBe(6);
    expect(list[0].frames[1].state.step).toBe("frag");
    expect(list[0].frames[3].state.step).toBe("refuse");
    expect(list[0].frames[5].state.step).toBe("reply1400");
    expect(describe(list[0].frames[1].state)).toContain("1400");
  });
});
