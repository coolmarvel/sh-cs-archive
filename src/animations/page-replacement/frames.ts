// 페이지 교체 장면의 엔진 (OS-016). 참조열을 한 칸씩 처리하며 정책(OPT, FIFO, LRU, 시계)이 어느 페이지를 내보내는지 돌린다.
// 프레임 칸 수는 3 이나 4, 페이지 번호는 1 ~ 5 다. 참조 하나는 적중이면 한 단계, 빈 칸이 있는 부재면 한 단계,
// 내보내야 하는 부재면 "피해자 고르기" 와 "올리기" 두 단계다. 시계 정책은 바늘이 A 비트를 지우며 도는 걸음도 한 단계씩 보인다.
// 자바로 치면 Sim 은 정책마다 다른 victim() 을 가진 상태 객체이고, frames 는 단계마다 찍은 불변 스냅숏의 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["opt", "fifo3", "fifo4", "lru", "clock"] as const;
export type ReplacementScenario = (typeof SCENARIOS)[number];
export type Policy = "opt" | "fifo" | "lru" | "clock";

export const SCENARIO_LABELS: Record<Locale, Record<ReplacementScenario, string>> = {
  ko: { opt: "OPT", fifo3: "FIFO 3칸", fifo4: "FIFO 4칸", lru: "LRU", clock: "시계" },
  en: { opt: "OPT", fifo3: "FIFO, 3 frames", fifo4: "FIFO, 4 frames", lru: "LRU", clock: "Clock" },
};

export interface Ref {
  page: number;
  write: boolean;
}

/** Belady 와 동료들이 FIFO 의 이상 현상을 보인 참조열 (OSTEP 22장 글상자) */
export const BELADY: readonly Ref[] = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5].map((page) => ({
  page,
  write: false,
}));

/** 시계 시나리오의 참조열: 페이지 1 이 자주 쓰이고, 3 과 1 에는 쓰기가 있다 */
export const CLOCK_REFS: readonly Ref[] = [
  { page: 2, write: false },
  { page: 1, write: false },
  { page: 2, write: false },
  { page: 3, write: true },
  { page: 1, write: true },
  { page: 4, write: false },
  { page: 1, write: false },
  { page: 2, write: false },
  { page: 1, write: false },
  { page: 5, write: false },
];

export const SCENARIO_SETUP: Record<
  ReplacementScenario,
  { policy: Policy; frames: number; refs: readonly Ref[] }
> = {
  opt: { policy: "opt", frames: 3, refs: BELADY },
  fifo3: { policy: "fifo", frames: 3, refs: BELADY },
  fifo4: { policy: "fifo", frames: 4, refs: BELADY },
  lru: { policy: "lru", frames: 3, refs: BELADY },
  clock: { policy: "clock", frames: 3, refs: CLOCK_REFS },
};

export interface Slot {
  /** 이 프레임에 있는 페이지. null 은 빈 프레임 */
  page: number | null;
  /** 올린 때 (참조 순번, 1부터). FIFO 가 쓴다 */
  loadedAt: number | null;
  /** 마지막으로 쓴 때 (참조 순번). LRU 가 쓴다 */
  usedAt: number | null;
  /** 다음에 쓰일 때 (참조 순번). 앞으로 안 쓰이면 null. OPT 가 쓴다 */
  nextUse: number | null;
  /** 접근 비트 A. 참조하면 켜지고 시곗바늘이 지운다 */
  accessed: boolean;
  /** 더티 비트 D. 쓰면 켜진다 */
  dirty: boolean;
}

export type Stage = "idle" | "hit" | "fault" | "scan" | "victim" | "load" | "done";
export type Mark = "hit" | "fault" | null;

export interface ReplacementState {
  scenario: ReplacementScenario;
  policy: Policy;
  refs: Ref[];
  /** 지금 처리하는 참조의 위치 (0부터). 시작 단계는 -1 */
  pos: number;
  stage: Stage;
  slots: Slot[];
  /** 시곗바늘이 가리키는 프레임 (시계 정책만) */
  hand: number | null;
  /** 이번 단계에서 고른 피해자 프레임 */
  victim: number | null;
  /** 피해자가 더티라 내보내기 전에 써야 하면 true */
  writeBack: boolean;
  /** 참조마다 적중, 부재 표시 (아직 처리하지 않은 칸은 null) */
  marks: Mark[];
  faults: number;
  hits: number;
  writeBacks: number;
  /** 이번 단계에 바뀐 것: ref<i>, slot<i>, hand, victim, faults, hits, writeBacks */
  changed: string[];
}

