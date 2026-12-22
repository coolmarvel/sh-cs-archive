import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("opposite-lock-order frames", () => {
  it("forms a 2-edge wait cycle at step 4 and stays stuck at step 5", () => {
    const [deadlock] = scenarios("ko");
    expect(deadlock.frames).toHaveLength(6);
    const f4 = deadlock.frames[4].state;
    expect(f4.cycle).toBe(true);
    expect(f4.owner).toEqual({ A: "T1", B: "T2" });
    expect(f4.edges).toEqual([
      { from: "T1", to: "T2" },
      { from: "T2", to: "T1" },
    ]);
    const f5 = deadlock.frames[5].state;
    expect(f5.timeMs).toBe(1004);
    expect(f5.cycle).toBe(true);
    expect(f5.t1.status).toBe("wait");
    expect(f5.t2.status).toBe("wait");
  });

  it("finishes without a cycle in the lucky timing scenario", () => {
    const [, lucky] = scenarios("en");
    expect(lucky.frames.every((f) => !f.state.cycle)).toBe(true);
    const last = lucky.frames.at(-1)!.state;
    expect(last.t1.status).toBe("done");
    expect(last.t2.status).toBe("done");
    expect(last.owner).toEqual({ A: null, B: null });
  });
});
