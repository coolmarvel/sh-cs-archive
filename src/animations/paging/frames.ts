// 페이징과 주소 변환 장면의 엔진 (OS-015). 장난감 기계 하나가 가상 주소를 물리 주소로 바꾸는 과정을 한 단계씩 돌린다.
// 16비트 가상 주소 = 1단계 번호 4비트 + 2단계 번호 4비트 + 페이지 안 위치 8비트(256바이트 페이지). 16진수로 쓰면
// 0x2A7C 는 첫 자리 2 가 1단계 번호, 둘째 자리 A 가 2단계 번호, 끝 두 자리 7C 가 위치라 눈으로 나눌 수 있다.
// 표 한 칸은 x86-64 처럼 프레임 번호와 P, W, U, A, D 비트를 담고, 페이지 부재의 오류 코드도 x86 의 0, 1, 2번 비트를 따른다.
// TLB 는 4칸, PCID 표시를 달고 가장 오래 안 쓴 칸을 내보낸다. 자바로 치면 Machine 은 상태를 고치는 객체이고
// frames 는 단계마다 찍은 불변 스냅숏의 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["walk", "fault", "pcid", "flush"] as const;
export type PagingScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<PagingScenario, string>> = {
  ko: {
    walk: "TLB 와 표 걷기",
    fault: "페이지 부재",
    pcid: "PCID 로 교환",
    flush: "TLB 비우고 교환",
  },
  en: {
    walk: "TLB and walk",
    fault: "Page fault",
    pcid: "Switch with PCID",
    flush: "Switch with flush",
  },
};

export const PAGE_SHIFT = 8;
export const PAGE_SIZE = 1 << PAGE_SHIFT;
export const ENTRIES = 16;
export const TLB_SIZE = 4;

export const l1Index = (va: number) => (va >> 12) & 0xf;
export const l2Index = (va: number) => (va >> 8) & 0xf;
export const pageOffset = (va: number) => va & 0xff;
/** 가상 페이지 번호: 위 8비트 (16진 두 자리) */
export const vpnOf = (va: number) => va >> PAGE_SHIFT;

export const hex = (n: number, width: number) => n.toString(16).toUpperCase().padStart(width, "0");
export const addr = (n: number) => `0x${hex(n, 4)}`;
export const frameHex = (n: number) => `0x${hex(n, 2)}`;

export interface Pte {
  /** 2단계 칸은 데이터 프레임, 1단계 칸은 2단계 표가 있는 프레임 */
  frame: number;
  present: boolean;
  writable: boolean;
  user: boolean;
  /** CPU 가 읽거나 쓸 때 켠다 */
  accessed: boolean;
  /** CPU 가 쓸 때 켠다 (2단계 칸만) */
  dirty: boolean;
}

export interface PageTable {
  /** 이 표가 놓인 물리 프레임 */
  frame: number;
  level: 1 | 2;
  /** 16칸. null 은 모든 비트가 0 인 칸 (P 도 0) */
  entries: (Pte | null)[];
}

/** /proc/pid/maps 한 줄처럼: 시작, 끝(끝은 포함하지 않음), 권한, 이름 */
export interface Vma {
  start: number;
  end: number;
  perms: "r-xp" | "rw-p";
  name: string;
}

export interface TlbEntry {
  pcid: number;
  vpn: number;
  frame: number;
  writable: boolean;
  dirty: boolean;
}

export type Op = "read" | "write";
export type ProcName = "A" | "B";
export type Stage =
  "idle" | "tlb-hit" | "tlb-miss" | "walk" | "done" | "fault" | "kernel" | "segv" | "switch";

/** 표 걷기에서 지금 읽는 칸 */
export interface Look {
  level: 1 | 2;
  table: number;
  index: number;
  /** false 면 이 칸에서 부재나 보호 위반이 났다 */
  ok: boolean;
}

/** 페이지 부재 오류 코드의 0, 1, 2번 비트 */
export interface FaultCode {
  /** 0번 비트: false 는 페이지 없음, true 는 보호 위반 */
  protection: boolean;
  /** 1번 비트: 쓰기 접근 */
  write: boolean;
  /** 2번 비트: 사용자 모드 접근 */
  user: boolean;
}

export const faultCodeValue = (f: FaultCode) =>
  (f.protection ? 1 : 0) | (f.write ? 2 : 0) | (f.user ? 4 : 0);

export interface Counts {
  hits: number;
  misses: number;
  /** 표 걷기에서 읽은 표 칸 수 (메모리 읽기) */
  tableReads: number;
  faults: number;
}

