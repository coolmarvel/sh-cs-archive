import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("msync-munmap-and-windows 장면", () => {
  it("MS_ASYNC no-op, MS_SYNC 디스크 반영, munmap 뒤 캐시 유지와 익명 해제, SIGSEGV 를 보인다", () => {
    const [mm, win] = scenarios("ko");
    expect(mm.frames[1].state.diskLabel).toBe("Disk: 'A'");
    expect(mm.frames[2].state.diskLabel).toBe("Disk: 'X'");
    expect(mm.frames[3].state.f0Sub).toBe("캐시 map=0");
    expect(mm.frames[3].state.f1Tone).toBe("ghost");
    expect(mm.frames[4].state.verdictTone).toBe("danger");
    expect(win.frames[1].state.f1Label).toBe("CreateFileMappingW");
    expect(win.frames[2].state.diskLabel).toBe("MapViewOfFile");
    expect(win.frames[3].state.diskLabel).toBe("UnmapViewOfFile");
  });
});
