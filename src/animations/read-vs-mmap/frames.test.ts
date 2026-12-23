import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("read-vs-mmap 장면", () => {
  it("read 는 복사 1회, mmap 은 복사 0회이고 close(fd) 뒤에도 PTE 가 유지된다", () => {
    const [copyMap, eof] = scenarios("ko");
    expect(copyMap.frames[1].state.copyCount).toBe(1);
    expect(copyMap.frames[2].state.copyCount).toBe(0);
    expect(copyMap.frames[3].state.fdOpen).toBe(false);
    expect(copyMap.frames[3].state.pteTarget).toBe("F0 (r--)");
    expect(eof.frames[3].state.signal).toBe("sigbus");
    expect(eof.frames[4].state.signal).toBe("sigsegv");
  });
});