export interface PagingState {
  scenario: PagingScenario;
  proc: ProcName;
  /** CR3 에 쓴 PCID. PCID 를 쓰지 않으면 0 */
  pcid: number;
  /** CR3: 지금 프로세스의 1단계 표가 있는 프레임 */
  cr3: number;
  access: { op: Op; va: number } | null;
  stage: Stage;
  look: Look | null;
  /** 이번 접근의 물리 주소 */
  pa: number | null;
  tlb: TlbEntry[];
  /** 지금 프로세스의 1단계 표 */
  l1: PageTable;
  /** 이번 접근의 2단계 표 (1단계 칸이 비어 있으면 null) */
  l2: PageTable | null;
  vmas: Vma[];
  fault: FaultCode | null;
  signal: "SIGSEGV" | null;
  /** 지금 프로세스의 상주 데이터 페이지 수 (표가 든 프레임은 세지 않음) */
  rss: number;
  counts: Counts;
  /** 이번 단계에 바뀐 것: tlb<i>, l1-<i>, l2-<i>, cr3, pa, rss, fault, vma<i>, signal */
  changed: string[];
}

interface Process {
  name: ProcName;
  pcid: number;
  cr3: number;
  vmas: Vma[];
}

type Captions = Record<Locale, string>;

const pte = (frame: number, flags: string): Pte => ({
  frame,
  present: flags.includes("P"),
  writable: flags.includes("W"),
  user: flags.includes("U"),
  accessed: flags.includes("A"),
  dirty: flags.includes("D"),
});

function table(frame: number, level: 1 | 2, filled: Record<number, Pte>): PageTable {
  return {
    frame,
    level,
    entries: Array.from({ length: ENTRIES }, (_, i) => filled[i] ?? null),
  };
}

/** 프로세스 A: 코드 1000-2000, 데이터 2000-3000, 힙 4000-8000 (자바 힙처럼 크게 잡고 앞 페이지만 씀) */
const A_VMAS: Vma[] = [
  { start: 0x1000, end: 0x2000, perms: "r-xp", name: "code" },
  { start: 0x2000, end: 0x3000, perms: "rw-p", name: "data" },
  { start: 0x4000, end: 0x8000, perms: "rw-p", name: "[heap]" },
];
const B_VMAS: Vma[] = [
  { start: 0x1000, end: 0x2000, perms: "r-xp", name: "code" },
  { start: 0x2000, end: 0x3000, perms: "rw-p", name: "data" },
];

function initialTables(): Map<number, PageTable> {
  const t = new Map<number, PageTable>();
  // A: 1단계 표는 프레임 0x01, 2단계 표는 0x02(코드), 0x03(데이터), 0x04(힙 앞 4 KiB)
  t.set(0x01, table(0x01, 1, { 1: pte(0x02, "PWUA"), 2: pte(0x03, "PWU"), 4: pte(0x04, "PWUA") }));
  t.set(0x02, table(0x02, 2, { 0: pte(0x20, "PUA"), 1: pte(0x21, "PUA") }));
  t.set(0x03, table(0x03, 2, { 0xa: pte(0x3f, "PWU"), 0xb: pte(0x41, "PWU") }));
  t.set(0x04, table(0x04, 2, { 0: pte(0x50, "PWUAD") }));
  // B: 1단계 표 0x09, 2단계 표 0x0A(데이터). 같은 가상 주소 0x2A00 이 다른 프레임 0x61 로 간다
  t.set(0x09, table(0x09, 1, { 1: pte(0x0b, "PWUA"), 2: pte(0x0a, "PWUA") }));
  t.set(0x0a, table(0x0a, 2, { 0xa: pte(0x61, "PWUA") }));
  t.set(0x0b, table(0x0b, 2, { 0: pte(0x30, "PUA") }));
  return t;
}

const clone = <T>(v: T): T => structuredClone(v);

