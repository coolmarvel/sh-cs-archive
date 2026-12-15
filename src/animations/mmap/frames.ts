// 메모리 매핑 장면의 엔진 (OS-017). 프로세스의 매핑 영역 VMA 와 페이지 표 칸, 물리 프레임(페이지 캐시, 익명, 0 페이지), 디스크의 파일을
// 작은 입력으로 모형화하고, 리눅스가 하는 순서대로 돌린다: mmap 은 영역만 만들고, 첫 접근의 페이지 부재가 프레임을 정한다.
// 파일 페이지가 캐시에 없으면 디스크를 읽는 큰 부재, 있으면 작은 부재. MAP_SHARED 는 캐시의 페이지를 그대로 매핑하고
// 처음 쓸 때 부재로 더럽힘을 알아챈다(write-notify). MAP_PRIVATE 와 fork 뒤의 익명 페이지는 읽기 전용으로 두었다가
// 쓰면 복사하고(쓰기 시 복사), 그 페이지를 혼자 매핑하고 있으면 복사 없이 다시 쓴다(mm/memory.c 의 do_wp_page).
// 이웃 페이지를 미리 읽는 readahead 와 함께 매핑하는 fault-around 는 장면을 단순하게 하려고 모형에서 뺐다(레슨의 실험 절이 다룬다).
// 자바로 치면 Kernel 클래스가 시스템 호출과 메모리 접근을 메서드로 받고, 사건마다 상태 사진을 찍어 프레임을 만든다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["shared", "private", "fork"] as const;
export type MmapScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<MmapScenario, string>> = {
  ko: { shared: "MAP_SHARED 파일", private: "MAP_PRIVATE 파일", fork: "익명 매핑과 fork" },
  en: { shared: "MAP_SHARED file", private: "MAP_PRIVATE file", fork: "Anonymous and fork" },
};

/** 매핑 한 개의 페이지 수와 파일 이름 */
export const PAGES = 2;
export const FILE_NAME = "data.bin";
export const PAGE_SIZE = 4096;

export type FrameKind = "free" | "cache" | "anon" | "zero";

export interface FrameView {
  /** F0, F1, F2, 0 페이지는 Z */
  id: string;
  kind: FrameKind;
  /** 페이지 캐시 페이지면 파일의 페이지 번호 */
  filePage: number | null;
  /** 페이지에 든 글자 (한 글자로 내용을 대신한다) */
  data: string;
  /** 페이지 캐시 페이지가 디스크와 다르면 true */
  dirty: boolean;
  /** 이 프레임을 가리키는 페이지 표 칸 수 */
  maps: number;
}

export interface Pte {
  present: boolean;
  frame: string | null;
  /** 쓰기 허용. 꺼져 있으면 쓰기가 부재를 낸다 (읽기 전용, 쓰기 시 복사, 더럽힘 추적) */
  write: boolean;
}

export type VmaKind = "shared" | "private" | "anon";

export interface VmaView {
  kind: VmaKind;
  /** /proc/pid/maps 의 권한 칸: rw-s 는 공유, rw-p 는 개인(쓰기 시 복사) */
  perms: string;
  file: string | null;
}

export interface ProcView {
  pid: number;
  role: "proc" | "parent" | "child";
  vma: VmaView | null;
  ptes: Pte[];
  minor: number;
  major: number;
}

export type Event =
  | "start"
  | "mmap"
  | "major"
  | "minor"
  | "alloc"
  | "hit"
  | "notify"
  | "cow"
  | "reuse"
  | "pread"
  | "msync"
  | "munmap"
  | "fork";

