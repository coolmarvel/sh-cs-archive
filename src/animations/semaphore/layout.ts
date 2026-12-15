// 세마포어와 생산자 소비자 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 세마포어 시나리오(스레드 둘) 넓은 배치(640): 왼쪽 P 칸, 가운데 버퍼 q 상자와 판정 칩, 오른쪽 C 칸, 아래 세마포어 상자 셋.
// if 로 기다림(스레드 셋) 넓은 배치: 위에 P, C1, C2 칸 셋, 아래 버퍼 q 상자와 모니터 상자(주인, 입구, 대기 집합).
// 좁은 배치(400): 위에서 아래로 P 칸, 버퍼 줄, 세마포어 상자 줄 또는 모니터, 소비자 칸(C1, C2 는 나란히).
// 높이는 시나리오마다 정한다(같은 시나리오 안에서는 단계마다 같다). 칸 머리와 코드 줄 규칙은 교착 상태 장면과 같다.
import type { Locale } from "@/lib/i18n/config";
import {
  CAPACITY,
  CODE,
  THREADS,
  type BufferScenario,
  type BufferState,
  type SemName,
  type ThreadName,
  type ThreadView,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 흰 글자 칩(12px 고정폭, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const CHIP_ROW = 26;
export const CHIP_GAP = 4;

export const LINE = 18;
export const HEAD_H = 32;
export const CODE_X = 12;
/** 스레드를 끝낸 예외 칩을 두는 칸 아래 줄 (if 로 기다림만) */
export const FOOT_H = 26;
export const SLOT = 40;
export const SLOT_GAP = 8;
export const Q_H = 88;
export const SEM_H = 58;
export const MON_H = 88;
const GAP = 12;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  w: number;
  h: number;
  narrow: boolean;
  panels: Partial<Record<ThreadName, Box>>;
  /** 버퍼 q 상자 */
  queue: Box;
  /** 세마포어 시나리오만 */
  sems: Partial<Record<SemName, Box>>;
  /** if 로 기다림만 */
  monitor: Box | null;
  /** 판정 칩 열 왼쪽 위 (세마포어 시나리오만) */
  chips: { x: number; y: number; w: number } | null;
}

const maxLines = (sc: BufferScenario) =>
  Math.max(...THREADS[sc].map((t) => (CODE[sc][t] ?? []).length));
const panelH = (sc: BufferScenario) =>
  HEAD_H + maxLines(sc) * LINE + 8 + (sc === "ifWait" ? FOOT_H : 0);

export function wide(sc: BufferScenario): Geometry {
  const ph = panelH(sc);
  if (sc === "ifWait") {
    const y = 8 + ph + GAP;
    return {
      w: 640,
      h: y + MON_H + 8,
      narrow: false,
      panels: {
        P: { x: 8, y: 8, w: 200, h: ph },
        C1: { x: 220, y: 8, w: 200, h: ph },
        C2: { x: 432, y: 8, w: 200, h: ph },
      },
      queue: { x: 8, y, w: 200, h: Q_H },
      sems: {},
      monitor: { x: 220, y, w: 412, h: MON_H },
      chips: null,
    };
  }
  const semY = 8 + ph + GAP;
  return {
    w: 640,
    h: semY + SEM_H + 8,
    narrow: false,
    panels: { P: { x: 8, y: 8, w: 200, h: ph }, C: { x: 432, y: 8, w: 200, h: ph } },
    queue: { x: 216, y: 8, w: 208, h: Q_H },
    sems: {
      empty: { x: 8, y: semY, w: 200, h: SEM_H },
      full: { x: 220, y: semY, w: 200, h: SEM_H },
      mutex: { x: 432, y: semY, w: 200, h: SEM_H },
    },
    monitor: null,
    chips: { x: 224, y: 8 + Q_H + 10, w: 192 },
  };
}

export function narrow(sc: BufferScenario): Geometry {
  const ph = panelH(sc);
  const qy = 8 + ph + 10;
  if (sc === "ifWait") {
    const cy = qy + MON_H + 10;
    return {
      w: 400,
      h: cy + ph + 8,
      narrow: true,
      panels: {
        P: { x: 8, y: 8, w: 384, h: ph },
        C1: { x: 8, y: cy, w: 188, h: ph },
        C2: { x: 204, y: cy, w: 188, h: ph },
      },
      queue: { x: 8, y: qy, w: 188, h: Q_H },
      sems: {},
      monitor: { x: 204, y: qy, w: 188, h: MON_H },
      chips: null,
    };
  }
  const semY = qy + Q_H + 10;
  const cy = semY + SEM_H + 10;
  return {
    w: 400,
    h: cy + ph + 8,
    narrow: true,
    panels: { P: { x: 8, y: 8, w: 384, h: ph }, C: { x: 8, y: cy, w: 384, h: ph } },
    queue: { x: 8, y: qy, w: 188, h: Q_H },
    sems: {
      empty: { x: 8, y: semY, w: 124, h: SEM_H },
      full: { x: 138, y: semY, w: 124, h: SEM_H },
      mutex: { x: 268, y: semY, w: 124, h: SEM_H },
    },
    monitor: null,
    chips: { x: 204, y: qy + 10, w: 188 },
  };
}

/** 코드 i 번째 줄(0부터)의 글자 기준선 */
export const codeY = (p: Box, i: number) => p.y + HEAD_H + i * LINE + 13;

/** 칸 머리: 이름, 상태 칩, 오른쪽 끝에 쥔 것 칩(mutex, q) */
export function headLayout(p: Box, th: ThreadView) {
  const nameX = p.x + 10;
  const stateX = nameX + Math.ceil(textW(th.name, 13)) + 8;
  const stateW = chipW(th.state);
  const holds: { label: string; x: number; w: number }[] = [];
  let right = p.x + p.w - 8;
  for (let i = th.holds.length - 1; i >= 0; i--) {
    const w = chipW(th.holds[i]);
    right -= w;
    holds.unshift({ label: th.holds[i], x: right, w });
    right -= CHIP_GAP;
  }
  return { nameX, stateX, stateW, holds };
}

/** 버퍼 칸 k(0부터)의 왼쪽 위 */
export function slotXY(q: Box, k: number) {
  const total = CAPACITY * SLOT + (CAPACITY - 1) * SLOT_GAP;
  return { x: q.x + (q.w - total) / 2 + k * (SLOT + SLOT_GAP), y: q.y + 34 };
}

/** 기다리는 스레드 칩 줄: 이름표 뒤에 칩을 차례로 */
export function chipRow(x0: number, label: string, names: readonly string[]) {
  let x = x0 + Math.ceil(textW(label, 11)) + 6;
  return names.map((n) => {
    const w = chipW(n);
    const at = { name: n, x, w };
    x += w + CHIP_GAP;
    return at;
  });
}

/** 모니터 상자의 입구 줄과 대기 집합 줄 칩이 같은 x 에서 시작하도록, 두 이름표 가운데 넓은 쪽 */
export const monitorLabel = (locale: Locale) => {
  const t = SEM_SCENE_TEXT[locale];
  return textW(t.waitSet, 11) >= textW(t.entry, 11) ? t.waitSet : t.entry;
};

export const SEM_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    permits: string;
    waiters: string;
    owner: (t: string) => string;
    free: string;
    monitor: string;
    entry: string;
    waitSet: string;
    stuck: string;
    dumped: string;
  }
