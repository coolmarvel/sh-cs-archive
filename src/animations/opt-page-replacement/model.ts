// 페이지 교체 정책 공용 시뮬레이션 엔진 (OPT, FIFO, LRU, Clock).
// 모든 레슨 본문과 장면의 부재, 적중, 되쓰기, 이상 현상, 스택 성질 수치를 이 엔진으로 계산하고 단위 시험으로 검증한다.

export type Policy = "opt" | "fifo" | "lru" | "clock";

export interface PageRef {
  page: number;
  write?: boolean;
}

export interface FrameSlot {
  page: number | null;
  loadedAt: number;
  usedAt: number;
  accessed: boolean;
  dirty: boolean;
}

export interface StepRecord {
  pos: number;
  page: number;
  write: boolean;
  hit: boolean;
  victimPage: number | null;
  victimDirty: boolean;
  handAfter: number;
  pagesAfter: number[];
}

export interface SimResult {
  faults: number;
  hits: number;
  writeBacks: number;
  steps: StepRecord[];
}

/** Belady 와 동료들이 FIFO 이상 현상을 보인 참조열 (OSTEP 22장) */
export const BELADY_REFS: readonly PageRef[] = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5].map((page) => ({
  page,
  write: false,
}));

/** 시계와 더티 페이지 예제 참조열: 페이지 1 이 자주 쓰이고, 3 과 1 에 쓰기가 있음 */
export const CLOCK_REFS: readonly PageRef[] = [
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

export function makeLoopRefs(pages: number, rounds: number): PageRef[] {
  const out: PageRef[] = [];
  for (let r = 0; r < rounds; r++) {
    for (let p = 1; p <= pages; p++) out.push({ page: p, write: false });
  }
  return out;
}

function nextUseIndex(refs: readonly PageRef[], from: number, page: number): number {
  for (let i = from + 1; i < refs.length; i++) {
    if (refs[i].page === page) return i;
  }
  return Infinity;
}

export function simulate(policy: Policy, frameCount: number, refs: readonly PageRef[]): SimResult {
  const slots: FrameSlot[] = Array.from({ length: frameCount }, () => ({
    page: null,
    loadedAt: -1,
    usedAt: -1,
    accessed: false,
    dirty: false,
  }));

  let hand = 0;
  let faults = 0;
  let hits = 0;
  let writeBacks = 0;
  const steps: StepRecord[] = [];

  for (let pos = 0; pos < refs.length; pos++) {
    const { page, write = false } = refs[pos];
    const hitIdx = slots.findIndex((s) => s.page === page);

    if (hitIdx >= 0) {
      hits++;
      slots[hitIdx].usedAt = pos;
      slots[hitIdx].accessed = true;
      if (write) slots[hitIdx].dirty = true;
      steps.push({
        pos,
        page,
        write,
        hit: true,
        victimPage: null,
        victimDirty: false,
        handAfter: hand,
        pagesAfter: slots.filter((s) => s.page !== null).map((s) => s.page as number),
      });
      continue;
    }

    faults++;
    let targetIdx = slots.findIndex((s) => s.page === null);
    let victimPage: number | null = null;
    let victimDirty = false;

    if (targetIdx < 0) {
      if (policy === "fifo") {
        targetIdx = 0;
        for (let i = 1; i < frameCount; i++) {
          if (slots[i].loadedAt < slots[targetIdx].loadedAt) targetIdx = i;
        }
      } else if (policy === "lru") {
        targetIdx = 0;
        for (let i = 1; i < frameCount; i++) {
          if (slots[i].usedAt < slots[targetIdx].usedAt) targetIdx = i;
        }
      } else if (policy === "opt") {
        targetIdx = 0;
        let farthest = nextUseIndex(refs, pos, slots[0].page as number);
        for (let i = 1; i < frameCount; i++) {
          const d = nextUseIndex(refs, pos, slots[i].page as number);
          if (d > farthest) {
            farthest = d;
            targetIdx = i;
          }
        }
      } else {
        // clock
        while (slots[hand].accessed) {
          slots[hand].accessed = false;
          hand = (hand + 1) % frameCount;
        }
        targetIdx = hand;
        hand = (hand + 1) % frameCount;
      }

      victimPage = slots[targetIdx].page;
      victimDirty = slots[targetIdx].dirty;
      if (victimDirty) writeBacks++;
    } else if (policy === "clock") {
      // Initial fill moves hand past filled slot only once full (keeps hand at 0 until wrap)
      hand = (targetIdx + 1) % frameCount;
    }

    slots[targetIdx] = {
      page,
      loadedAt: pos,
      usedAt: pos,
      accessed: true,
      dirty: write,
    };

    steps.push({
      pos,
      page,
      write,
      hit: false,
      victimPage,
      victimDirty,
      handAfter: hand,
      pagesAfter: slots.filter((s) => s.page !== null).map((s) => s.page as number),
    });
  }

  return { faults, hits, writeBacks, steps };
}

/** 결정적 LCG 무작위 참조열 생성기 (Belady 이상 현상 및 LRU 스택 성질 검증용) */
export function makeRandomRefs(seed: number, length: number, pageCount: number): PageRef[] {
  let s = seed >>> 0;
  const out: PageRef[] = [];
  for (let i = 0; i < length; i++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    out.push({ page: (s % pageCount) + 1, write: false });
  }
  return out;
}