export interface MmapState {
  scenario: MmapScenario;
  procs: ProcView[];
  frames: FrameView[];
  /** 디스크의 파일 페이지 내용. 익명 시나리오는 빈 배열 */
  disk: string[];
  /** 이번 단계의 호출이나 접근 (C 코드 한 줄) */
  op: { proc: number; code: string } | null;
  event: Event;
  /** 이번 단계에 접근한 페이지 */
  focus: { proc: number; page: number } | null;
  /** 읽은 값이나 pread 가 돌려준 값 */
  result: string | null;
  /** 이번 단계에 바뀐 것: pte<프로세스>.<페이지>, vma<프로세스>, proc<프로세스>, frame:<id>, disk<페이지>, minor<프로세스>, major<프로세스> */
  changed: string[];
}

type Captions = Record<Locale, string>;

/** 시험이 경계 사례를 직접 돌릴 수 있게 내보낸다 */
export class Kernel {
  procs: ProcView[] = [];
  frames: FrameView[];
  disk: string[];
  private changed = new Set<string>();

  constructor(disk: string[], frameCount: number, withZero: boolean) {
    this.disk = [...disk];
    this.frames = [];
    if (withZero)
      this.frames.push({ id: "Z", kind: "zero", filePage: null, data: "0", dirty: false, maps: 0 });
    for (let i = 0; i < frameCount; i++)
      this.frames.push({
        id: `F${i}`,
        kind: "free",
        filePage: null,
        data: "",
        dirty: false,
        maps: 0,
      });
  }

  mark(key: string) {
    this.changed.add(key);
  }
  takeChanged(): string[] {
    const out = [...this.changed];
    this.changed.clear();
    return out;
  }

  frame(id: string): FrameView {
    const f = this.frames.find((x) => x.id === id);
    if (!f) throw new Error(`no frame ${id}`);
    return f;
  }

  private alloc(): FrameView {
    const f = this.frames.find((x) => x.kind === "free");
    if (!f) throw new Error("out of frames");
    return f;
  }

  cachePage(page: number): FrameView | null {
    return this.frames.find((f) => f.kind === "cache" && f.filePage === page) ?? null;
  }

  /** 파일 페이지를 캐시에 올린다. 이미 있으면 그대로 (major 는 디스크를 읽었는지) */
  loadCache(page: number): { frame: FrameView; major: boolean } {
    const hit = this.cachePage(page);
    if (hit) return { frame: hit, major: false };
    const f = this.alloc();
    f.kind = "cache";
    f.filePage = page;
    f.data = this.disk[page];
    f.dirty = false;
    this.mark(`frame:${f.id}`);
    return { frame: f, major: true };
  }

  addProc(pid: number, role: ProcView["role"]): number {
    this.procs.push({ pid, role, vma: null, ptes: [], minor: 0, major: 0 });
    return this.procs.length - 1;
  }

  mmap(p: number, kind: VmaKind) {
    const proc = this.procs[p];
    proc.vma = {
      kind,
      perms: kind === "shared" ? "rw-s" : "rw-p",
      file: kind === "anon" ? null : FILE_NAME,
    };
    proc.ptes = Array.from({ length: PAGES }, () => ({
      present: false,
      frame: null,
      write: false,
    }));
    this.mark(`vma${p}`);
  }

  private setPte(p: number, page: number, frame: FrameView, write: boolean) {
    const pte = this.procs[p].ptes[page];
    if (pte.frame !== frame.id) {
      if (pte.frame) this.unref(pte.frame);
      frame.maps++;
      this.mark(`frame:${frame.id}`);
    }
    pte.present = true;
    pte.frame = frame.id;
    pte.write = write;
    this.mark(`pte${p}.${page}`);
  }

  private unref(id: string) {
    const f = this.frame(id);
    f.maps--;
    this.mark(`frame:${id}`);
    // 익명 페이지는 아무도 가리키지 않으면 풀린다. 캐시 페이지는 남는다 (나중에 회수)
    if (f.maps === 0 && f.kind === "anon") {
      f.kind = "free";
      f.data = "";
    }
  }

  private fault(p: number, major: boolean) {
    const proc = this.procs[p];
    if (major) {
      proc.major++;
      this.mark(`major${p}`);
    } else {
      proc.minor++;
      this.mark(`minor${p}`);
    }
  }