const T = {
  startWalk: {
    ko: "프로세스 A 가 돌고 있습니다. CR3 는 1단계 표가 있는 프레임 0x01 을 가리키고 TLB 는 비어 있습니다. 가상 주소의 16진 첫 자리는 1단계 번호, 둘째 자리는 2단계 번호, 끝 두 자리는 페이지 안 위치입니다.",
    en: "Process A is running. CR3 points at frame 0x01, which holds the level 1 table, and the TLB is empty. In a virtual address the first hex digit is the level 1 index, the second is the level 2 index and the last two are the offset within the page.",
  },
  startFault: {
    ko: "프로세스 A 의 힙은 4000-8000 으로 크게 잡혀 있지만 실제로 프레임이 붙은 것은 첫 페이지 0x40 뿐입니다. 상주 페이지는 코드 둘, 데이터 둘, 힙 하나로 5개입니다.",
    en: "Process A's heap is reserved as 4000-8000, but only its first page 0x40 has a frame. Five pages are resident: two code, two data and one heap page.",
  },
  startSwitch: {
    ko: "프로세스 A 가 PCID 1 로 돌고 있고, 조금 전에 0x2A7C 를 읽어 TLB 에 0x2A 의 번역이 PCID 1 표시를 달고 들어 있습니다. 프로세스 B 도 같은 가상 주소 0x2A00 을 쓰지만 B 의 표는 이 페이지를 프레임 0x61 에 둡니다.",
    en: "Process A is running with PCID 1 and read 0x2A7C a moment ago, so the TLB holds the translation for 0x2A tagged PCID 1. Process B uses the same virtual address 0x2A00, but B's tables put that page in frame 0x61.",
  },
  startFlush: {
    ko: "같은 두 프로세스지만 이번에는 PCID 를 쓰지 않습니다. 모든 TLB 항목의 PCID 는 0 이고, 조금 전에 A 가 0x2A7C 를 읽어 0x2A 의 번역이 들어 있습니다.",
    en: "The same two processes, but this time without PCID. Every TLB entry has PCID 0, and A read 0x2A7C a moment ago, so the translation for 0x2A is in the TLB.",
  },
};

const opWord = (op: Op, locale: Locale) =>
  locale === "ko" ? (op === "read" ? "읽습니다" : "씁니다") : op === "read" ? "reads" : "writes";
/** 한국어에서 주소 뒤 조사가 읽는 법에 따라 달라지지 않도록 "에서 읽습니다", "에 씁니다" 로 쓴다 */
const atAddr = (op: Op) => (op === "read" ? "에서 읽습니다" : "에 씁니다");

class Machine {
  frames: Frame<PagingState>[] = [];
  private tables = initialTables();
  private procs: Record<ProcName, Process>;
  private cur: Process;
  private pcidOn: boolean;
  private nextFrame = 0x52;
  private s: PagingState;
  /** TLB 칸마다 마지막으로 쓴 순번 (가장 오래 안 쓴 칸을 내보낸다) */
  private lru: number[] = [];
  private tick = 0;

  constructor(
    scenario: PagingScenario,
    private locale: Locale,
  ) {
    this.pcidOn = scenario !== "flush";
    this.procs = {
      A: { name: "A", pcid: this.pcidOn ? 1 : 0, cr3: 0x01, vmas: A_VMAS },
      B: { name: "B", pcid: this.pcidOn ? 2 : 0, cr3: 0x09, vmas: B_VMAS },
    };
    this.cur = this.procs.A;
    this.s = {
      scenario,
      proc: "A",
      pcid: this.cur.pcid,
      cr3: this.cur.cr3,
      access: null,
      stage: "idle",
      look: null,
      pa: null,
      tlb: [],
      l1: clone(this.tables.get(0x01)!),
      l2: null,
      vmas: clone(A_VMAS),
      fault: null,
      signal: null,
      rss: this.residentPages(this.cur),
      counts: { hits: 0, misses: 0, tableReads: 0, faults: 0 },
      changed: [],
    };
  }

  private residentPages(p: Process): number {
    let n = 0;
    for (const e of this.tables.get(p.cr3)!.entries) {
      if (!e?.present) continue;
      n += this.tables.get(e.frame)!.entries.filter((x) => x?.present).length;
    }
    return n;
  }

  private sync(va: number | null) {
    this.s.l1 = clone(this.tables.get(this.cur.cr3)!);
    if (va === null) return;
    const e = this.s.l1.entries[l1Index(va)];
    this.s.l2 = e?.present ? clone(this.tables.get(e.frame)!) : null;
  }

  push(caption: Captions, changed: string[]) {
    this.s.changed = changed;
    this.frames.push({ caption: caption[this.locale], state: clone(this.s) });
  }

  /** 시작 상태에 TLB 항목을 미리 넣는다 (교환 시나리오: A 가 조금 전에 읽은 페이지) */
  preload(va: number) {
    const e1 = this.tables.get(this.cur.cr3)!.entries[l1Index(va)]!;
    const e = this.tables.get(e1.frame)!.entries[l2Index(va)]!;
    e1.accessed = true;
    e.accessed = true;
    this.fill(va, e);
    this.sync(null);
  }

  start(caption: Captions) {
    this.push(caption, []);
  }

