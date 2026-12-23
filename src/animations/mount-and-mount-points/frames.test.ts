import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("mount-and-mount-points 장면", () => {
  it("마운트 가림과 복원, fstab noauto 및 umount EBUSY 가 모형과 일치한다", () => {
    const [hide, fstab] = scenarios("ko");
    expect(hide.frames[0].state.lsOut).toBe("old.txt");
    expect(hide.frames[2].state.oldHidden).toBe(true);
    expect(hide.frames[2].state.lsOut).toBe("photos");
    expect(hide.frames[4].state.oldHidden).toBe(false);
    expect(hide.frames[4].state.lsOut).toBe("old.txt");
    expect(fstab.frames[2].state.umountRes).toBe("EBUSY (busy)");
    expect(fstab.frames[3].state.umountRes).toBe("OK");
  });
});