type Captions = Record<Locale, string>;

const clone = <T>(v: T): T => structuredClone(v);

/** 숫자를 한국어로 읽을 때 받침이 있으면 첫째 조사, 없으면 둘째 조사 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔, 10 십은 받침) */
export function josa(n: number, withFinal: string, without: string): string {
  const d = n % 10;
  const final = d === 0 || [1, 3, 6, 7, 8].includes(d);
  return `${n} ${final ? withFinal : without}`;
}

/** 숫자 뒤 "로" 와 "으로": 받침이 ㄹ(1 일, 7 칠, 8 팔)이거나 없으면 로, 다른 받침(0 영, 3 삼, 6 육, 10 십)이면 으로 */
export function ro(n: number): string {
  const d = n % 10;
  return `${n} ${d === 0 || d === 3 || d === 6 ? "으로" : "로"}`;
}

const nth = (pos: number) => `${pos + 1}번째 참조인`;

const refText = (r: Ref) => `${r.page}${r.write ? "w" : ""}`;

const RULE: Record<Policy, Captions> = {
  opt: {
    ko: "OPT 는 앞으로 가장 늦게 쓰일 페이지를 내보냅니다. 미래를 알아야 하므로 실제로는 만들 수 없고, 다른 정책을 재는 잣대로 씁니다.",
    en: "OPT evicts the page that will be used furthest in the future. It needs to know the future, so it cannot be built for real; it serves as a yardstick for other policies.",
  },
  fifo: {
    ko: "FIFO 는 가장 먼저 들어온 페이지를 내보냅니다. 적중해도 순서는 바뀌지 않습니다.",
    en: "FIFO evicts the page that came in first. A hit does not change the order.",
  },
  lru: {
    ko: "LRU 는 가장 오래 쓰지 않은 페이지를 내보냅니다. 적중하면 그 페이지의 마지막 사용 때를 지금으로 바꿉니다.",
    en: "LRU evicts the page that has gone unused the longest. A hit moves that page's last use to now.",
  },
  clock: {
    ko: "시계 정책은 프레임을 원으로 두고 바늘을 돌립니다. 바늘이 가리킨 페이지의 A 가 1 이면 0 으로 지우고 넘어가고, 0 이면 그 페이지를 내보냅니다.",
    en: "The clock policy arranges the frames in a circle and turns a hand. If the page under the hand has A set to 1, the hand clears it to 0 and moves on; if A is 0, that page is evicted.",
  },
};

function startCaption(scenario: ReplacementScenario, n: number, refs: readonly Ref[]): Captions {
  const list = refs.map(refText).join(" ");
  const writes = refs.some((r) => r.write);
  return {
    ko: `프레임 ${n}칸이 모두 비어 있습니다. 참조열 ${list} 를 차례로 처리합니다.${writes ? " w 가 붙은 참조는 쓰기입니다." : ""} ${RULE[SCENARIO_SETUP[scenario].policy].ko}`,
    en: `All ${n} frames are empty. The reference string ${list} is processed in order.${writes ? " A reference marked w is a write." : ""} ${RULE[SCENARIO_SETUP[scenario].policy].en}`,
  };
}

class Sim {
  frames: Frame<ReplacementState>[] = [];
  private s: ReplacementState;
  private policy: Policy;
  private refs: readonly Ref[];

  constructor(
    scenario: ReplacementScenario,
    private locale: Locale,
  ) {
    const setup = SCENARIO_SETUP[scenario];
    this.policy = setup.policy;
    this.refs = setup.refs;
    this.s = {
      scenario,
      policy: setup.policy,
      refs: setup.refs.map((r) => ({ ...r })),
      pos: -1,
      stage: "idle",
      slots: Array.from({ length: setup.frames }, () => ({
        page: null,
        loadedAt: null,
        usedAt: null,
        nextUse: null,
        accessed: false,
        dirty: false,
      })),
      hand: setup.policy === "clock" ? 0 : null,
      victim: null,
      writeBack: false,
      marks: setup.refs.map(() => null),
      faults: 0,
      hits: 0,
      writeBacks: 0,
      changed: [],
    };
    this.push(startCaption(scenario, setup.frames, setup.refs), []);
  }