  private fill(va: number, e: Pte): number {
    const entry: TlbEntry = {
      pcid: this.s.pcid,
      vpn: vpnOf(va),
      frame: e.frame,
      writable: e.writable,
      dirty: e.dirty,
    };
    let i = this.s.tlb.length;
    if (i >= TLB_SIZE) {
      i = this.lru.indexOf(Math.min(...this.lru));
      this.s.tlb[i] = entry;
    } else this.s.tlb.push(entry);
    this.lru[i] = ++this.tick;
    return i;
  }

  /** 명령 하나: TLB 를 찾고, 없으면 표를 걷고, 부재면 커널이 고친 뒤 다시 한다 */
  access(op: Op, va: number, retry = false) {
    const vpn = vpnOf(va);
    const ins = `${op} ${addr(va)}`;
    this.s.access = { op, va };
    this.s.pa = null;
    this.s.fault = null;
    this.s.look = null;
    this.sync(va);
    const hit = this.s.tlb.findIndex((t) => t.vpn === vpn && t.pcid === this.s.pcid);
    if (hit >= 0 && (op === "read" || this.s.tlb[hit].writable)) {
      const t = this.s.tlb[hit];
      if (op === "write" && !t.dirty) {
        // TLB 항목의 D 가 꺼져 있으면 CPU 가 표 칸의 D 도 켠다
        t.dirty = true;
        const e1 = this.tables.get(this.cur.cr3)!.entries[l1Index(va)]!;
        this.tables.get(e1.frame)!.entries[l2Index(va)]!.dirty = true;
        this.sync(va);
      }
      this.lru[hit] = ++this.tick;
      this.s.stage = "tlb-hit";
      this.s.pa = (t.frame << PAGE_SHIFT) | pageOffset(va);
      this.s.counts.hits++;
      this.push(
        {
          ko: `${ins}: 가상 페이지 0x${hex(vpn, 2)} 의 번역이 ${this.pcidOn ? `PCID ${t.pcid} 표시와 함께 ` : ""}TLB 에 있습니다(TLB 적중). 표를 읽지 않고 프레임 ${frameHex(t.frame)} 의 위치 ${hex(pageOffset(va), 2)}, 곧 물리 주소 ${addr(this.s.pa)} ${atAddr(op)}.`,
          en: `${ins}: the TLB holds the translation for virtual page 0x${hex(vpn, 2)}${this.pcidOn ? ` tagged PCID ${t.pcid}` : ""} (TLB hit). Without reading any table it ${opWord(op, "en")} physical address ${addr(this.s.pa)}, frame ${frameHex(t.frame)} followed by offset ${hex(pageOffset(va), 2)}.`,
        },
        ["access", `tlb${hit}`, "pa"],
      );
      return;
    }
    if (hit >= 0) {
      // TLB 에 번역은 있지만 W 가 꺼진 항목에 쓰기: 표를 걷지 않고 보호 위반
      this.s.counts.hits++;
      this.s.look = null;
      this.raise(op, va, true, {
        ko: `${ins}: TLB 에 가상 페이지 0x${hex(vpn, 2)} 의 번역이 있지만 W 가 꺼져 있어 쓸 수 없습니다.`,
        en: `${ins}: the TLB holds a translation for virtual page 0x${hex(vpn, 2)}, but W is clear, so the page cannot be written.`,
      });
      return;
    }
    this.s.stage = "tlb-miss";
    this.s.counts.misses++;
    const other = this.s.tlb.find((t) => t.vpn === vpn && t.pcid !== this.s.pcid);
    let miss: Captions;
    if (retry)
      miss = {
        ko: `예외에서 돌아와 같은 명령을 다시 합니다: ${ins}. 부재 칸은 TLB 에 들어가지 않으므로 이번에도 TLB 부재이고 표를 다시 걷습니다.`,
        en: `Back from the exception, the same instruction ${ins} runs again. A not-present entry is never cached in the TLB, so this is another TLB miss and the table walk starts over.`,
      };
    else if (other)
      miss = {
        ko: `${ins}: TLB 에 0x${hex(vpn, 2)} 항목이 있지만 PCID ${other.pcid} 의 것이라 PCID ${this.s.pcid} 인 ${this.cur.name} 에게는 맞지 않습니다(TLB 부재). ${this.cur.name} 의 표를 걸어야 합니다.`,
        en: `${ins}: the TLB has an entry for 0x${hex(vpn, 2)}, but it belongs to PCID ${other.pcid} and does not match ${this.cur.name}'s PCID ${this.s.pcid} (TLB miss). ${this.cur.name}'s tables must be walked.`,
      };
    else
      miss = {
        ko: `${ins}: 1단계 번호 ${hex(l1Index(va), 1)}, 2단계 번호 ${hex(l2Index(va), 1)}, 위치 ${hex(pageOffset(va), 2)} 입니다. 가상 페이지 0x${hex(vpn, 2)} 의 번역이 TLB 에 없어(TLB 부재) 페이지 표를 걸어야 합니다.`,
        en: `${ins}: level 1 index ${hex(l1Index(va), 1)}, level 2 index ${hex(l2Index(va), 1)}, offset ${hex(pageOffset(va), 2)}. The TLB has no translation for virtual page 0x${hex(vpn, 2)} (TLB miss), so the page tables must be walked.`,
      };
    this.push(miss, ["access"]);

    // 1단계
    const l1 = this.tables.get(this.cur.cr3)!;
    const i1 = l1Index(va);
    const e1 = l1.entries[i1];
    this.s.counts.tableReads++;
    this.s.stage = "walk";
    if (!e1?.present) {
      this.s.look = { level: 1, table: l1.frame, index: i1, ok: false };
      this.raise(op, va, false, {
        ko: `CR3 가 가리키는 프레임 ${frameHex(l1.frame)} 의 1단계 표에서 ${hex(i1, 1)}번 칸을 읽지만 P 가 꺼져 있습니다.`,
        en: `In the level 1 table at frame ${frameHex(l1.frame)}, which CR3 points at, entry ${hex(i1, 1)} has P clear.`,
      });
      return;
    }
    const firstA1 = !e1.accessed;
    e1.accessed = true;
    this.s.look = { level: 1, table: l1.frame, index: i1, ok: true };
    this.sync(va);
    this.push(
      {
        ko: `CR3 가 가리키는 프레임 ${frameHex(l1.frame)} 의 1단계 표에서 ${hex(i1, 1)}번 칸을 읽습니다. P 가 켜져 있고 2단계 표는 프레임 ${frameHex(e1.frame)} 에 있습니다.${firstA1 ? " CPU 가 이 칸의 A 비트를 켭니다." : ""}`,
        en: `It reads entry ${hex(i1, 1)} of the level 1 table at frame ${frameHex(l1.frame)}, which CR3 points at. P is set and the level 2 table is in frame ${frameHex(e1.frame)}.${firstA1 ? " The CPU sets this entry's A bit." : ""}`,
      },
      [`l1-${i1}`],
    );

    // 2단계
    const l2 = this.tables.get(e1.frame)!;
    const i2 = l2Index(va);
    const e2 = l2.entries[i2];
    this.s.counts.tableReads++;
    if (!e2?.present) {
      this.s.look = { level: 2, table: l2.frame, index: i2, ok: false };
      this.raise(op, va, false, {
        ko: `프레임 ${frameHex(l2.frame)} 의 2단계 표에서 ${hex(i2, 1)}번 칸을 읽지만 P 가 꺼져 있습니다.`,
        en: `Entry ${hex(i2, 1)} of the level 2 table at frame ${frameHex(l2.frame)} has P clear.`,
      });
      return;
    }
    if (op === "write" && !e2.writable) {
      this.s.look = { level: 2, table: l2.frame, index: i2, ok: false };
      this.raise(op, va, true, {
        ko: `프레임 ${frameHex(l2.frame)} 의 2단계 표에서 ${hex(i2, 1)}번 칸을 읽습니다. P 는 켜져 있지만 W 가 꺼져 있어 쓸 수 없습니다.`,
        en: `It reads entry ${hex(i2, 1)} of the level 2 table at frame ${frameHex(l2.frame)}. P is set but W is clear, so the page cannot be written.`,
      });
      return;
    }
    const setBits = !e2.accessed || (op === "write" && !e2.dirty);
    e2.accessed = true;
    if (op === "write") e2.dirty = true;
    this.s.look = { level: 2, table: l2.frame, index: i2, ok: true };
    this.sync(va);
    this.push(
      {
        ko: `프레임 ${frameHex(l2.frame)} 의 2단계 표에서 ${hex(i2, 1)}번 칸을 읽습니다. P 가 켜져 있고 데이터 프레임은 ${frameHex(e2.frame)} 입니다. ${op === "read" ? (setBits ? "읽기라 CPU 가 A 비트를 켭니다." : "A 비트는 이미 켜져 있습니다.") : setBits ? "쓰기라 CPU 가 A 와 D 비트를 켭니다." : "A 와 D 비트는 이미 켜져 있습니다."}`,
        en: `It reads entry ${hex(i2, 1)} of the level 2 table at frame ${frameHex(l2.frame)}. P is set and the data frame is ${frameHex(e2.frame)}. ${op === "read" ? (setBits ? "On a read the CPU sets the A bit." : "The A bit is already set.") : setBits ? "On a write the CPU sets both A and D." : "A and D are already set."}`,
      },
      [`l2-${i2}`],
    );

    // 번역 끝: 물리 주소, TLB 채우기
    const slot = this.fill(va, e2);
    this.s.stage = "done";
    this.s.look = null;
    this.s.pa = (e2.frame << PAGE_SHIFT) | pageOffset(va);
    this.push(
      {
        ko: `물리 주소는 프레임 ${frameHex(e2.frame)} 의 위치 ${hex(pageOffset(va), 2)}, 곧 ${addr(this.s.pa)} 입니다. 그 주소${atAddr(op)}. 이 번역을 ${this.pcidOn ? `PCID ${this.s.pcid} 표시와 함께 ` : ""}TLB 에 넣어, 같은 페이지의 다음 접근은 표를 읽지 않습니다.`,
        en: `It ${opWord(op, "en")} physical address ${addr(this.s.pa)}, frame ${frameHex(e2.frame)} followed by offset ${hex(pageOffset(va), 2)}. The translation goes into the TLB${this.pcidOn ? ` tagged PCID ${this.s.pcid}` : ""}, so the next access to this page reads no table.`,
      },
      [`tlb${slot}`, "pa"],
    );
  }

