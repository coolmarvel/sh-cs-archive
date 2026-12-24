import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("linux-signals-and-defaults frames", () => {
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

  it("SIGKILL EINVAL 과 D/Z/PID 1 예외 차단 표시를 포함한다", () => {
    const [def, exc] = scenarios("ko");
    expect(def.frames[2].state.rightBlocked).toBe(true);
    expect(def.frames[3].state.rightBlocked).toBe(true);
    expect(exc.frames[1].state.rightBlocked).toBe(true);
    expect(exc.frames[2].state.rightBlocked).toBe(true);
    expect(exc.frames[3].state.rightBlocked).toBe(true);
  });
});
