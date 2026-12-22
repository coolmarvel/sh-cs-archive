// TLB 와 문맥 교환: PCID 가 지키는 캐시 (레슨 tlb-and-pcid).
// 시나리오 0: TLB 부재 -> 표 걷기 -> TLB 적중(표 읽기 0).
// 시나리오 1: PCID 로 문맥 교환(A -> B -> A, 돌아온 A 가 적중).
// 시나리오 2: TLB 비우고 교환(A -> B -> A, 돌아온 A 가 다시 걸어 표 읽기 2배).
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface TlbSlot {
  tag: string;
  map: string;
  tone: Tone;
  lift?: boolean;
}

export interface TlbPcidState {
  mode: "hit-miss" | "pcid" | "flush";
  proc: "A" | "B";
  pcid: string;
  cr3: string;
  access: string;
  tlb: TlbSlot[];
  tableWalkOn: boolean;
  tableNote: string;
  hits: number;
  misses: number;
  walks: number;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<TlbPcidState>[] {
  const ko = locale === "ko";

  const hitMiss: Frame<TlbPcidState>[] = [
    {
      state: {
        mode: "hit-miss",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "대기" : "idle",
        hits: 0,
        misses: 0,
        walks: 0,
        verdict: ko ? "TLB 가 비어 있는 상태에서 0x2A7C 읽기" : "Empty TLB before reading 0x2A7C",
        verdictTone: "idle",
      },
      caption: ko
        ? "프로세스 A 가 가상 주소 0x2A7C 를 읽으려 한다. TLB 는 비어 있다."
        : "Process A reads 0x2A7C while the TLB is still empty.",
    },
    {
      state: {
        mode: "hit-miss",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "miss!", map: "0x2A ?", tone: "danger", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: true,
        tableNote: ko ? "표 걷기: 2A -> 3F" : "Walk: 2A -> 3F",
        hits: 0,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "TLB 부재 -> 하드웨어가 페이지 표를 걸어 0x3F 찾음"
          : "TLB miss -> hardware walks table to find 0x3F",
        verdictTone: "focus",
      },
      caption: ko
        ? "TLB 부재가 나면 CPU 하드웨어가 스스로 표를 걸어 프레임 0x3F 를 찾는다."
        : "On a TLB miss, hardware walks the page table to find frame 0x3F.",
    },
    {
      state: {
        mode: "hit-miss",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "PA 0x3F7C",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F", tone: "active", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "TLB 채움 완료" : "TLB filled",
        hits: 0,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "얻은 번역 2A -> 3F 를 TLB 에 저장한다"
          : "Hardware caches 2A -> 3F inside the TLB",
        verdictTone: "active",
      },
      caption: ko
        ? "얻은 번역 결과를 TLB 에 적어 두어 다음 접근을 대비한다."
        : "The translation 2A -> 3F is stored in the TLB for future accesses.",
    },
    {
      state: {
        mode: "hit-miss",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "read 0x2A10",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F HIT!", tone: "done", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "표 읽기 0번!" : "0 table reads!",
        hits: 1,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "같은 페이지 0x2A10 -> TLB 적중! 표를 안 읽는다"
          : "Same page 0x2A10 -> TLB hit! Zero table reads",
        verdictTone: "done",
      },
      caption: ko
        ? "같은 페이지 0x2A10 을 읽을 때는 표를 걷지 않고 곧바로 0x3F10 이 된다."
        : "Reading 0x2A10 on the same page hits the TLB with zero table walks.",
    },
  ];

  const pcid: Frame<TlbPcidState>[] = [
    {
      state: {
        mode: "pcid",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F HIT", tone: "done", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "A 적중" : "A hits",
        hits: 1,
        misses: 0,
        walks: 0,
        verdict: ko ? "A(PCID 1) 가 2A -> 3F 적중" : "A (PCID 1) hits 2A -> 3F in TLB",
        verdictTone: "done",
      },
      caption: ko
        ? "프로세스 A(PCID 1)의 번역이 TLB 에 태그와 함께 들어 있다."
        : "Process A (PCID 1) has its tagged entry 2A -> 3F in the TLB.",
    },
    {
      state: {
        mode: "pcid",
        proc: "B",
        pcid: "2",
        cr3: "0x09",
        access: ko ? "B 로 교환" : "switch -> B",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F", tone: "idle" },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "TLB 안 비움!" : "no flush!",
        hits: 1,
        misses: 0,
        walks: 0,
        verdict: ko
          ? "CR3 를 B(PCID 2) 로 바꿔도 A 항목이 남는다"
          : "Switch CR3 to B (PCID 2): A's entry stays",
        verdictTone: "active",
      },
      caption: ko
        ? "PCID 덕에 B 로 문맥 교환해도 A 의 TLB 항목을 지우지 않는다."
        : "With PCID, switching to B does not flush A's tagged TLB entries.",
    },
    {
      state: {
        mode: "pcid",
        proc: "B",
        pcid: "2",
        cr3: "0x09",
        access: "read 0x2A7C",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F", tone: "idle" },
          { tag: "PCID 2", map: "2A -> 61", tone: "teal", lift: true },
        ],
        tableWalkOn: true,
        tableNote: ko ? "B 걷기: 2A -> 61" : "B walks: 2A -> 61",
        hits: 1,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "B 는 PCID 1 을 무시하고 자기 2A -> 61 을 따로 넣음"
          : "B ignores PCID 1 and caches its own 2A -> 61",
        verdictTone: "teal",
      },
      caption: ko
        ? "B 는 태그가 다른 A 항목을 쓰지 않고 자기 표를 걸어 PCID 2 로 넣는다."
        : "B skips PCID 1, walks its own table, and caches 2A -> 61 under PCID 2.",
    },
    {
      state: {
        mode: "pcid",
        proc: "A",
        pcid: "1",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "PCID 1", map: "2A -> 3F HIT!", tone: "done", lift: true },
          { tag: "PCID 2", map: "2A -> 61", tone: "idle" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "A 바로 적중!" : "A hits again!",
        hits: 2,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "A 로 돌아오자마자 적중! (총 걷기 1번)"
          : "Back to A: instant TLB hit! (only 1 walk)",
        verdictTone: "done",
      },
      caption: ko
        ? "A 로 돌아오면 PCID 1 항목이 남아 있어 표를 다시 걷지 않는다."
        : "Returning to A hits PCID 1 immediately with no second table walk.",
    },
  ];