  private push(caption: Captions, changed: string[]) {
    this.s.changed = changed;
    this.frames.push({ caption: caption[this.locale], state: clone(this.s) });
  }

  /** 참조 위치 pos 다음에 page 가 처음 쓰이는 순번 (1부터). 없으면 null */
  private nextUse(page: number, pos: number): number | null {
    for (let i = pos + 1; i < this.refs.length; i++) if (this.refs[i].page === page) return i + 1;
    return null;
  }

  /** OPT 의 다음 사용 칸을 지금 위치 기준으로 다시 적는다 */
  private refreshNext(pos: number) {
    if (this.policy !== "opt") return;
    for (const sl of this.s.slots)
      sl.nextUse = sl.page === null ? null : this.nextUse(sl.page, pos);
  }

  run() {
    this.refs.forEach((r, pos) => this.reference(r, pos));
    this.s.stage = "done";
    this.s.victim = null;
    this.s.writeBack = false;
    this.push(this.endCaption(), []);
  }

  private reference(r: Ref, pos: number) {
    const s = this.s;
    s.pos = pos;
    s.victim = null;
    s.writeBack = false;
    const at = s.slots.findIndex((sl) => sl.page === r.page);
    if (at >= 0) {
      const sl = s.slots[at];
      sl.usedAt = pos + 1;
      const wasA = sl.accessed;
      sl.accessed = true;
      const newlyDirty = r.write && !sl.dirty;
      if (r.write) sl.dirty = true;
      s.hits++;
      s.marks[pos] = "hit";
      this.refreshNext(pos);
      s.stage = "hit";
      this.push(this.hitCaption(r, pos, at, wasA, newlyDirty), [`ref${pos}`, `slot${at}`, "hits"]);
      return;
    }
    s.faults++;
    s.marks[pos] = "fault";
    const free = s.slots.findIndex((sl) => sl.page === null);
    if (free >= 0) {
      this.load(r, pos, free);
      s.stage = "fault";
      this.push(this.freeCaption(r, pos, free), [`ref${pos}`, `slot${free}`, "faults"]);
      return;
    }
    let victim: number;
    let scanned = false;
    if (this.policy === "clock") ({ victim, scanned } = this.clockVictim(r, pos));
    else victim = this.pickVictim(pos);
    s.stage = "victim";
    s.victim = victim;
    s.writeBack = s.slots[victim].dirty;
    this.push(
      this.victimCaption(r, pos, victim, scanned),
      scanned ? ["victim"] : [`ref${pos}`, "victim", "faults"],
    );
    const old = s.slots[victim].page!;
    const wasDirty = s.writeBack;
    if (wasDirty) s.writeBacks++;
    this.load(r, pos, victim);
    if (this.policy === "clock") s.hand = (victim + 1) % s.slots.length;
    s.stage = "load";
    s.victim = null;
    s.writeBack = false;
    const changed = [`slot${victim}`];
    if (wasDirty) changed.push("writeBacks");
    if (this.policy === "clock") changed.push("hand");
    this.push(this.loadCaption(r, pos, victim, old, wasDirty), changed);
  }

  private load(r: Ref, pos: number, at: number) {
    const sl = this.s.slots[at];
    sl.page = r.page;
    sl.loadedAt = pos + 1;
    sl.usedAt = pos + 1;
    sl.accessed = true;
    sl.dirty = r.write;
    this.refreshNext(pos);
  }

  /** OPT, FIFO, LRU 의 피해자 */
  private pickVictim(pos: number): number {
    const sl = this.s.slots;
    const key = (i: number) => {
      const x = sl[i];
      if (this.policy === "fifo") return -x.loadedAt!;
      if (this.policy === "lru") return -x.usedAt!;
      // OPT: 앞으로 안 쓰이면 가장 멀다. 같으면 앞 프레임
      const n = this.nextUse(x.page!, pos);
      return n === null ? Number.MAX_SAFE_INTEGER : n;
    };
    let best = 0;
    for (let i = 1; i < sl.length; i++) if (key(i) > key(best)) best = i;
    return best;
  }

