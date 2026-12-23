import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("shell-redirection-and-dup2 장면", () => {
  it("open -> dup2 -> close -> execve 세 걸음과 sort/sudo 함정을 보인다", () => {
    const [steps, traps] = scenarios("ko");
    expect(steps.frames[1].state.childSlots[3].target).toBe("out.txt");
    expect(steps.frames[2].state.childSlots[1].target).toBe("out.txt");
    expect(steps.frames[4].state.outText).toBe('out.txt: "hello"');
    expect(traps.frames[0].state.verdictTone).toBe("danger");
    expect(traps.frames[2].state.outcome).toBe("Permission denied");
  });
});
