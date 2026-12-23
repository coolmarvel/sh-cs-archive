import { describe, expect, it } from "vitest";
import { MmapKernel, computePssComparison } from "./model";

describe("MmapKernel 공용 모형", () => {
  it("MAP_SHARED 첫 읽기는 큰 부재, 첫 쓰기는 복사 없는 작은 부재(write-notify), pread 는 msync 전에 변경을 본다", () => {
    const k = new MmapKernel(["A", "B"], 3);
    const p = k.addProc(100);
    k.mmap(p, "shared");
    expect(k.access(p, 0, false)).toEqual({ event: "major", value: "A" });
    expect(k.procs[p].ptes[0]).toEqual({ present: true, frame: "F0", write: false });
    expect(k.access(p, 0, false)).toEqual({ event: "hit", value: "A" });
    expect(k.access(p, 0, true, "X")).toEqual({ event: "notify", value: "X" });
    expect(k.frame("F0").dirty).toBe(true);
    expect(k.disk[0]).toBe("A");
    expect(k.pread(0)).toBe("X");
    k.msync(p, "MS_ASYNC");
    expect(k.disk[0]).toBe("A");
    expect(k.frame("F0").dirty).toBe(true);
    k.msync(p, "MS_SYNC");
    expect(k.disk[0]).toBe("X");
    expect(k.frame("F0").dirty).toBe(false);
    k.munmap(p);
    expect(k.frame("F0").kind).toBe("cache");
    expect(k.frame("F0").maps).toBe(0);
    expect(k.access(p, 0, false).event).toBe("sigsegv");
  });

  it("MAP_PRIVATE 쓰기는 익명 복사본을 만들고 파일과 캐시는 유지되며, 쓰지 않은 페이지는 바깥 pwrite 를 본다", () => {
    const k = new MmapKernel(["X", "B"], 3);
    k.loadCache(0);
    k.loadCache(1);
    const p = k.addProc(100);
    k.mmap(p, "private");
    expect(k.access(p, 0, false)).toEqual({ event: "minor", value: "X" });
    expect(k.access(p, 1, false)).toEqual({ event: "minor", value: "B" });
    expect(k.access(p, 0, true, "Y")).toEqual({ event: "cow", value: "Y" });
    expect(k.pread(0)).toBe("X");
    expect(k.smaps(p)).toEqual({
      sizeKb: 8,
      rssKb: 8,
      pssKb: 8,
      sharedCleanKb: 0,
      sharedDirtyKb: 0,
      privateCleanKb: 4,
      privateDirtyKb: 4,
      anonymousKb: 4,
    });
    k.pwrite(1, "Z");
    expect(k.access(p, 1, false)).toEqual({ event: "hit", value: "Z" });
    k.munmap(p);
    expect(k.frame("F2").kind).toBe("free");
    expect(k.frame("F0").kind).toBe("cache");
  });

  it("익명 매핑 0 페이지, fork 뒤 COW, 그리고 단독 소유자 재사용(wp_page_reuse)", () => {
    const k = new MmapKernel([], 3, true);
    const parent = k.addProc(100);
    k.mmap(parent, "anon");
    expect(k.access(parent, 0, false)).toEqual({ event: "minor", value: "0" });
    expect(k.procs[parent].ptes[0].frame).toBe("Z");
    expect(k.access(parent, 0, true, "P")).toEqual({ event: "alloc", value: "P" });
    expect(k.procs[parent].ptes[0].frame).toBe("F0");
    expect(k.frame("F0").maps).toBe(1);

    const child = k.fork(parent, 101);
    expect(k.frame("F0").maps).toBe(2);
    expect(k.procs[parent].ptes[0].write).toBe(false);
    expect(k.procs[child].ptes[0].write).toBe(false);
    expect(k.access(child, 0, false)).toEqual({ event: "hit", value: "P" });
    expect(k.access(child, 0, true, "C")).toEqual({ event: "cow", value: "C" });
    expect(k.procs[child].ptes[0].frame).toBe("F1");
    expect(k.frame("F0").maps).toBe(1);

    expect(k.access(parent, 0, true, "Q")).toEqual({ event: "reuse", value: "Q" });
    expect(k.procs[parent].ptes[0].frame).toBe("F0");
    expect(k.frame("F2").kind).toBe("free");
  });

  it("파일 축소 뒤 끝 너머 접근은 SIGBUS, PROT_READ 쓰기는 SIGSEGV", () => {
    const k = new MmapKernel(["A", "B"], 3);
    const p = k.addProc(100);
    k.mmap(p, "shared");
    k.truncateFile(1);
    expect(k.access(p, 1, false).event).toBe("sigbus");

    const p2 = k.addProc(101);
    k.mmap(p2, "private", true);
    expect(k.access(p2, 0, true, "X").event).toBe("sigsegv");
  });

  it("단일 프로세스 MAP_SHARED 는 smaps 에서 Private_Clean 이고 두 프로세스면 Shared_Clean 과 PSS 절반이 된다", () => {
    const k = new MmapKernel(["A", "B"], 3);
    const p1 = k.addProc(100);
    k.mmap(p1, "shared");
    k.access(p1, 0, false, undefined, true);
    expect(k.smaps(p1)).toEqual({
      sizeKb: 8,
      rssKb: 8,
      pssKb: 8,
      sharedCleanKb: 0,
      sharedDirtyKb: 0,
      privateCleanKb: 8,
      privateDirtyKb: 0,
      anonymousKb: 0,
    });
    const p2 = k.fork(p1, 101);
    expect(k.smaps(p1)).toEqual({
      sizeKb: 8,
      rssKb: 8,
      pssKb: 4,
      sharedCleanKb: 8,
      sharedDirtyKb: 0,
      privateCleanKb: 0,
      privateDirtyKb: 0,
      anonymousKb: 0,
    });
    expect(k.smaps(p2).pssKb).toBe(4);
    expect(computePssComparison(4, 12, 4)).toEqual({
      rssEach: 16,
      pssEach: 7,
      sumRss: 64,
      actualRam: 28,
      sumPss: 28,
    });
  });
});