  /** 메모리 접근. 무슨 일이 났는지 돌려준다 */
  access(p: number, page: number, write: boolean, value?: string): { event: Event; read: string } {
    const proc = this.procs[p];
    const vma = proc.vma;
    if (!vma) throw new Error("SIGSEGV");
    const pte = proc.ptes[page];
    let event: Event;
    if (!pte.present) {
      // 페이지 부재: 표 칸이 비어 있다
      if (vma.kind === "anon") {
        if (!write) {
          // 읽기는 0 으로 찬 특별한 페이지를 읽기 전용으로 (커널 문서 Anonymous Memory)
          this.setPte(p, page, this.frame("Z"), false);
          event = "minor";
        } else {
          // 쓰기는 0 으로 채운 새 페이지를 쓰기 허용으로
          const f = this.alloc();
          f.kind = "anon";
          f.data = "0";
          this.setPte(p, page, f, true);
          event = "alloc";
        }
        this.fault(p, false);
      } else {
        const { frame, major } = this.loadCache(page);
        this.fault(p, major);
        event = major ? "major" : "minor";
        if (vma.kind === "shared") {
          // 공유: 캐시의 페이지를 그대로. 읽기로 들어오면 처음엔 읽기 전용(더럽힘 추적), 쓰기로 들어오면 바로 쓰기 허용
          this.setPte(p, page, frame, write);
        } else if (!write) {
          this.setPte(p, page, frame, false);
        } else {
          // 개인 매핑에 처음부터 쓰기: 캐시 페이지를 복사한 익명 페이지로
          const f = this.alloc();
          f.kind = "anon";
          f.data = frame.data;
          this.setPte(p, page, f, true);
        }
      }
    } else if (write && !pte.write) {
      // 쓰기 보호 부재 (do_wp_page)
      this.fault(p, false);
      const f = this.frame(pte.frame!);
      if (vma.kind === "shared") {
        pte.write = true;
        this.mark(`pte${p}.${page}`);
        event = "notify";
      } else if (f.kind === "zero") {
        // 0 페이지에 쓰기: 복사할 내용이 없어 0 으로 채운 새 페이지를 준다 (wp_page_copy 의 pfn_is_zero)
        const fresh = this.alloc();
        fresh.kind = "anon";
        fresh.data = "0";
        this.setPte(p, page, fresh, true);
        event = "alloc";
      } else if (f.kind === "anon" && f.maps === 1) {
        // 혼자 매핑한 익명 페이지: 복사하지 않고 다시 쓴다
        pte.write = true;
        this.mark(`pte${p}.${page}`);
        event = "reuse";
      } else {
        const copy = this.alloc();
        copy.kind = "anon";
        copy.data = f.data;
        this.setPte(p, page, copy, true);
        event = "cow";
      }
    } else {
      event = "hit";
    }
    const f = this.frame(pte.frame!);
    if (write && value !== undefined) {
      f.data = value;
      if (f.kind === "cache") f.dirty = true;
      this.mark(`frame:${f.id}`);
    }
    return { event, read: f.data };
  }

  /** read(2)/pread(2): 페이지 캐시를 거쳐 읽는다 */
  pread(page: number): string {
    return this.loadCache(page).frame.data;
  }

  msync(p: number) {
    const proc = this.procs[p];
    if (proc.vma?.kind !== "shared") return;
    for (const pte of proc.ptes) {
      if (!pte.present) continue;
      const f = this.frame(pte.frame!);
      if (f.kind === "cache" && f.dirty) {
        this.disk[f.filePage!] = f.data;
        f.dirty = false;
        this.mark(`frame:${f.id}`);
        this.mark(`disk${f.filePage}`);
      }
    }
  }

  munmap(p: number) {
    const proc = this.procs[p];
    proc.ptes.forEach((pte) => {
      if (pte.present) this.unref(pte.frame!);
    });
    proc.vma = null;
    proc.ptes = [];
    this.mark(`vma${p}`);
  }