  /** 부재나 보호 위반: 예외 단계, 커널 단계, 고쳤으면 다시 하기 */
  private raise(op: Op, va: number, protection: boolean, where: Captions) {
    const f: FaultCode = { protection, write: op === "write", user: true };
    const code = faultCodeValue(f);
    this.s.fault = f;
    this.s.stage = "fault";
    this.s.counts.faults++;
    const bit0ko = protection ? "0번 비트 1 은 보호 위반" : "0번 비트 0 은 페이지 없음";
    const bit0en = protection
      ? "bit 0 = 1 is a protection violation"
      : "bit 0 = 0 is a missing page";
    const bit1ko = op === "write" ? "1번 비트 1 은 쓰기" : "1번 비트 0 은 읽기";
    const bit1en = op === "write" ? "bit 1 = 1 is a write" : "bit 1 = 0 is a read";
    this.push(
      {
        ko: `${where.ko} CPU 는 페이지 부재 예외를 일으키고 명령을 멈춥니다. 오류 코드는 ${code} 입니다. ${bit0ko}, ${bit1ko}, 2번 비트 1 은 사용자 모드를 뜻합니다.`,
        en: `${where.en} The CPU raises a page fault exception and stops the instruction. The error code is ${code}: ${bit0en}, ${bit1en}, bit 2 = 1 is user mode.`,
      },
      this.s.look ? [`l${this.s.look.level}-${this.s.look.index}`, "fault"] : ["access", "fault"],
    );

    // 커널의 부재 처리기
    this.s.stage = "kernel";
    const vi = this.cur.vmas.findIndex((v) => va >= v.start && va < v.end);
    const vma = vi >= 0 ? this.cur.vmas[vi] : null;
    const span = vma
      ? `${hex(vma.start, 4).toLowerCase()}-${hex(vma.end, 4).toLowerCase()} ${vma.perms} ${vma.name}`
      : "";
    if (!vma || (op === "write" && !vma.perms.includes("w"))) {
      this.s.stage = "segv";
      this.s.signal = "SIGSEGV";
      this.push(
        vma
          ? {
              ko: `커널이 이 주소를 담은 영역을 찾습니다: ${span}. 쓰기를 허락하지 않는 영역이므로 고칠 수 없는 접근입니다. 커널은 이 스레드에 SIGSEGV 를 보내고, 보통은 프로세스가 끝납니다.`,
              en: `The kernel looks up the area containing ${addr(va)}. ${span} does not allow writes, so the access cannot be fixed. The kernel sends SIGSEGV to the thread, which usually ends the process.`,
            }
          : {
              ko: `커널이 이 주소를 담은 영역을 찾지만 없습니다. 커널은 이 스레드에 SIGSEGV 를 보내고, 보통은 프로세스가 끝납니다.`,
              en: `The kernel finds no area containing ${addr(va)}. It sends SIGSEGV to the thread, which usually ends the process.`,
            },
        vma ? [`vma${vi}`, "signal"] : ["signal"],
      );
      return;
    }
    // 고칠 수 있는 부재: 빈 프레임을 0 으로 채워 붙인다 (디스크를 읽지 않는 작은 부재)
    const l1 = this.tables.get(this.cur.cr3)!;
    const i1 = l1Index(va);
    const changed = [`vma${vi}`];
    let newTable = "";
    if (!l1.entries[i1]?.present) {
      const tf = this.nextFrame++;
      this.tables.set(tf, table(tf, 2, {}));
      l1.entries[i1] = pte(tf, "PWU");
      changed.push(`l1-${i1}`);
      newTable = frameHex(tf);
    }
    const l2 = this.tables.get(l1.entries[i1]!.frame)!;
    const i2 = l2Index(va);
    const df = this.nextFrame++;
    l2.entries[i2] = pte(df, vma.perms.includes("w") ? "PWU" : "PU");
    this.s.rss = this.residentPages(this.cur);
    this.s.fault = null;
    this.sync(va);
    changed.push(`l2-${i2}`, "rss");
    this.push(
      {
        ko: `커널이 이 주소를 담은 영역을 찾습니다: ${span}. 쓸 수 있는 영역이므로${newTable ? ` 2단계 표를 프레임 ${newTable} 에 새로 만들고,` : ""} 빈 프레임 하나를 0 으로 채워 2단계 표의 ${hex(i2, 1)}번 칸에 넣고 P, W, U 를 켭니다. 새 프레임은 ${frameHex(df)} 입니다. 디스크를 읽지 않았으니 minor fault, 곧 작은 부재입니다. 상주 페이지는 ${this.s.rss}개가 됩니다.`,
        en: `The kernel looks up the area containing ${addr(va)}: ${span}. The area is writable, so the kernel${newTable ? ` builds a new level 2 table in frame ${newTable},` : ""} fills free frame ${frameHex(df)} with zeros, puts it in entry ${hex(i2, 1)} of the level 2 table and sets P, W and U. No disk read was needed, so this is a minor fault. ${this.s.rss} pages are now resident.`,
      },
      changed,
    );
    this.access(op, va, true);
  }

