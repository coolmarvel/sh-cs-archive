import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("multi-level-page-tables frames", () => {
  it("walks 4 table levels plus 1 data write (5 memory accesses) and sets A then D", () => {
    const [walk] = scenarios("ko");
    expect(walk.frames).toHaveLength(6);
    expect(walk.frames[4].state.reads).toBe(4);
    expect(walk.frames[4].state.bits.a).toBe(true);
    expect(walk.frames[4].state.bits.d).toBe(false);
    expect(walk.frames[5].state.reads).toBe(5);
    expect(walk.frames[5].state.bits.d).toBe(true);
  });

  it("reduces 512 GiB flat table to 7 tables (28 KiB) in sparse hierarchy", () => {
    const [, sparse] = scenarios("en");
    expect(sparse.frames).toHaveLength(4);
    expect(sparse.frames[0].state.verdictTone).toBe("danger");
    expect(sparse.frames[3].state.allocatedTables).toBe(7);
    expect(sparse.frames[3].state.verdictTone).toBe("done");
  });
});