  /** fork: 영역과 페이지 표를 복사하고, 개인 매핑의 페이지는 양쪽 모두 쓰기를 막는다 */
  fork(p: number, pid: number): number {
    const parent = this.procs[p];
    const c = this.addProc(pid, "child");
    const child = this.procs[c];
    child.vma = parent.vma ? { ...parent.vma } : null;
    child.ptes = parent.ptes.map((pte) => ({ ...pte }));
    parent.ptes.forEach((pte, i) => {
      if (!pte.present) return;
      this.frame(pte.frame!).maps++;
      this.mark(`frame:${pte.frame}`);
      if (parent.vma?.kind !== "shared") {
        pte.write = false;
        child.ptes[i].write = false;
        this.mark(`pte${p}.${i}`);
      }
      this.mark(`pte${c}.${i}`);
    });
    this.mark(`proc${c}`);
    this.mark(`vma${c}`);
    return c;
  }

  snapshot(): Pick<MmapState, "procs" | "frames" | "disk"> {
    return structuredClone({ procs: this.procs, frames: this.frames, disk: this.disk });
  }
}

interface Ctx {
  scenario: MmapScenario;
  locale: Locale;
  k: Kernel;
  frames: Frame<MmapState>[];
}

function push(
  ctx: Ctx,
  caption: Captions,
  extra: Pick<MmapState, "op" | "event" | "focus" | "result">,
) {
  const changed = ctx.k.takeChanged();
  ctx.frames.push({
    state: { scenario: ctx.scenario, ...ctx.k.snapshot(), ...extra, changed },
    caption: caption[ctx.locale],
  });
}

const q = (s: string) => `'${s}'`;

const MMAP_CALL: Record<VmaKind, string> = {
  shared: "p = mmap(NULL, 8192, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0)",
  private: "p = mmap(NULL, 8192, PROT_READ | PROT_WRITE, MAP_PRIVATE, fd, 0)",
  anon: "p = mmap(NULL, 8192, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0)",
};

