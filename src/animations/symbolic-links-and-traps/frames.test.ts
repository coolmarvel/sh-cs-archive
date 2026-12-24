import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("symbolic-links-and-traps 장면 단계", () => {
  it("시나리오 0: 별도 inode #14(9B), 매달린 링크 ENOENT, #13 재할당 불일치, > 쓰기로 #15 재연결", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(6);
    expect(sc.frames[1].state.ino1.sub).toContain("9B");
    expect(sc.frames[2].state.symLookup).toBe("ok");
    expect(sc.frames[3].state.symLookup).toBe("broken");
    expect(sc.frames[4].state.dir0.label).toBe("memo.txt");
    expect(sc.frames[4].state.symLookup).toBe("broken");
    expect(sc.frames[5].state.ino0.label).toContain("#15");
    expect(sc.frames[5].state.symLookup).toBe("ok");
  });

  it("시나리오 1: 상대 경로 오해 ENOENT -> ln -srf 해결 -> rm dl 안전 -> rm -rf dl/ 위험", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[0].state.relFailed).toBe(true);
    expect(sc.frames[1].state.relFailed).toBe(false);
    expect(sc.frames[2].state.slashDanger).toBe(false);
    expect(sc.frames[3].state.slashDanger).toBe(true);
  });
});