  /** 시계: A 가 1 인 칸은 지우고 넘어가며 한 걸음마다 단계를 남긴다 */
  private clockVictim(r: Ref, pos: number): { victim: number; scanned: boolean } {
    const s = this.s;
    const n = s.slots.length;
    let first = true;
    while (s.slots[s.hand!].accessed) {
      const h = s.hand!;
      s.slots[h].accessed = false;
      s.stage = "scan";
      const page = s.slots[h].page!;
      const lead: Captions = first
        ? {
            ko: `${nth(pos)} 페이지 ${josa(r.page, "은", "는")} 메모리에 없어 부재이고 빈 프레임이 없습니다. `,
            en: `Reference ${pos + 1}, page ${r.page}, is not in memory, so it faults, and no frame is free. `,
          }
        : { ko: "", en: "" };
      this.push(
        {
          ko: `${lead.ko}바늘이 프레임 ${h} 의 페이지 ${josa(page, "을", "를")} 가리킵니다. A 가 1 이라 한 번 더 기회를 주고 A 를 0 으로 지운 뒤 다음 프레임으로 갑니다.`,
          en: `${lead.en}The hand points at page ${page} in frame ${h}. Its A is 1, so it gets a second chance: the hand clears A to 0 and moves to the next frame.`,
        },
        first ? [`ref${pos}`, `slot${h}`, "hand", "faults"] : [`slot${h}`, "hand"],
      );
      // 부재 수와 표시는 reference() 에서 이미 올렸고, 첫 걸음의 바뀐 칸에만 넣는다
      first = false;
      s.hand = (h + 1) % n;
    }
    return { victim: s.hand!, scanned: !first };
  }

  private hitCaption(
    r: Ref,
    pos: number,
    at: number,
    wasA: boolean,
    newlyDirty: boolean,
  ): Captions {
    const head = {
      ko: `${nth(pos)} 페이지 ${josa(r.page, "은", "는")} 프레임 ${at} 에 있어 적중입니다.`,
      en: `Reference ${pos + 1}, page ${r.page}, is in frame ${at}: a hit.`,
    };
    let ko = head.ko;
    let en = head.en;
    if (this.policy === "fifo") {
      ko += " FIFO 는 적중해도 들어온 순서를 바꾸지 않습니다.";
      en += " FIFO keeps the arrival order on a hit.";
    } else if (this.policy === "lru") {
      ko += ` 마지막 사용 때를 ${ro(pos + 1)} 바꿉니다.`;
      en += ` Its last use becomes ${pos + 1}.`;
    } else if (this.policy === "opt") {
      const n = this.s.slots[at].nextUse;
      ko +=
        n === null
          ? " 이 페이지는 앞으로 다시 쓰이지 않습니다."
          : ` 이 페이지가 다음에 쓰일 때는 ${n}번째 참조입니다.`;
      en += n === null ? " This page will not be used again." : ` Its next use is reference ${n}.`;
    } else {
      ko += wasA ? " A 는 이미 1 입니다." : " CPU 가 A 를 1 로 켭니다.";
      en += wasA ? " A is already 1." : " The CPU sets A to 1.";
      if (newlyDirty) {
        ko += " 쓰기라 D 도 1 로 켭니다.";
        en += " It is a write, so D is set to 1 as well.";
      } else if (r.write) {
        ko += " 쓰기지만 D 는 이미 1 입니다.";
        en += " It is a write, but D is already 1.";
      }
    }
    return { ko, en };
  }

