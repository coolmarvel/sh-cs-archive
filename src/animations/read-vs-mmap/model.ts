// 메모리 매핑 공용 시뮬레이션 모형 (OS-017 묶음 6편 공용).
// 리눅스 커널(mm/memory.c, mm/vma.c)의 핵심 규칙대로 VMA, 페이지 표 칸(PTE), 물리 프레임(페이지 캐시, 익명, 0 페이지),
// 디스크 파일, 그리고 smaps 통계를 실제 상태로 계산한다.

export type FrameKind = "free" | "cache" | "anon" | "zero";
export type VmaKind = "shared" | "private" | "anon" | "anon-shared";

export interface FrameSlot {
  id: string;
  kind: FrameKind;
  filePage: number | null;
  data: string;
  dirty: boolean;
  maps: number;
}

export interface PteEntry {
  present: boolean;
  frame: string | null;
  write: boolean;
}

export interface VmaInfo {
  kind: VmaKind;
  perms: "rw-s" | "rw-p" | "r--p" | "r--s";
  file: string | null;
  readOnly: boolean;
}

export interface ProcEntry {
  pid: number;
  vma: VmaInfo | null;
  ptes: PteEntry[];
  minor: number;
  major: number;
}

export type AccessEvent =
  "hit" | "major" | "minor" | "alloc" | "notify" | "cow" | "reuse" | "sigsegv" | "sigbus";

export interface SmapsSummary {
  sizeKb: number;
  rssKb: number;
  pssKb: number;
  sharedCleanKb: number;
  sharedDirtyKb: number;
  privateCleanKb: number;
  privateDirtyKb: number;
  anonymousKb: number;
}

export class MmapKernel {
  procs: ProcEntry[] = [];
  frames: FrameSlot[] = [];
  disk: string[];
  filePages: number;
  readonly pagesPerVma: number;

  constructor(disk: readonly string[], frameCount: number, withZero = false, pagesPerVma = 2) {
    this.disk = [...disk];
    this.filePages = disk.length;
    this.pagesPerVma = pagesPerVma;
    if (withZero) {
      this.frames.push({ id: "Z", kind: "zero", filePage: null, data: "0", dirty: false, maps: 0 });
    }
    for (let i = 0; i < frameCount; i++) {
      this.frames.push({
        id: `F${i}`,
        kind: "free",
        filePage: null,
        data: "",
        dirty: false,
        maps: 0,
      });
    }
  }

  frame(id: string): FrameSlot {
    const f = this.frames.find((x) => x.id === id);
    if (!f) throw new Error(`missing frame ${id}`);
    return f;
  }

  private alloc(): FrameSlot {
    const f = this.frames.find((x) => x.kind === "free");
    if (!f) throw new Error("out of frames");
    return f;
  }

  cachePage(page: number): FrameSlot | null {
    return this.frames.find((f) => f.kind === "cache" && f.filePage === page) ?? null;
  }

  loadCache(page: number): { frame: FrameSlot; major: boolean } {
    const hit = this.cachePage(page);
    if (hit) return { frame: hit, major: false };
    const f = this.alloc();
    f.kind = "cache";
    f.filePage = page;
    f.data = this.disk[page];
    f.dirty = false;
    return { frame: f, major: true };
  }

  addProc(pid: number): number {
    this.procs.push({ pid, vma: null, ptes: [], minor: 0, major: 0 });
    return this.procs.length - 1;
  }

  mmap(p: number, kind: VmaKind, readOnly = false) {
    const proc = this.procs[p];
    const shared = kind === "shared" || kind === "anon-shared";
    const perms = readOnly ? (shared ? "r--s" : "r--p") : shared ? "rw-s" : "rw-p";
    proc.vma = {
      kind,
      perms,
      file: kind === "anon" || kind === "anon-shared" ? null : "data.bin",
      readOnly,
    };
    proc.ptes = Array.from({ length: this.pagesPerVma }, () => ({
      present: false,
      frame: null,
      write: false,
    }));
  }

  truncateFile(newPages: number) {
    this.filePages = newPages;
  }

  private setPte(p: number, page: number, frame: FrameSlot, write: boolean) {
    const pte = this.procs[p].ptes[page];
    if (pte.frame !== frame.id) {
      if (pte.frame) this.unref(pte.frame);
      frame.maps++;
    }
    pte.present = true;
    pte.frame = frame.id;
    pte.write = write;
  }

  private unref(id: string) {
    const f = this.frame(id);
    f.maps--;
    if (f.maps === 0 && f.kind === "anon") {
      f.kind = "free";
      f.data = "";
      f.dirty = false;
    }
  }

