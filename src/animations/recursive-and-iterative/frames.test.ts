import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

describe("누가 누구에게 묻나 장면", () => {
  it("스텁 질의 1번에 바깥 질의 3번을 거쳐 AA=1 답을 받고 RD=1 RA=1 로 돌려준다", () => {
    const [s0] = scenarios("ko");
    expect(s0.frames).toHaveLength(9);
    expect(say(s0.frames[1].state)).toContain("RD=1");
    expect(say(s0.frames[3].state)).toContain("AA=0");
    expect(say(s0.frames[7].state)).toContain("AA=1");
    expect(say(s0.frames[8].state)).toBe("step=stub-r | outer=3 | RD=1 RA=1 AA=0");
  });
});
