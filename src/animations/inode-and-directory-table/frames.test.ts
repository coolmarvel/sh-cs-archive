import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("inode-and-directory-table 장면 단계", () => {
  it("시나리오 0: 이름 -> #13 -> B500 조회, 삭제 후 #13 재사용을 보인다", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(5);
    expect(sc.frames[1].state.dir0.label).toBe("a.txt");
    expect(sc.frames[1].state.ino0.sub).toBe("links=1, 6B");
    expect(sc.frames[3].state.ino0.tone).toBe("ghost");
    expect(sc.frames[4].state.dir0.label).toBe("b.txt");
    expect(sc.frames[4].state.ino0.label).toContain("#13");
  });

  it("시나리오 1: 데이터 블록이 남아 있어도 inode 3/3 가득 차면 ENOSPC", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[2].state.inoSlots[2].owner).toBe("f3 (0B)");
    expect(sc.frames[2].state.blkSlots[2].tone).toBe("ghost");
    expect(sc.frames[3].state.enospcHit).toBe(true);
    expect(sc.frames[3].state.verdictTone).toBe("danger");
  });
});
