import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("single-root-tree 장면", () => {
  it("단일 루트 / 마운트와 VFS 분기가 모형과 일치한다", () => {
    const [oneTree, sameOpen] = scenarios("ko");
    expect(oneTree.frames[1].state.topRightSub).toBe("fs: ext4");
    expect(oneTree.frames[2].state.topRightSub).toBe("fs: vfat");
    expect(oneTree.frames[3].state.topRightSub).toBe("fs: proc");
    expect(sameOpen.frames[0].state.topRightSub).toBe("/ -> ext4");
    expect(sameOpen.frames[1].state.topRightSub).toBe("/proc -> proc");
    expect(sameOpen.frames[2].state.topRightSub).toBe("/run -> tmpfs");
  });
});