  private freeCaption(r: Ref, pos: number, at: number): Captions {
    const w = r.write;
    return {
      ko: `${nth(pos)} 페이지 ${josa(r.page, "은", "는")} 메모리에 없어 부재입니다. 빈 프레임 ${at} 에 올립니다.${
        this.policy === "clock"
          ? w
            ? " 쓰기라 A 와 D 가 모두 1 입니다."
            : " A 는 1, D 는 0 입니다."
          : ""
      }`,
      en: `Reference ${pos + 1}, page ${r.page}, is not in memory: a page fault. It goes into free frame ${at}.${
        this.policy === "clock"
          ? w
            ? " It is a write, so both A and D are 1."
            : " A is 1 and D is 0."
          : ""
      }`,
    };
  }

  private victimCaption(r: Ref, pos: number, v: number, scanned: boolean): Captions {
    const sl = this.s.slots;
    const page = sl[v].page!;
    const head = {
      ko: `${nth(pos)} 페이지 ${josa(r.page, "은", "는")} 메모리에 없어 부재이고 빈 프레임이 없습니다.`,
      en: `Reference ${pos + 1}, page ${r.page}, is not in memory, so it faults, and no frame is free.`,
    };
    if (this.policy === "fifo") {
      return {
        ko: `${head.ko} 가장 먼저 들어온 것은 ${sl[v].loadedAt}번째 참조 때 올린 페이지 ${josa(page, "이라", "라")} 이것을 내보냅니다.`,
        en: `${head.en} The page that came in first is page ${page}, loaded at reference ${sl[v].loadedAt}, so it is evicted.`,
      };
    }
    if (this.policy === "lru") {
      return {
        ko: `${head.ko} 마지막 사용이 가장 오래된 것은 ${sl[v].usedAt}번째 참조 때 쓴 페이지 ${josa(page, "이라", "라")} 이것을 내보냅니다.`,
        en: `${head.en} The page unused the longest is page ${page}, last used at reference ${sl[v].usedAt}, so it is evicted.`,
      };
    }
    if (this.policy === "opt") {
      const withNext = sl.filter((x) => x.nextUse !== null);
      const never = sl.filter((x) => x.nextUse === null);
      let ko = head.ko;
      let en = head.en;
      if (withNext.length > 0) {
        ko += ` 다음에 쓰일 때는 ${withNext.map((x) => `페이지 ${josa(x.page!, "이", "가")} ${x.nextUse}번째`).join(", ")} 참조입니다.`;
        en += ` Next uses: ${withNext.map((x) => `page ${x.page} at reference ${x.nextUse}`).join(", ")}.`;
      }
      if (never.length > 0) {
        const names = never.map((x, i) =>
          i === never.length - 1 ? `페이지 ${josa(x.page!, "은", "는")}` : `페이지 ${x.page}`,
        );
        ko += ` ${names.join(", ")} 다시 쓰이지 않습니다.`;
        en += ` ${never.map((x) => `Page ${x.page}`).join(" and ")} ${never.length > 1 ? "are" : "is"} never used again.`;
      }
      if (never.length > 1) {
        ko += ` 다시 쓰이지 않는 페이지가 여럿이면 어느 것을 내보내도 부재 수는 같습니다. 여기서는 앞 프레임에 있는 페이지 ${josa(page, "을", "를")} 내보냅니다.`;
        en += ` When several pages are never used again, evicting any of them gives the same count. Here the one in the lower frame, page ${page}, is evicted.`;
      } else if (never.length === 1) {
        ko += ` 다시 쓰이지 않는 페이지 ${josa(page, "을", "를")} 내보냅니다.`;
        en += ` Page ${page}, never used again, is evicted.`;
      } else {
        ko += ` 가장 늦게 쓰일 페이지 ${josa(page, "을", "를")} 내보냅니다.`;
        en += ` Page ${page}, used furthest in the future, is evicted.`;
      }
      return { ko, en };
    }
    // 시계: 바늘이 걸음 없이 바로 A 가 0 인 칸에 섰다면 부재 문장부터
    const dirty = sl[v].dirty;
    const lead = scanned ? { ko: "", en: "" } : { ko: `${head.ko} `, en: `${head.en} ` };
    return {
      ko: `${lead.ko}바늘이 가리킨 프레임 ${v} 의 페이지 ${josa(page, "은", "는")} A 가 0 이라 내보냅니다.${
        dirty
          ? " D 가 1 이라 메모리에서 바뀐 내용을 먼저 디스크에 써야 합니다."
          : " D 가 0 이라 디스크에 쓸 것 없이 프레임을 바로 다시 씁니다."
      }`,
      en: `${lead.en}Page ${page} in frame ${v}, under the hand, has A set to 0, so it is evicted.${
        dirty
          ? " Its D is 1, so the changed contents must be written to disk first."
          : " Its D is 0, so the frame can be reused without writing anything to disk."
      }`,
    };
  }