  /** 문맥 교환: CR3 에 다음 프로세스의 1단계 표와 PCID 를 쓴다. PCID 를 쓰지 않으면 TLB 가 비워진다 */
  switchTo(name: ProcName) {
    const p = this.procs[name];
    const from = this.cur.name;
    this.cur = p;
    this.s.proc = name;
    this.s.pcid = p.pcid;
    this.s.cr3 = p.cr3;
    this.s.access = null;
    this.s.pa = null;
    this.s.look = null;
    this.s.stage = "switch";
    this.s.vmas = clone(p.vmas);
    this.s.rss = this.residentPages(p);
    this.s.l2 = null;
    this.sync(null);
    const changed = ["cr3", "rss"];
    if (!this.pcidOn) {
      this.s.tlb = [];
      this.lru = [];
      changed.push("tlb");
    }
    this.push(
      this.pcidOn
        ? {
            ko: `문맥 교환: ${from} 에서 ${name} 로 바꾸며 CR3 에 새 값을 씁니다. 1단계 표 프레임은 ${frameHex(p.cr3)}, PCID 는 ${p.pcid} 입니다. PCID 를 쓰므로 TLB 를 비우지 않고, 다른 프로세스의 항목은 제 PCID 표시를 단 채 남습니다.`,
            en: `Context switch from ${from} to ${name}: CR3 gets ${name}'s level 1 table frame ${frameHex(p.cr3)} and PCID ${p.pcid}. With PCID the TLB is not flushed, and the other process's entries stay, each with its own PCID tag.`,
          }
        : {
            ko: `문맥 교환: ${from} 에서 ${name} 로 바꾸며 CR3 에 새 값을 씁니다. 1단계 표 프레임은 ${frameHex(p.cr3)} 입니다. PCID 를 쓰지 않으면 CR3 를 쓸 때마다 TLB 가 통째로 비워집니다.`,
            en: `Context switch from ${from} to ${name}: CR3 gets ${name}'s level 1 table frame ${frameHex(p.cr3)}. Without PCID every CR3 write flushes the whole TLB.`,
          },
      changed,
    );
  }

