import { describe as vitestDescribe, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

vitestDescribe("kill-targets-and-permissions frames", () => {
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

  it("음수 -PGID 는 3개 모두 맞추고 다른 UID SIGTERM 은 차단한다", () => {
    const [tgt, perms] = scenarios("ko");
    const pg = tgt.frames[1].state;
    expect(pg.mode).toBe("targets");
    if (pg.mode === "targets") {
      expect(pg.cells.filter((c) => c.hit)).toHaveLength(3);
    }
    const denied = perms.frames[1].state;
    expect(denied.mode).toBe("perms");
    if (denied.mode === "perms") {
      expect(denied.blocked).toBe(true);
    }
  });
});
