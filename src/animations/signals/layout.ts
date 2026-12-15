// 리눅스 프로세스와 시그널 장면의 배치 값(viewBox 단위). 넓은 배치(640)는 왼쪽 트리, 오른쪽 ps 표이고,
// 좁은 배치(400)는 트리 아래에 표를 둔다. 재생기 폭으로 둘 중 하나만 보인다(globals.css stage-only-*).
import type { SigScenario, SigState } from "./frames";

export interface SigLayout {
  w: number;
  h: number;
  /** 트리 두 열의 가운데 x */
  colX: readonly [number, number];
  /** 트리 단마다 상자 위 y */
  levelY: readonly number[];
  table: { x: number; y: number; cols: readonly [number, number, number, number] };
  /** 표 아래 두 줄(시그널, 종료 상태)의 글자 기준선 */
  infoY: readonly [number, number];
}

export const BOX_W = 140;
export const BOX_H = 40;
export const BADGE = 18;
export const ROW_H = 24;
export const TERM_Y = 8;
export const TERM_H = 26;
export const CHIP_H = 16;
export const MARGIN = 12;

export const WIDE: SigLayout = {
  w: 640,
  h: 284,
  colX: [90, 250],
  levelY: [52, 112, 172, 232],
  table: { x: 348, y: 52, cols: [44, 48, 44, 144] },
  infoY: [204, 228],
};

export const NARROW: SigLayout = {
  w: 400,
  h: 472,
  colX: [105, 295],
  levelY: [52, 112, 172, 232],
  table: { x: MARGIN, y: 292, cols: [56, 60, 56, 204] },
  infoY: [438, 462],
};

/** 시나리오마다 PID 의 자리: [열, 단]. 입양된 401 은 PID 1 아래 둘째 열로 옮긴다 */
const SPOTS: Record<SigScenario, Record<number, readonly [0 | 1, number]>> = {
  reap: { 1: [0, 0], 100: [0, 1], 200: [0, 2] },
  kill: { 1: [0, 0], 100: [0, 1], 300: [0, 2], 301: [1, 2] },
  orphan: { 1: [0, 0], 100: [0, 1], 400: [0, 2], 401: [0, 3] },
};

/** 트리 상자 왼쪽 위 (x, y). reap 과 kill 은 PID 1, bash 를 두 열 가운데에 둔다 */
export function boxAt(layout: SigLayout, s: SigState, pid: number): { x: number; y: number } {
  const p = s.procs.find((q) => q.pid === pid);
  let [col, level] = SPOTS[s.scenario][pid] ?? [0, 0];
  if (s.scenario === "orphan" && pid === 401 && p?.ppid === 1) [col, level] = [1, 1];
  const mid = (layout.colX[0] + layout.colX[1]) / 2;
  // 한 상자뿐인 줄은 두 열 가운데로: PID 1 줄, 만들기와 거두기 전체, 시그널 시나리오의 bash 줄
  const centered = level === 0 || s.scenario === "reap" || (s.scenario === "kill" && level === 1);
  const cx = centered ? mid : layout.colX[col];
  return { x: cx - BOX_W / 2, y: layout.levelY[level] };
}

/** 시그널 이름표 폭: 고정폭 11px 글자 수에 맞춘다 */
export const chipWidth = (text: string) => Math.ceil(text.length * 6.7) + 12;

export interface SignalGeometry {
  /** 화살 시작(보낸 쪽 상자 가장자리)과 끝(받는 쪽 상자 가장자리) */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  chip: { x: number; y: number; w: number; text: string };
}

/**
 * 시그널은 이 장면에서 늘 부모와 자식 사이로 간다(kill 은 bash 에서 자식으로, SIGCHLD 는 자식에서 부모로).
 * 그래서 트리 간선 위에 주황 점선을 겹쳐 긋고, 이름표는 단 사이 틈에서 간선의 바깥쪽(자식이 왼쪽이면 왼쪽)에 둔다:
 * 제 선과 이웃 간선(두 자식 중 다른 쪽)을 덮지 않는다.
 */
export function signalGeometry(layout: SigLayout, s: SigState): SignalGeometry | null {
  const sig = s.signal;
  if (!sig) return null;
  if (!s.procs.some((p) => p.pid === sig.from) || !s.procs.some((p) => p.pid === sig.to))
    return null;
  const a = boxAt(layout, s, sig.from);
  const b = boxAt(layout, s, sig.to);
  const down = b.y > a.y;
  const x1 = a.x + BOX_W / 2;
  const y1 = down ? a.y + BOX_H : a.y;
  const x2 = b.x + BOX_W / 2;
  const y2 = down ? b.y : b.y + BOX_H;
  const text = `${sig.name} ${sig.num}`;
  const w = chipWidth(text);
  const parentX = down ? x1 : x2;
  const childX = down ? x2 : x1;
  // 단 사이 틈(20)은 이름표(16)보다 조금 넓을 뿐이라, 비스듬한 선의 가로 범위 안에 두면 제 선을 덮는다.
  // 그래서 선의 가로 범위 바깥(자식 쪽)에 둔다. 곧은 선이면 오른쪽에 붙인다
  const x =
    childX < parentX ? Math.min(x1, x2) - 6 - w : childX > parentX ? Math.max(x1, x2) + 6 : x1 + 8;
  return { x1, y1, x2, y2, chip: { x, y: (y1 + y2) / 2 - CHIP_H / 2, w, text } };
}
