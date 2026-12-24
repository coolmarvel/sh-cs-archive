import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("special-bits-suid-sgid-sticky frames", () => {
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

  it("sticky 삭제 차단과 디렉터리 2755 -> 3777 함정, 00755 해제를 표현한다", () => {
    const [bits, st] = scenarios("ko");
    expect(bits.frames[3].state.rightBlocked).toBe(true);
    expect(st.frames[0].state.topRSub).toBe("-rwSr--r--");
    expect(st.frames[1].state.topRSub).toBe("drwxrwxrwT");
    expect(st.frames[2].state.botRLabel).toContain("3777");
    expect(st.frames[3].state.botRLabel).toContain("0755");
  });
});
