// TCP 장면의 배치 (ADR-0008: 넓은 재생기 640, 좁은 재생기 400). 위에 두 끝의 상자, 그 아래 세로 레인 둘과
// 레인 사이의 비스듬한 조각 화살표(보낸 때와 닿은 때가 다르다는 것을 보인다), 아래에 조각 기록 표와 번호 표.
// 넓은 배치는 두 표를 나란히, 좁은 배치는 위아래로 둔다.
import type { LaneMark, Segment, Side, TcpState } from "./frames";

export interface TableBox {
  x: number;
  titleY: number;
  y: number;
  cols: number[];
}

export interface TcpLayout {
  w: number;
  h: number;
  /** 레인의 x: [클라이언트, 서버] */
  lane: [number, number];
  box: { w: number; h: number; y: number };
  /** 처음 상태 표시의 y */
  initY: number;
  /** 첫 조각을 보내는 y */
  segTop: number;
  /** 화살표가 레인 사이를 건너는 동안 내려가는 높이 */
  slope: number;
  /** 같은 쪽이 잇달아 보낼 때의 간격 */
  gap: number;
  /** TIME-WAIT 에서 CLOSED 까지(2MSL) */
  tail: number;
  laneBottom: number;
  log: TableBox;
  vars: TableBox;
  /** 번호 표 아래 설명 줄의 y (줄마다 하나) */
  legendY: number[];
}

export const ROW_H = 22;
/** 레인 표시 글자(고정폭 11px) */
export const MARK_PX = 11;
/** 화살표 위 플래그 글자(고정폭 12px)와 선 사이 */
export const LABEL_PX = 12;
export const LABEL_GAP = 5;
export const MAX_SEGMENTS = 4;

export const WIDE: TcpLayout = {
  w: 640,
  h: 436,
  lane: [170, 470],
  box: { w: 220, h: 62, y: 8 },
  initY: 92,
  segTop: 112,
  slope: 36,
  gap: 40,
  tail: 40,
  laneBottom: 278,
  log: { x: 12, titleY: 300, y: 308, cols: [28, 60, 84, 56, 56, 40] },
  vars: { x: 352, titleY: 300, y: 308, cols: [76, 64, 64, 64] },
  legendY: [392, 410, 428],
};

export const NARROW: TcpLayout = {
  w: 400,
  h: 590,
  lane: [104, 296],
  box: { w: 176, h: 62, y: 8 },
  initY: 92,
  segTop: 112,
  slope: 36,
  gap: 40,
  tail: 40,
  laneBottom: 278,
  log: { x: 12, titleY: 300, y: 308, cols: [28, 56, 92, 72, 72, 56] },
  vars: { x: 12, titleY: 444, y: 452, cols: [88, 96, 96, 96] },
  legendY: [542, 560, 578],
};

export const laneX = (l: TcpLayout, side: Side) => (side === "client" ? l.lane[0] : l.lane[1]);

/** 조각 i 를 보내는 y. 받은 쪽이 바로 답하면 닿은 자리에서, 같은 쪽이 잇달아 보내면 gap 아래에서 */
export function sendY(l: TcpLayout, segs: readonly Segment[], i: number): number {
  let y = l.segTop;
  for (let k = 1; k <= i; k++) y += segs[k].from !== segs[k - 1].from ? l.slope : l.gap;
  return y;
}

export function markY(l: TcpLayout, s: TcpState, m: LaneMark): number {
  const at = m.at;
  if (at.kind === "top") return l.initY;
  if (at.kind === "send") return sendY(l, s.segments, at.seg);
  if (at.kind === "arrive") return sendY(l, s.segments, at.seg) + l.slope;
  // 2MSL 뒤: 마지막 조각을 보낸 자리에서 tail 아래
  return sendY(l, s.segments, s.segments.length - 1) + l.tail;
}

export interface Arrow {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** 글자를 바로 세운 채 선을 따라 돌리는 각도(도) */
  angle: number;
  /** 글자 가운데(선 위 LABEL_GAP 만큼 띄운 기준선) */
  cx: number;
  cy: number;
}

export function arrowOf(l: TcpLayout, segs: readonly Segment[], i: number): Arrow {
  const g = segs[i];
  const x1 = laneX(l, g.from);
  const x2 = laneX(l, g.from === "client" ? "server" : "client");
  const y1 = sendY(l, segs, i);
  const y2 = y1 + l.slope;
  // 왼쪽에서 오른쪽으로 읽히게: 오른쪽에서 왼쪽으로 가는 선은 뒤집은 방향의 각도
  const [ax, ay, bx, by] = x1 < x2 ? [x1, y1, x2, y2] : [x2, y2, x1, y1];
  const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  // 선의 위쪽 법선 방향으로 LABEL_GAP
  const len = Math.hypot(bx - ax, by - ay);
  const nx = (by - ay) / len;
  const ny = -(bx - ax) / len;
  return { x1, y1, x2, y2, angle, cx: mx + nx * LABEL_GAP, cy: my + ny * LABEL_GAP };
}

/** 화살표 위 글자: 플래그, 데이터가 있으면 len */
export const arrowText = (g: Segment) => g.flags.join(", ") + (g.len > 0 ? ` len=${g.len}` : "");

export const sumTo = (cols: number[], i: number) => cols.slice(0, i).reduce((a, b) => a + b, 0);