  /** 마지막 단계의 설명 끝에 요약을 붙인다 */
  summarize(extra: Captions) {
    const last = this.frames[this.frames.length - 1];
    last.caption = `${last.caption} ${extra[this.locale]}`;
  }

  get counts() {
    return this.s.counts;
  }
}

function walkScenario(m: Machine) {
  m.start(T.startWalk);
  m.access("read", 0x2a7c);
  m.access("read", 0x2a10);
  m.access("write", 0x2b08);
  m.access("read", 0x2a40);
  const c = m.counts;
  m.summarize({
    ko: `접근 ${c.hits + c.misses}번에 TLB 적중 ${c.hits}번, 부재 ${c.misses}번, 표 읽기 ${c.tableReads}번입니다. x86-64 의 4단계 표라면 부재마다 표를 4번 읽습니다.`,
    en: `${c.hits + c.misses} accesses: ${c.hits} TLB hits, ${c.misses} misses and ${c.tableReads} table reads. With x86-64's four levels every miss reads four tables.`,
  });
}

function faultScenario(m: Machine) {
  m.start(T.startFault);
  m.access("write", 0x4304);
  m.access("write", 0x1008);
}

function switchScenario(m: Machine, pcid: boolean) {
  m.preload(0x2a7c);
  m.start(pcid ? T.startSwitch : T.startFlush);
  m.access("read", 0x2a7c);
  m.switchTo("B");
  m.access("read", 0x2a7c);
  m.switchTo("A");
  m.access("read", 0x2a7c);
  const c = m.counts;
  m.summarize(
    pcid
      ? {
          ko: `세 번 읽는 동안 표를 걸은 것은 B 의 한 번뿐이고, 표 읽기는 ${c.tableReads}번입니다.`,
          en: `Over three reads only B walked the tables, once (${c.tableReads} table reads).`,
        }
      : {
          ko: `세 번 읽는 동안 교환할 때마다 TLB 가 비어 표를 두 번 걸었습니다(표 읽기 ${c.tableReads}번). PCID 로 교환하면 한 번입니다.`,
          en: `Over three reads the TLB was flushed at each switch, so the tables were walked twice (${c.tableReads} table reads). Switching with PCID walks once.`,
        },
  );
}

