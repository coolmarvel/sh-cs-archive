import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("copy-on-write-and-fork 장면", () => {
  it("0 페이지 매핑, fork 공유, 먼저 쓴 쪽 복사, 나중 쪽 재사용이 모형과 일치한다", () => {
    const [childFirst, parentFirst] = scenarios("ko");
    expect(childFirst.frames[1].state.parentSub).toBe("-> Z (r--)");
    expect(childFirst.frames[3].state.f0Sub).toBe("map=2 e=0");
    expect(childFirst.frames[4].state.f1Label).toBe("F1: 'C'");
    expect(childFirst.frames[5].state.f0Sub).toBe("reuse e=1");
    expect(parentFirst.frames[1].state.f1Label).toBe("F1: 'R'");
    expect(parentFirst.frames[3].state.f0Sub).toBe("reuse e=1");
  });
});
