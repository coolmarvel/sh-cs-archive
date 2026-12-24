import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("rename-atomic-replace-and-logrotate 장면 단계", () => {
  it("시나리오 0: mv 뒤에도 fd 3 은 #13 에 남아 req2 를 app.log.1 에 쓰고, HUP 뒤 #14 로 옮긴다", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames.map((f) => f.state.fdTarget)).toEqual([13, 13, 13, 13, 14]);
    expect(sc.frames[3].state.ino13.sub).toContain("req1 req2");
    expect(sc.frames[4].state.ino14.sub).toContain("req3");
  });

  it("시나리오 1: 원자적 rename(.tmp, app.conf) 와 current 링크 -n 함정 및 mv -T 해결", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(5);
    expect(sc.frames[2].state.slotsTop[0].sub).toBe("-> #14");
    expect(sc.frames[2].state.slotsTop[1].sub).toBe("-> #13");
    expect(sc.frames[3].state.trapCross).toBe(true);
    expect(sc.frames[4].state.slotsTop[0].sub).toBe("-> rel/2");
  });
});
