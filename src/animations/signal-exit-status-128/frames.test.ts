import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("signal-exit-status-128 frames", () => {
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

  it("exit 300 -> 44 와 137/139 및 WIFEXITED(143) 구분을 포함한다", () => {
    const [codes, vs] = scenarios("ko");
    expect(codes.frames[0].state.botRLabel).toBe("$? = 44");
    expect(codes.frames[3].state.botLLabel).toBe("$? = 137");
    expect(vs.frames[2].state.botLSub).toContain("WIFSIGNALED = 0");
  });
});