  private loadCaption(r: Ref, pos: number, v: number, old: number, wasDirty: boolean): Captions {
    const n = this.s.faults;
    const wb = wasDirty
      ? {
          ko: ` 되쓰기는 ${this.s.writeBacks}번입니다.`,
          en: ` Write-backs so far: ${this.s.writeBacks}.`,
        }
      : { ko: "", en: "" };
    const hand =
      this.policy === "clock"
        ? {
            ko: ` 바늘은 프레임 ${ro(this.s.hand!)} 갑니다.`,
            en: ` The hand moves on to frame ${this.s.hand}.`,
          }
        : { ko: "", en: "" };
    return {
      ko: `프레임 ${v} 에서 페이지 ${josa(old, "을", "를")} 내보내고 페이지 ${josa(r.page, "을", "를")} 올립니다. 부재는 ${n}번째입니다.${wb.ko}${hand.ko}`,
      en: `Page ${old} leaves frame ${v} and page ${r.page} is loaded there. That is page fault number ${n}.${wb.en}${hand.en}`,
    };
  }

  private endCaption(): Captions {
    const s = this.s;
    const total = s.refs.length;
    const base = {
      ko: `끝났습니다. 참조 ${total}번에 부재 ${s.faults}번, 적중 ${s.hits}번입니다.`,
      en: `Done. ${total} references gave ${s.faults} page faults and ${s.hits} hits.`,
    };
    const extra: Record<ReplacementScenario, Captions> = {
      opt: {
        ko: ` 같은 참조열에서 FIFO 는 ${simulate("fifo", BELADY, 3).faults}번, LRU 는 ${simulate("lru", BELADY, 3).faults}번 부재가 납니다. OPT 의 ${s.faults}번은 이 3칸에서 어떤 정책도 더 줄일 수 없는 수입니다.`,
        en: ` On the same string FIFO takes ${simulate("fifo", BELADY, 3).faults} faults and LRU ${simulate("lru", BELADY, 3).faults}. OPT's ${s.faults} is the fewest any policy can get with these 3 frames.`,
      },
      fifo3: {
        ko: " 프레임을 4칸으로 늘리면 줄어들까요? FIFO 4칸 시나리오에서 봅니다.",
        en: " Will 4 frames do better? See the FIFO, 4 frames scenario.",
      },
      fifo4: {
        ko: ` 프레임이 하나 늘었는데 3칸일 때의 ${simulate("fifo", BELADY, 3).faults}번보다 부재가 많습니다. 이것이 Belady 의 이상 현상입니다.`,
        en: ` One more frame, yet more faults than the ${simulate("fifo", BELADY, 3).faults} with 3 frames. This is Belady's anomaly.`,
      },
      lru: {
        ko: ` 이 참조열에서는 3칸 LRU 가 FIFO 의 ${simulate("fifo", BELADY, 3).faults}번보다 많습니다. 그래도 LRU 는 칸을 늘려도 부재가 늘지 않는 정책이라, 4칸이면 ${simulate("lru", BELADY, 4).faults}번으로 줄어듭니다.`,
        en: ` On this string 3-frame LRU takes more faults than FIFO's ${simulate("fifo", BELADY, 3).faults}. But LRU never gets worse with more frames: with 4 frames it drops to ${simulate("lru", BELADY, 4).faults}.`,
      },
      clock: {
        ko: ` 자주 쓰인 페이지 1 은 A 가 다시 켜져 끝까지 남았고, 더티 페이지를 내보내며 되쓰기가 ${s.writeBacks}번 났습니다. 같은 참조열에서 FIFO 는 부재 ${simulate("fifo", CLOCK_REFS, 3).faults}번, LRU 는 ${simulate("lru", CLOCK_REFS, 3).faults}번, OPT 는 ${simulate("opt", CLOCK_REFS, 3).faults}번입니다.`,
        en: ` Page 1, used often, kept getting its A set again and stayed to the end; evicting a dirty page cost ${s.writeBacks} write-back. On the same string FIFO takes ${simulate("fifo", CLOCK_REFS, 3).faults} faults, LRU ${simulate("lru", CLOCK_REFS, 3).faults} and OPT ${simulate("opt", CLOCK_REFS, 3).faults}.`,
      },
    };
    return { ko: base.ko + extra[s.scenario].ko, en: base.en + extra[s.scenario].en };
  }
}