> = {
  ko: {
    heading: "생산자와 소비자: 세마포어 둘과 뮤텍스, 그리고 모니터의 wait (예시 시각)",
    permits: "허가",
    waiters: "기다림",
    owner: (t) => `주인 ${t}`,
    free: "비어 있음",
    monitor: "모니터 q",
    entry: "입구",
    waitSet: "대기 집합",
    stuck: "모두 기다림",
    dumped: "교착 상태 보고 없음",
  },
  en: {
    heading:
      "Producer and consumer: two semaphores and a mutex, then a monitor's wait (example times)",
    permits: "permits",
    waiters: "waiting",
    owner: (t) => `owner ${t}`,
    free: "free",
    monitor: "monitor q",
    entry: "entry",
    waitSet: "wait set",
    stuck: "all waiting",
    dumped: "no deadlock found",
  },
};

/** 판정 칩: 모두 기다림(danger), 덤프에 교착 상태 보고 없음(warning) */
export function stateChips(
  s: BufferState,
  locale: Locale,
): { label: string; kind: "danger" | "warning" }[] {
  const t = SEM_SCENE_TEXT[locale];
  const out: { label: string; kind: "danger" | "warning" }[] = [];
  if (s.stuck) out.push({ label: t.stuck, kind: "danger" });
  if (s.dumped) out.push({ label: t.dumped, kind: "warning" });
  return out;
}
