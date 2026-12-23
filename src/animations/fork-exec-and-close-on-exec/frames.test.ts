import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("fork-exec-and-close-on-exec 장면", () => {
  it("묶음 리다이렉션 공유 오프셋과 O_CLOEXEC, dup2 의 FD_CLOEXEC 해제를 보인다", () => {
    const [forkShare, clo] = scenarios("ko");
    expect(forkShare.frames[2].state.fileData).toBe('"one two"');
    expect(forkShare.frames[3].state.fileData).toBe('"two"');
    expect(clo.frames[2].state.fd3Open).toBe(false);
    expect(clo.frames[2].state.fd4Open).toBe(true);
    expect(clo.frames[2].state.fd5Open).toBe(true);
    expect(clo.frames[2].state.fd6Open).toBe(false);
  });
});
