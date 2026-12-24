import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("hard-links-and-link-count 장면 단계", () => {
  it("시나리오 0: ln 뒤 links=2, b.txt 쓰기 반영, a.txt 삭제 생존, EXDEV/EPERM 차단", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(5);
    expect(sc.frames[1].state.ino0.label).toContain("links=2");
    expect(sc.frames[2].state.blk0.sub).toContain("draft final");
    expect(sc.frames[3].state.ino0.label).toContain("links=1");
    expect(sc.frames[4].state.wire0Broken).toBe(true);
  });

  it("시나리오 1: 디렉터리 링크 수 2 -> 2 (파일) -> 3 (s1) -> 4 (s2)", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames.map((f) => f.state.dirInoLinks)).toEqual([2, 2, 3, 4]);
    expect(sc.frames[1].state.fileVisible).toBe(true);
  });
});
