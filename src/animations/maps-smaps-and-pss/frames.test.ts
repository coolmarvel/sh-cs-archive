import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("maps-smaps-and-pss 장면", () => {
  it("smaps 전환과 RSS 대 PSS 합이 모형 계산과 일치한다", () => {
    const [flip, pss] = scenarios("ko");
    expect(flip.frames[0].state.privateCleanKb).toBe(8);
    expect(flip.frames[0].state.sharedCleanKb).toBe(0);
    expect(flip.frames[1].state.sharedCleanKb).toBe(8);
    expect(flip.frames[1].state.pssKb).toBe(4);
    expect(flip.frames[3].state.anonKb).toBe(4);
    expect(flip.frames[3].state.privateDirtyKb).toBe(4);
    expect(pss.frames[3].state.sumRss).toBe(64);
    expect(pss.frames[3].state.sumPss).toBe(28);
    expect(pss.frames[3].state.actualRam).toBe(28);
  });
});
