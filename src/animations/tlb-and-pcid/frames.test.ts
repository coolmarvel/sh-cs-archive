import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("tlb-and-pcid frames", () => {
  it("hits TLB on same-page second read with zero additional table walks", () => {
    const [hm] = scenarios("ko");
    expect(hm.frames).toHaveLength(4);
    expect(hm.frames[1].state.walks).toBe(1);
    expect(hm.frames[3].state.hits).toBe(1);
    expect(hm.frames[3].state.walks).toBe(1);
  });

  it("doubles table walks when flushing TLB vs preserving tagged entries with PCID", () => {
    const [, pcid, flush] = scenarios("en");
    expect(pcid.frames.at(-1)!.state.walks).toBe(1);
    expect(pcid.frames.at(-1)!.state.hits).toBe(2);
    expect(flush.frames.at(-1)!.state.walks).toBe(2);
    expect(flush.frames.at(-1)!.state.misses).toBe(2);
  });
});
