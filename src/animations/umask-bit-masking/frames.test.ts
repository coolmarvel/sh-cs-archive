import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("umask-bit-masking frames", () => {
  it("ko, en 모두 2개 시나리오와 4개 프레임을 만든다", () => {
    for (const locale of ["ko", "en"] as const) {
      const list = scenarios(locale);
      expect(list).toHaveLength(2);
      for (const sc of list) {
        expect(sc.frames).toHaveLength(4);
        for (const f of sc.frames) {
          expect(f.caption.length).toBeGreaterThan(10);
          expect(describe(f.state).length).toBeGreaterThan(5);
        }
      }
    }
  });

  it("umask 033 파일 결과는 644 이고 오답 빼기 633 은 차단 표시한다", () => {
    const [bitmask, inherit] = scenarios("ko");
    expect(bitmask.frames[1].state.botRSub).toContain("0644");
    expect(bitmask.frames[2].state.rightBlocked).toBe(true);
    expect(bitmask.frames[3].state.botRSub).toContain("0744");
    expect(inherit.frames[1].state.botLLabel).toContain("640");
    expect(inherit.frames[3].state.rightBlocked).toBe(true);
  });
});
