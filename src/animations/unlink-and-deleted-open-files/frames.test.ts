import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("unlink-and-deleted-open-files 장면 단계", () => {
  it("시나리오 0: df 와 du 가 2/2 -> 2/0 -> 3/0 -> 6/3 -> 3/3 으로 바뀐다", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames.map((f) => [f.state.dfBlocks, f.state.duBlocks])).toEqual([
      [2, 2],
      [2, 0],
      [3, 0],
      [6, 3],
      [3, 3],
    ]);
  });

  it("시나리오 1: /proc/fd 비우기 뒤 df=0, 마지막 단계는 윈도우 DeleteFile 차단", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[1].state.diskLabel).toBe("df=0, du=0");
    expect(sc.frames[3].state.blocked).toBe(true);
  });
});