export function replacementFrames(
  scenario: ReplacementScenario,
  locale: Locale,
): Frame<ReplacementState>[] {
  const sim = new Sim(scenario, locale);
  sim.run();
  return sim.frames;
}

/** 단계 없이 부재 수와 되쓰기 수만 센다 (레슨 표와 테스트) */
export function simulate(
  policy: Policy,
  refs: readonly Ref[],
  frames: number,
): { faults: number; writeBacks: number; resident: number[][] } {
  const slots: (Slot & { page: number | null })[] = Array.from({ length: frames }, () => ({
    page: null,
    loadedAt: null,
    usedAt: null,
    nextUse: null,
    accessed: false,
    dirty: false,
  }));
  let hand = 0;
  let faults = 0;
  let writeBacks = 0;
  const resident: number[][] = [];
  const nextUse = (page: number, pos: number) => {
    for (let i = pos + 1; i < refs.length; i++) if (refs[i].page === page) return i;
    return Number.MAX_SAFE_INTEGER;
  };
  refs.forEach((r, pos) => {
    const at = slots.findIndex((x) => x.page === r.page);
    if (at >= 0) {
      slots[at].usedAt = pos;
      slots[at].accessed = true;
      if (r.write) slots[at].dirty = true;
    } else {
      faults++;
      let v = slots.findIndex((x) => x.page === null);
      if (v < 0) {
        if (policy === "clock") {
          while (slots[hand].accessed) {
            slots[hand].accessed = false;
            hand = (hand + 1) % frames;
          }
          v = hand;
          hand = (hand + 1) % frames;
        } else {
          const key = (i: number) =>
            policy === "fifo"
              ? -slots[i].loadedAt!
              : policy === "lru"
                ? -slots[i].usedAt!
                : nextUse(slots[i].page!, pos);
          v = 0;
          for (let i = 1; i < frames; i++) if (key(i) > key(v)) v = i;
        }
        if (slots[v].dirty) writeBacks++;
      }
      slots[v] = {
        page: r.page,
        loadedAt: pos,
        usedAt: pos,
        nextUse: null,
        accessed: true,
        dirty: r.write,
      };
    }
    resident.push(
      slots
        .map((x) => x.page)
        .filter((p): p is number => p !== null)
        .sort((a, b) => a - b),
    );
  });
  return { faults, writeBacks, resident };
}

function slotToken(s: ReplacementState, i: number): string {
  const x = s.slots[i];
  if (x.page === null) return "-";
  const attr =
    s.policy === "fifo"
      ? `t${x.loadedAt}`
      : s.policy === "lru"
        ? `u${x.usedAt}`
        : s.policy === "opt"
          ? `n${x.nextUse ?? "-"}`
          : `${x.accessed ? "A" : "-"}${x.dirty ? "D" : "-"}`;
  return `${x.page}:${attr}${s.victim === i ? "*" : ""}`;
}

/** SVG aria-label 과 e2e 가 쓰는 한 줄 상태 */
export function stateLine(s: ReplacementState): string {
  const ref =
    s.pos >= 0 ? `${s.pos + 1}/${s.refs.length} ${refText(s.refs[s.pos])}` : `0/${s.refs.length}`;
  const slots = s.slots.map((_, i) => slotToken(s, i)).join(" ");
  const hand = s.hand === null ? "" : ` hand ${s.hand};`;
  const wb = s.writeBack ? " writeback" : "";
  return `${s.scenario} ${ref} ${s.stage}${wb}; [${slots}];${hand} faults ${s.faults} hits ${s.hits} wb ${s.writeBacks}`;
}