  const flush: Frame<TlbPcidState>[] = [
    {
      state: {
        mode: "flush",
        proc: "A",
        pcid: "off",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "no tag", map: "2A -> 3F HIT", tone: "done", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "A 적중" : "A hits",
        hits: 1,
        misses: 0,
        walks: 0,
        verdict: ko
          ? "PCID 없음: 항목에 주인 표시가 없다"
          : "No PCID: TLB entries carry no owner tag",
        verdictTone: "idle",
      },
      caption: ko
        ? "PCID 가 없으면 TLB 항목이 어느 프로세스의 것인지 구별 못 한다."
        : "Without PCID, TLB entries do not say which process owns them.",
    },
    {
      state: {
        mode: "flush",
        proc: "B",
        pcid: "off",
        cr3: "0x09",
        access: ko ? "교환 + 비우기" : "switch + flush",
        tlb: [
          { tag: "-", map: ko ? "전부 비워짐!" : "flushed!", tone: "danger" },
          { tag: "-", map: ko ? "전부 비워짐!" : "flushed!", tone: "danger" },
        ],
        tableWalkOn: false,
        tableNote: ko ? "TLB 전체 비우기" : "full TLB flush",
        hits: 1,
        misses: 0,
        walks: 0,
        verdict: ko
          ? "CR3 를 B 로 쓰자마자 TLB 전체가 비워진다"
          : "Writing CR3 for B flushes the entire TLB",
        verdictTone: "danger",
      },
      caption: ko
        ? "B 가 A 의 프레임을 읽지 못하게 CR3 교체 때 TLB 를 통째로 비운다."
        : "To protect A's frames, switching CR3 flushes the entire TLB.",
    },
    {
      state: {
        mode: "flush",
        proc: "B",
        pcid: "off",
        cr3: "0x09",
        access: "read 0x2A7C",
        tlb: [
          { tag: "no tag", map: "2A -> 61", tone: "teal", lift: true },
          { tag: "-", map: ko ? "비어 있음" : "empty", tone: "ghost" },
        ],
        tableWalkOn: true,
        tableNote: ko ? "B 걷기: 2A -> 61" : "B walks: 2A -> 61",
        hits: 1,
        misses: 1,
        walks: 1,
        verdict: ko
          ? "B 가 표를 걸어 2A -> 61 채움 (걷기 1번)"
          : "B walks table for 2A -> 61 (1 walk)",
        verdictTone: "focus",
      },
      caption: ko
        ? "B 가 표를 걸어 2A -> 61 을 TLB 에 채운다."
        : "B walks its table and caches 2A -> 61.",
    },
    {
      state: {
        mode: "flush",
        proc: "A",
        pcid: "off",
        cr3: "0x01",
        access: "read 0x2A7C",
        tlb: [
          { tag: "no tag", map: "2A -> 3F", tone: "danger", lift: true },
          { tag: "-", map: ko ? "또 비워짐!" : "flushed again!", tone: "ghost" },
        ],
        tableWalkOn: true,
        tableNote: ko ? "A 다시 걷기!" : "A walks again!",
        hits: 1,
        misses: 2,
        walks: 2,
        verdict: ko
          ? "A 로 돌아오며 또 비워져 다시 걷는다 (걷기 2배)"
          : "Back to A: flushed again -> 2x table walks",
        verdictTone: "danger",
      },
      caption: ko
        ? "A 로 돌아올 때도 비워져 방금 쓰던 페이지를 또 걸어야 한다."
        : "Returning to A flushes again, forcing a second walk for the same page.",
    },
  ];

  return [
    { label: ko ? "TLB 적중/부재" : "Hit vs miss", frames: hitMiss },
    { label: ko ? "PCID 교환" : "With PCID", frames: pcid },
    { label: ko ? "TLB 비우기" : "Flush TLB", frames: flush },
  ];
}

export function describe(s: TlbPcidState): string {
  return `${s.mode} proc=${s.proc} pcid=${s.pcid} hits=${s.hits} misses=${s.misses} walks=${s.walks}`;
}
