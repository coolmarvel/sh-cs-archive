import { describe as group, expect, it } from "vitest";
import { ROAD, describe, mb, mbit, scenarios, value } from "./frames";

group("창 크기 조절 (NET-014)", () => {
  const states = scenarios("ko")[0].frames.map((f) => f.state);

  it("16비트는 65535 까지, 8칸 밀면 256배다", () => {
    expect(value(0)).toBe(65535);
    expect(value(8)).toBe(65535 * 256);
    expect(value(8)).toBe(16_776_960);
    // RFC 7323: 최대 14칸. 2^(14+16) = 1 GiB 보다 작다
    expect(value(14)).toBeLessThan(2 ** 30);
  });

  it("1 Gbit/s, 왕복 0.1초인 길에는 12.5 MB 가 실리고 64 KiB 창은 그 0.5% 다", () => {
    expect(ROAD).toBe(12_500_000);
    expect(((value(0) / ROAD) * 100).toFixed(1)).toBe("0.5");
    expect(mbit(states[3].speed!)).toBe("5");
  });

  it("창이 길보다 커지면 속도는 길이 정한다", () => {
    expect(states[6].road).toBe(ROAD);
    expect(states[6].speed).toBe(1_000_000_000);
    expect(mb(value(8))).toBe("16.8");
    expect(describe(states[7])).toContain("scale fixed");
  });
});
