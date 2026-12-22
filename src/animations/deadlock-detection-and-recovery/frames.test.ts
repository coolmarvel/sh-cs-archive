import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("deadlock-detection-and-recovery frames", () => {
  it("finds a back-edge T3 -> T2 in DFS and breaks it via victim abort", () => {
    const [dfs] = scenarios("ko");
    expect(dfs.frames).toHaveLength(6);
    expect(dfs.frames[3].state.verdictTone).toBe("danger");
    expect(
      dfs.frames[3].state.edges.some(
        (e) => e.from === "T3" && e.to === "T2" && e.tone === "danger",
      ),
    ).toBe(true);
    expect(dfs.frames[5].state.verdictTone).toBe("done");
  });

  it("returns EDEADLK in fcntl scenario and flags AB-BA in lockdep scenario", () => {
    const [, fcntl, lockdep] = scenarios("en");
    expect(fcntl.frames[2].state.nodes[0].sub).toContain("EDEADLK");
    expect(fcntl.frames[3].state.verdictTone).toBe("done");
    expect(lockdep.frames[2].state.verdictTone).toBe("danger");
    expect(lockdep.frames[2].state.edges).toHaveLength(2);
  });
});
