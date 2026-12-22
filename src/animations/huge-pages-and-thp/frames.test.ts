import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("huge-pages-and-thp frames", () => {
  it("stops 2 MiB huge page walk at level 3 (PMD PS=1) while 4 KiB needs level 4 (PTE)", () => {
    const [walk] = scenarios("ko");
    expect(walk.frames).toHaveLength(4);
    expect(walk.frames[2].state.step2m).toBe(3);
    expect(walk.frames[3].state.step4k).toBe(4);
    expect(walk.frames[3].state.step2m).toBe(3);
  });

  it("contrasts 4 KiB TLB overflow vs 2 MiB fit and notes trade-offs", () => {
    const [, reach] = scenarios("en");
    expect(reach.frames).toHaveLength(4);
    expect(reach.frames[1].state.verdictTone).toBe("danger");
    expect(reach.frames[2].state.verdictTone).toBe("done");
    expect(reach.frames[3].state.verdictTone).toBe("focus");
  });
});
