import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("graceful-shutdown-and-pid1 frames", () => {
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

  it("SIGTERM 무시와 컨테이너 PID 1 무시, --init 해결을 표현한다", () => {
    const [shut, pid1] = scenarios("ko");
    expect(shut.frames[1].state.botRLabel).toBe("$? = 0");
    expect(shut.frames[3].state.botRLabel).toBe("$? = 137");
    expect(pid1.frames[1].state.rightBlocked).toBe(true);
    expect(pid1.frames[3].state.rightBlocked).toBe(false);
  });
});
