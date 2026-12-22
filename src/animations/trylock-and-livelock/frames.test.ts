import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("trylock-and-livelock frames", () => {
  it("breaks deadlock via EBUSY voluntary release in backoff scenario", () => {
    const [backoff] = scenarios("ko");
    expect(backoff.frames).toHaveLength(6);
    expect(backoff.frames[2].state.ebusyOn).toBe("T2");
    expect(backoff.frames[3].state.ownerB).toBe("T1");
    expect(backoff.frames[5].state.verdictTone).toBe("done");
  });

  it("accumulates retries in fixed livelock and finishes in random backoff", () => {
    const [, live, rand] = scenarios("en");
    expect(live.frames.at(-1)?.state.retries).toBe(8);
    expect(live.frames.at(-1)?.state.verdictTone).toBe("danger");
    expect(rand.frames.at(-1)?.state.retries).toBe(2);
    expect(rand.frames.at(-1)?.state.verdictTone).toBe("done");
  });
});
