import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("page-cache-and-mmap-faults 장면", () => {
  it("첫 읽기 큰 부재, 첫 쓰기 작은 부재(write-notify), fault-around 뒤 Rss 8 kB 를 보인다", () => {
    const [wn, fa] = scenarios("ko");
    expect(wn.frames[1].state.statLeft).toBe("큰 부재: 1");
    expect(wn.frames[3].state.statRight).toBe("작은 부재: 1");
    expect(wn.frames[4].state.f0Sub).toBe("pread->'X'");
    expect(fa.frames[3].state.statRight).toBe("smaps Rss: 8 kB");
    expect(fa.frames[4].state.statLeft).toBe("s[4096]: 부재 0");
  });
});
