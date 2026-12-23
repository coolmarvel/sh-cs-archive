import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("linux-path-resolution 장면", () => {
  it("마운트 건너기, /proc/self 끼워 넣기, 링크 뒤 .., 4가지 오류가 모형과 일치한다", () => {
    const [walk, rel] = scenarios("ko");
    expect(walk.frames[1].state.curFs).toBe("ext4 -> vfat");
    expect(walk.frames[5].state.curDir).toBe("/proc/4242/status");
    expect(rel.frames[0].state.resultMain).toBe("/etc/hostname");
    expect(rel.frames[1].state.resultMain).toBe("/x/y");
    expect(rel.frames[2].state.resultMain).toBe("ENOENT (2)");
    expect(rel.frames[3].state.resultMain).toBe("ENOTDIR (20)");
    expect(rel.frames[4].state.resultMain).toBe("EACCES (13)");
    expect(rel.frames[5].state.resultMain).toBe("ELOOP (40)");
  });
});
