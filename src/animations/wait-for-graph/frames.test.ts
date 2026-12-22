import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("wait-for-graph frames", () => {
  it("collapses single-instance RAG cycle into 2-node wait-for cycle", () => {
    const [single] = scenarios("ko");
    expect(single.frames).toHaveLength(5);
    expect(single.frames[2].state.collapsed).toBe(false);
    expect(single.frames[2].state.edges).toHaveLength(4);
    expect(single.frames[3].state.collapsed).toBe(true);
    expect(single.frames[3].state.edges).toEqual([
      { from: "T1", to: "T2", kind: "waitfor", highlight: "danger" },
      { from: "T2", to: "T1", kind: "waitfor", highlight: "danger" },
    ]);
  });

  it("resolves multi-instance cycle when T3 releases the second R1 instance", () => {
    const [, chain, multi] = scenarios("en");
    expect(chain.frames.at(-1)?.state.verdictTone).toBe("done");
    expect(multi.frames[1].state.edges.some((e) => e.from === "T1" && e.to === "R2")).toBe(true);
    expect(multi.frames[1].state.edges.some((e) => e.from === "T2" && e.to === "R1")).toBe(true);
    expect(multi.frames.at(-1)?.state.r1Free).toBe(2);
    expect(multi.frames.at(-1)?.state.verdictTone).toBe("done");
  });
});