function sharedScenario(ctx: Ctx) {
  const k = ctx.k;
  const p = k.addProc(100, "proc");
  push(
    ctx,
    {
      ko: `파일 ${FILE_NAME} 은 4096 바이트 페이지 둘로, 0번 페이지는 A, 1번 페이지는 B 로 차 있습니다. 페이지 캐시에는 아직 이 파일의 페이지가 없습니다. 아래 실험처럼 캐시에서 내보낸 상태입니다.`,
      en: `The file ${FILE_NAME} has two 4096-byte pages: page 0 holds A and page 1 holds B. None of its pages are in the page cache yet (dropped, as in the experiment).`,
    },
    { op: null, event: "start", focus: null, result: null },
  );
  k.mmap(p, "shared");
  push(
    ctx,
    {
      ko: "mmap 은 8192 바이트짜리 가상 주소 영역, 곧 VMA 를 만들고 그 시작 주소를 돌려줄 뿐 페이지는 하나도 올리지 않습니다. 페이지 표의 두 칸은 비어 있고, maps 에는 공유 매핑이라 rw-s 로 보입니다.",
      en: "mmap creates an 8192-byte virtual address area (a VMA) and returns its start address, but it loads no page. Both page table entries are empty, and /proc/pid/maps shows the shared mapping as rw-s.",
    },
    { op: { proc: p, code: MMAP_CALL.shared }, event: "mmap", focus: null, result: null },
  );
  let r = k.access(p, 0, false);
  push(
    ctx,
    {
      ko: `p[0] 을 처음 읽자 표 칸이 비어 있어 페이지 부재가 납니다. 0번 페이지가 페이지 캐시에 없으므로 커널이 디스크에서 읽어 F0 에 올리는 큰 부재입니다. 표 칸은 캐시의 F0 을 가리키되 아직 읽기 전용입니다. 읽은 값은 ${q(r.read)} 입니다.`,
      en: `The first read of p[0] finds an empty entry: a page fault. Page 0 is not in the page cache, so the kernel reads it from disk into F0, a major fault. The entry points at the cached F0 but is read-only for now. The value read is ${q(r.read)}.`,
    },
    {
      op: { proc: p, code: "c = p[0]" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: r.read,
    },
  );
  r = k.access(p, 0, false);
  push(
    ctx,
    {
      ko: `다시 읽으면 표 칸이 차 있어 부재 없이 CPU 가 바로 F0 을 읽습니다. 값은 ${q(r.read)} 입니다.`,
      en: `Reading again finds a filled entry, so the CPU reads F0 directly with no fault. The value is ${q(r.read)}.`,
    },
    {
      op: { proc: p, code: "c = p[0]" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: r.read,
    },
  );
  r = k.access(p, 0, true, "X");
  push(
    ctx,
    {
      ko: "p[0] 에 X 를 쓰면 읽기 전용 칸이라 부재가 한 번 더 납니다. 디스크를 읽지 않는 작은 부재입니다. 공유 매핑이라 복사하지 않고 칸에 쓰기를 허용하며, 커널은 이 부재로 F0 이 더러워졌다는 것, 곧 디스크와 달라졌다는 것을 압니다. 디스크의 0번 페이지는 아직 A 입니다.",
      en: "Writing X to p[0] hits a read-only entry, so one more fault happens: a minor fault that reads nothing from disk. Because the mapping is shared, nothing is copied; the entry becomes writable, and through this fault the kernel learns that F0 is now dirty (different from disk). Page 0 on disk is still A.",
    },
    {
      op: { proc: p, code: "p[0] = 'X'" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: null,
    },
  );
  const read = k.pread(0);
  push(
    ctx,
    {
      ko: `read 나 pread 로 같은 파일을 읽어도 페이지 캐시를 거치므로 msync 전인데도 ${q(read)} 를 봅니다. 디스크가 아니라 같은 F0 을 읽기 때문입니다.`,
      en: `Reading the same file with read or pread also goes through the page cache, so it sees ${q(read)} even before msync: it reads the same F0, not the disk.`,
    },
    { op: { proc: p, code: "pread(fd, &c, 1, 0)" }, event: "pread", focus: null, result: read },
  );
  k.msync(p);
  push(
    ctx,
    {
      ko: "msync(MS_SYNC) 는 이 영역의 더러운 페이지를 파일에 쓰고 끝날 때까지 기다립니다. 디스크의 0번 페이지가 X 가 되고 F0 은 깨끗해집니다. msync 를 부르지 않아도 커널이 언젠가 쓰지만, 언제인지는 보장하지 않습니다.",
      en: "msync(MS_SYNC) writes this area's dirty pages to the file and waits for completion. Page 0 on disk becomes X and F0 is clean again. Without msync the kernel still writes it eventually, but with no guarantee of when.",
    },
    { op: { proc: p, code: "msync(p, 8192, MS_SYNC)" }, event: "msync", focus: null, result: null },
  );
  k.munmap(p);
  push(
    ctx,
    {
      ko: "munmap 은 영역과 표 칸을 지웁니다. 이 뒤에 p 를 건드리면 SIGSEGV 입니다. F0 은 페이지 캐시에 남아, 다음에 누가 이 파일을 읽거나 매핑하면 디스크 없이 작은 부재로 끝납니다.",
      en: "munmap removes the area and its entries; touching p afterwards raises SIGSEGV. F0 stays in the page cache, so the next read or mapping of this file is served without disk, with only a minor fault.",
    },
    { op: { proc: p, code: "munmap(p, 8192)" }, event: "munmap", focus: null, result: null },
  );
}

function privateScenario(ctx: Ctx) {
  const k = ctx.k;
  const p = k.addProc(100, "proc");
  k.loadCache(0);
  k.takeChanged();
  push(
    ctx,
    {
      ko: `파일 ${FILE_NAME} 의 0번 페이지 A 는 앞선 read 로 이미 페이지 캐시의 F0 에 있고, 1번 페이지 B 는 디스크에만 있습니다.`,
      en: `Page 0 of ${FILE_NAME} (A) is already in the page cache as F0 from an earlier read; page 1 (B) is only on disk.`,
    },
    { op: null, event: "start", focus: null, result: null },
  );
  k.mmap(p, "private");
  push(
    ctx,
    {
      ko: "MAP_PRIVATE 로 매핑합니다. 영역만 생기고 표 칸은 비어 있으며, maps 의 권한은 개인(쓰기 시 복사) 매핑이라 rw-p 입니다.",
      en: "Map it with MAP_PRIVATE. Only the area appears and the entries are empty; the maps permission is rw-p, a private (copy-on-write) mapping.",
    },
    { op: { proc: p, code: MMAP_CALL.private }, event: "mmap", focus: null, result: null },
  );
  let r = k.access(p, 0, false);
  push(
    ctx,
    {
      ko: `p[0] 을 읽으면 부재가 나지만 0번 페이지가 이미 캐시에 있어 디스크를 읽지 않는 작은 부재입니다. 개인 매핑도 읽는 동안은 캐시의 F0 을 그대로, 읽기 전용으로 가리킵니다. 값은 ${q(r.read)} 입니다.`,
      en: `Reading p[0] faults, but page 0 is already cached, so it is a minor fault with no disk read. Even a private mapping points at the cached F0 itself while it only reads, read-only. The value is ${q(r.read)}.`,
    },
    {
      op: { proc: p, code: "c = p[0]" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: r.read,
    },
  );
  r = k.access(p, 0, true, "Y");
  push(
    ctx,
    {
      ko: "p[0] 에 Y 를 쓰면 쓰기 보호 부재가 납니다. 개인 매핑이므로 커널은 빈 프레임 F1 에 F0 을 복사하고, 표 칸을 F1 로 바꿔 쓰기를 허용한 뒤 그곳에 Y 를 씁니다. F1 은 파일과 상관없는 익명 페이지이고, 캐시의 F0 과 디스크는 A 그대로입니다.",
      en: "Writing Y to p[0] causes a write-protect fault. The mapping is private, so the kernel copies F0 into the free frame F1, points the entry at F1 with write permission, and the Y lands there. F1 is an anonymous page unrelated to the file; the cached F0 and the disk still hold A.",
    },
    {
      op: { proc: p, code: "p[0] = 'Y'" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: null,
    },
  );
  r = k.access(p, 0, true, "Y");
  push(
    ctx,
    {
      ko: "한 번 복사한 뒤로는 자기 페이지라 다시 써도 부재가 없습니다.",
      en: "After the copy the page is its own, so writing again causes no fault.",
    },
    {
      op: { proc: p, code: "p[1] = 'Y'" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: null,
    },
  );
  const read = k.pread(0);
  push(
    ctx,
    {
      ko: `pread 로 파일을 읽으면 캐시의 F0 에서 ${q(read)} 를 받습니다. 개인 매핑에 쓴 내용은 파일로도, 같은 파일을 매핑한 다른 프로세스로도 가지 않습니다.`,
      en: `pread on the file gets ${q(read)} from the cached F0. Writes to a private mapping reach neither the file nor other processes that map it.`,
    },
    { op: { proc: p, code: "pread(fd, &c, 1, 0)" }, event: "pread", focus: null, result: read },
  );
  r = k.access(p, 1, false);
  push(
    ctx,
    {
      ko: `처음 읽는 p[4096] 은 1번 페이지입니다. 캐시에 없어 디스크에서 F2 로 읽어 오는 큰 부재이고, 표 칸은 F2 를 읽기 전용으로 가리킵니다. 값은 ${q(r.read)} 입니다.`,
      en: `p[4096] is in page 1, read for the first time. It is not cached, so the kernel reads it from disk into F2, a major fault, and the entry points at F2 read-only. The value is ${q(r.read)}.`,
    },
    {
      op: { proc: p, code: "c = p[4096]" },
      event: r.event,
      focus: { proc: p, page: 1 },
      result: r.read,
    },
  );
  k.munmap(p);
  push(
    ctx,
    {
      ko: "munmap 하면 복사본 F1 은 가리키는 칸이 없어 풀리고 Y 는 사라집니다. 캐시의 F0, F2 는 남고 파일은 처음 그대로입니다. 개인 매핑의 변경을 남기려면 직접 write 로 써야 합니다.",
      en: "After munmap nothing points at the copy F1, so it is freed and the Y is gone. The cached F0 and F2 remain and the file is unchanged. To keep a private mapping's changes, write them out yourself with write.",
    },
    { op: { proc: p, code: "munmap(p, 8192)" }, event: "munmap", focus: null, result: null },
  );
}

function forkScenario(ctx: Ctx) {
  const k = ctx.k;
  const p = k.addProc(100, "parent");
  push(
    ctx,
    {
      ko: "프로세스 100 하나만 있고 아직 매핑이 없습니다. Z 는 커널이 0 으로 채워 둔 특별한 페이지입니다.",
      en: "Only process 100 exists and it has no mapping yet. Z is a special page the kernel keeps filled with zeros.",
    },
    { op: null, event: "start", focus: null, result: null },
  );
  k.mmap(p, "anon");
  push(
    ctx,
    {
      ko: "MAP_ANONYMOUS 매핑은 파일 없이 0 으로 시작하는 메모리입니다. 힙과 스택도 이런 익명 매핑입니다. 영역만 생기고 표 칸은 비어 있습니다.",
      en: "A MAP_ANONYMOUS mapping is memory with no file behind it, starting as zeros; the heap and stack are anonymous mappings too. Only the area exists and the entries are empty.",
    },
    { op: { proc: p, code: MMAP_CALL.anon }, event: "mmap", focus: null, result: null },
  );
  let r = k.access(p, 0, false);
  push(
    ctx,
    {
      ko: `처음 읽으면 작은 부재가 나고, 커널은 새 프레임을 쓰지 않고 표 칸이 0 페이지 Z 를 읽기 전용으로 가리키게 합니다. 값은 ${q(r.read)} 입니다.`,
      en: `The first read takes a minor fault, and instead of using a new frame the kernel points the entry at the zero page Z, read-only. The value is ${q(r.read)}.`,
    },
    {
      op: { proc: p, code: "c = p[0]" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: r.read,
    },
  );
  r = k.access(p, 0, true, "P");
  push(
    ctx,
    {
      ko: "P 를 쓰면 다시 작은 부재가 나고, 이제야 빈 프레임 F0 을 0 으로 채워 이 프로세스의 페이지로 줍니다. 표 칸은 F0 을 쓰기 허용으로 가리키고 P 가 들어갑니다.",
      en: "Writing P takes another minor fault; only now does the kernel zero the free frame F0 and give it to the process. The entry points at F0 with write permission and P lands there.",
    },
    {
      op: { proc: p, code: "p[0] = 'P'" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: null,
    },
  );
  const c = k.fork(p, 101);
  push(
    ctx,
    {
      ko: "fork 는 자식 101 을 만들며 영역과 페이지 표를 복사할 뿐 F0 은 복사하지 않습니다. 두 표 칸이 모두 F0 을 가리키고(매핑 2), 개인 매핑이라 양쪽 모두 쓰기를 막아 둡니다.",
      en: "fork creates child 101 by copying the area and the page table, not F0. Both entries point at F0 (2 mappings), and because the mapping is private, writes are blocked on both sides.",
    },
    { op: { proc: p, code: "pid = fork()" }, event: "fork", focus: null, result: null },
  );
  r = k.access(c, 0, false);
  push(
    ctx,
    {
      ko: `자식이 p[0] 을 읽으면 복사해 온 표 칸이 이미 F0 을 가리키므로 부재 없이 ${q(r.read)} 를 읽습니다.`,
      en: `When the child reads p[0], its copied entry already points at F0, so it reads ${q(r.read)} with no fault.`,
    },
    {
      op: { proc: c, code: "c = p[0]" },
      event: r.event,
      focus: { proc: c, page: 0 },
      result: r.read,
    },
  );
  r = k.access(c, 0, true, "C");
  push(
    ctx,
    {
      ko: "자식이 C 를 쓰면 쓰기 보호 부재가 납니다. F0 을 둘이 함께 가리키므로 커널은 F0 을 빈 프레임 F1 에 복사해 자식의 표 칸을 F1 로 바꾸고 쓰기를 허용합니다. 부모의 p[0] 은 그대로 P 입니다.",
      en: "The child's write of C takes a write-protect fault. F0 is shared by two entries, so the kernel copies it into the free frame F1, repoints the child's entry at F1 and allows writes. The parent's p[0] is still P.",
    },
    {
      op: { proc: c, code: "p[0] = 'C'" },
      event: r.event,
      focus: { proc: c, page: 0 },
      result: null,
    },
  );
  r = k.access(p, 0, true, "Q");
  push(
    ctx,
    {
      ko: "부모가 Q 를 써도 쓰기 보호 부재가 나지만, 이제 F0 을 가리키는 칸은 부모 하나뿐입니다. 커널은 복사하지 않고 칸에 쓰기만 다시 허용합니다. 복사는 정말 둘이 나눠 쓰는 페이지에 처음 쓸 때만 일어납니다.",
      en: "The parent's write of Q also takes a write-protect fault, but now only the parent's entry points at F0. The kernel copies nothing and just allows writes again. A copy happens only on the first write to a page that is really shared.",
    },
    {
      op: { proc: p, code: "p[0] = 'Q'" },
      event: r.event,
      focus: { proc: p, page: 0 },
      result: null,
    },
  );
}

export function mmapFrames(scenario: MmapScenario, locale: Locale): Frame<MmapState>[] {
  const k = scenario === "fork" ? new Kernel([], 3, true) : new Kernel(["A", "B"], 3, false);
  const ctx: Ctx = { scenario, locale, k, frames: [] };
  if (scenario === "shared") sharedScenario(ctx);
  else if (scenario === "private") privateScenario(ctx);
  else forkScenario(ctx);
  return ctx.frames;
}

function pteToken(pte: Pte): string {
  return pte.present ? `${pte.frame}${pte.write ? "w" : "r"}` : "-";
}

function frameToken(f: FrameView): string {
  if (f.kind === "free") return `${f.id}:free`;
  if (f.kind === "zero") return `${f.id}:zero m${f.maps}`;
  const what = f.kind === "cache" ? `cache${f.filePage}` : "anon";
  return `${f.id}:${what} ${f.data}${f.dirty ? " dirty" : ""} m${f.maps}`;
}

/** SVG aria-label 과 e2e 가 쓰는 한 줄 상태 */
export function stateLine(s: MmapState): string {
  const op = s.op ? `${s.procs[s.op.proc].pid}: ${s.op.code}` : "none";
  const procs = s.procs
    .map(
      (p) =>
        `${p.pid}[${p.vma ? `${p.vma.perms} ${p.ptes.map(pteToken).join(" ")}` : "no mapping"}] minor ${p.minor} major ${p.major}`,
    )
    .join("; ");
  const result = s.result !== null ? ` = ${s.result}` : "";
  const disk = s.disk.length ? `; disk ${s.disk.join(" ")}` : "";
  return `${s.scenario} ${s.event}; ${op}${result}; ${procs}; ${s.frames.map(frameToken).join(", ")}${disk}`;
}
