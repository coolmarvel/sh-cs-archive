import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("page-faults-and-demand-paging frames", () => {
  it("handles P=0 heap write with error code 6, attaches zero frame, and bumps RSS", () => {
    const [minor] = scenarios("ko");
    expect(minor.frames).toHaveLength(5);
    expect(minor.frames[1].state.errorCode).toContain("6");
    expect(minor.frames[0].state.rssPages).toBe(5);
    expect(minor.frames[1].state.minflt).toBe(0);
    expect(minor.frames[2].state.minflt).toBe(0);
    expect(minor.frames[3].state.rssPages).toBe(6);
    expect(minor.frames[3].state.minflt).toBe(1);
    expect(minor.frames[4].state.verdictTone).toBe("done");
  });

  it("rejects write to r-xp code page with error code 7 and SIGSEGV without changing RSS", () => {
    const [, segv] = scenarios("en");
    expect(segv.frames).toHaveLength(4);
    expect(segv.frames[1].state.errorCode).toContain("7");
    expect(segv.frames[3].state.errorCode).toContain("SIGSEGV");
    expect(segv.frames[3].state.rssPages).toBe(segv.frames[0].state.rssPages);
  });
});
