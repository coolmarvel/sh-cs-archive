import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("job-control-and-process-groups frames", () => {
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

  it("작업 제어 끈 스크립트 배경 작업의 SIGINT 무시를 차단 표시한다", () => {
    const [, hup] = scenarios("ko");
    expect(hup.frames[1].state.rightBlocked).toBe(true);
    expect(hup.frames[2].state.rightBlocked).toBe(false);
  });
});