  access(
    p: number,
    page: number,
    write: boolean,
    value?: string,
    faultAround = false,
  ): { event: AccessEvent; value: string } {
    const proc = this.procs[p];
    const vma = proc.vma;
    if (!vma) return { event: "sigsegv", value: "" };
    if (write && vma.readOnly) return { event: "sigsegv", value: "" };
    const isFile = vma.kind === "shared" || vma.kind === "private";
    if (isFile && page >= this.filePages) return { event: "sigbus", value: "" };

    const pte = proc.ptes[page];
    let event: AccessEvent;

    if (!pte.present) {
      if (!isFile) {
        proc.minor++;
        if (!write) {
          this.setPte(p, page, this.frame("Z"), false);
          event = "minor";
        } else {
          const f = this.alloc();
          f.kind = "anon";
          f.data = "0";
          f.dirty = true;
          this.setPte(p, page, f, true);
          event = "alloc";
        }
      } else {
        const { frame, major } = this.loadCache(page);
        if (major) proc.major++;
        else proc.minor++;
        event = major ? "major" : "minor";
        if (vma.kind === "shared") {
          this.setPte(p, page, frame, write);
        } else if (!write) {
          this.setPte(p, page, frame, false);
        } else {
          const f = this.alloc();
          f.kind = "anon";
          f.data = frame.data;
          f.dirty = true;
          this.setPte(p, page, f, true);
          event = "cow";
        }
        // fault-around: 이웃 캐시 페이지도 함께 표에 건다 (mm/memory.c do_fault_around)
        if (faultAround && !write) {
          for (let q = 0; q < this.pagesPerVma; q++) {
            if (q === page || q >= this.filePages) continue;
            if (!proc.ptes[q].present) {
              const { frame: nf } = this.loadCache(q);
              this.setPte(p, q, nf, false);
            }
          }
        }
      }
    } else if (write && !pte.write) {
      const cur = this.frame(pte.frame!);
      proc.minor++;
      if (vma.kind === "shared" || vma.kind === "anon-shared") {
        // write-notify: 복사 없이 쓰기 허용만 켠다 (mm/vma.c vma_wants_writenotify)
        pte.write = true;
        event = "notify";
      } else if (cur.kind === "zero") {
        const f = this.alloc();
        f.kind = "anon";
        f.data = "0";
        f.dirty = true;
        this.setPte(p, page, f, true);
        event = "alloc";
      } else if (cur.kind === "anon" && cur.maps === 1) {
        // wp_page_reuse: 마지막 단독 매핑이라 복사 없이 재사용 (mm/memory.c)
        pte.write = true;
        event = "reuse";
      } else {
        // wp_page_copy: 새 익명 프레임으로 복사
        const f = this.alloc();
        f.kind = "anon";
        f.data = cur.data;
        f.dirty = true;
        this.setPte(p, page, f, true);
        event = "cow";
      }
    } else {
      event = "hit";
    }

    const target = this.frame(proc.ptes[page].frame!);
    if (write && value !== undefined) {
      target.data = value;
      target.dirty = true;
    }
    return { event, value: target.data };
  }

  fork(parentIdx: number, childPid: number): number {
    const parent = this.procs[parentIdx];
    const childIdx = this.addProc(childPid);
    const child = this.procs[childIdx];
    if (!parent.vma) return childIdx;
    child.vma = { ...parent.vma };
    const isPrivate = parent.vma.kind === "private" || parent.vma.kind === "anon";
    child.ptes = parent.ptes.map((pte) => {
      if (!pte.present || !pte.frame) return { present: false, frame: null, write: false };
      if (isPrivate) pte.write = false;
      const f = this.frame(pte.frame);
      f.maps++;
      return { present: true, frame: pte.frame, write: isPrivate ? false : pte.write };
    });
    return childIdx;
  }

  pread(page: number): string {
    const hit = this.cachePage(page);
    if (hit) return hit.data;
    return this.loadCache(page).frame.data;
  }

  pwrite(page: number, value: string) {
    const { frame } = this.loadCache(page);
    frame.data = value;
    frame.dirty = true;
  }

  msync(p: number, mode: "MS_SYNC" | "MS_ASYNC") {
    const proc = this.procs[p];
    if (!proc.vma || proc.vma.kind !== "shared") return;
    // 리눅스 2.6.19 부터 MS_ASYNC 는 사실상 no-op (msync(2))
    if (mode === "MS_ASYNC") return;
    for (const pte of proc.ptes) {
      if (!pte.present || !pte.frame) continue;
      const f = this.frame(pte.frame);
      if (f.kind === "cache" && f.filePage !== null && f.dirty) {
        this.disk[f.filePage] = f.data;
        f.dirty = false;
      }
    }
  }

  munmap(p: number) {
    const proc = this.procs[p];
    for (const pte of proc.ptes) {
      if (pte.present && pte.frame) this.unref(pte.frame);
    }
    proc.vma = null;
    proc.ptes = [];
  }

  /** /proc/<pid>/smaps 항목 계산 (4 kB 페이지 기준, filesystems/proc.html) */
  smaps(p: number): SmapsSummary {
    const proc = this.procs[p];
    const out: SmapsSummary = {
      sizeKb: proc.vma ? proc.ptes.length * 4 : 0,
      rssKb: 0,
      pssKb: 0,
      sharedCleanKb: 0,
      sharedDirtyKb: 0,
      privateCleanKb: 0,
      privateDirtyKb: 0,
      anonymousKb: 0,
    };
    if (!proc.vma) return out;
    for (const pte of proc.ptes) {
      if (!pte.present || !pte.frame) continue;
      const f = this.frame(pte.frame);
      if (f.kind === "zero") continue;
      out.rssKb += 4;
      out.pssKb += 4 / Math.max(1, f.maps);
      if (f.kind === "anon") out.anonymousKb += 4;
      if (f.maps > 1) {
        if (f.dirty) out.sharedDirtyKb += 4;
        else out.sharedCleanKb += 4;
      } else {
        if (f.dirty) out.privateDirtyKb += 4;
        else out.privateCleanKb += 4;
      }
    }
    return out;
  }
}

/** 여러 프로세스가 공유 라이브러리와 개인 힙을 가질 때 RSS 합 vs 실제 RAM vs PSS 합 계산 */
export function computePssComparison(procs: number, sharedKb: number, privatePerProcKb: number) {
  const rssEach = sharedKb + privatePerProcKb;
  const pssEach = sharedKb / procs + privatePerProcKb;
  const sumRss = rssEach * procs;
  const actualRam = sharedKb + privatePerProcKb * procs;
  const sumPss = pssEach * procs;
  return { rssEach, pssEach, sumRss, actualRam, sumPss };
}
