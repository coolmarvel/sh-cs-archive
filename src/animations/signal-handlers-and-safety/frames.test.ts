import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("signal-handlers-and-safety frames", () => {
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

  it("안전하지 않은 처리기 호출을 차단 표시하고 execve 뒤 무시 유지를 보여 준다", () => {
    const [safety, maskExec] = scenarios("ko");
    expect(safety.frames[1].state.rightBlocked).toBe(true);
    expect(maskExec.frames[3].state.botRSub).toContain("0x800");
  });
});