/** 시험용: 프로세스 A 에서 접근 줄을 차례로 돌린다 (PCID 1) */
export function runAccesses(
  list: { op: Op; va: number }[],
  locale: Locale = "ko",
): Frame<PagingState>[] {
  const m = new Machine("walk", locale);
  m.start(T.startWalk);
  for (const a of list) m.access(a.op, a.va);
  return m.frames;
}

export function pagingFrames(scenario: PagingScenario, locale: Locale): Frame<PagingState>[] {
  const m = new Machine(scenario, locale);
  if (scenario === "walk") walkScenario(m);
  else if (scenario === "fault") faultScenario(m);
  else switchScenario(m, scenario === "pcid");
  return m.frames;
}

/** 표 칸 하나: 번호>프레임:비트 (켜진 비트만, 순서 P W U A D) */
export function pteToken(i: number, e: Pte | null): string {
  if (!e) return `${hex(i, 1)}>-`;
  const bits = ["P", "W", "U", "A", "D"].filter(
    (b, k) => [e.present, e.writable, e.user, e.accessed, e.dirty][k],
  );
  return `${hex(i, 1)}>${hex(e.frame, 2)}:${bits.join("")}`;
}

function tableToken(t: PageTable, look: Look | null): string {
  const shown = t.entries
    .map((e, i) => ({ e, i }))
    .filter(({ e, i }) => e !== null || (look?.table === t.frame && look.index === i));
  return `L${t.level}@${hex(t.frame, 2)} ${shown.map(({ e, i }) => pteToken(i, e)).join(" ")}`;
}

/** SVG 의 aria-label 이자 테스트가 대조하는 한 줄 */
export function stateLine(s: PagingState): string {
  const acc = s.access ? `${s.access.op} ${hex(s.access.va, 4)}` : "none";
  const look = s.look
    ? ` look L${s.look.level}@${hex(s.look.table, 2)}[${hex(s.look.index, 1)}]${s.look.ok ? "" : "!"}`
    : "";
  const tlb = s.tlb.length
    ? s.tlb
        .map(
          (t) =>
            `${t.pcid}:${hex(t.vpn, 2)}>${hex(t.frame, 2)}${t.writable ? "W" : ""}${t.dirty ? "D" : ""}`,
        )
        .join(" ")
    : "empty";
  const fault = s.fault ? `; fault ${faultCodeValue(s.fault)}` : "";
  const signal = s.signal ? `; ${s.signal}` : "";
  const c = s.counts;
  return (
    `${s.proc} pcid ${s.pcid} cr3 ${hex(s.cr3, 2)}; ${acc}; ${s.stage}${look}; tlb ${tlb}; ` +
    `${tableToken(s.l1, s.look)}; ${s.l2 ? tableToken(s.l2, s.look) : "L2 -"}; ` +
    `pa ${s.pa === null ? "-" : hex(s.pa, 4)}${fault}${signal}; rss ${s.rss}; ` +
    `hit ${c.hits} miss ${c.misses} reads ${c.tableReads} faults ${c.faults}`
  );
}
