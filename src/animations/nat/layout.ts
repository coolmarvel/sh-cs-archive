// NAT 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 위에 안쪽 망, R, 바깥을 세 열로 놓고 가로 선으로 잇는다. 그 아래 패킷 한 줄, 체크섬이나 규칙 한 줄,
// NAT 표(줄마다 번호, 안쪽, 바깥, 상대, 종류).
// 좁은 배치(400): 안쪽 망, R, 바깥을 세 줄로 쌓고 세로 선으로 잇는다. 패킷은 두 줄(종류와 구간 / 출발과 도착),
// NAT 표는 줄마다 두 줄(번호, 안쪽, 바깥, 종류 / 상대).
import type { Host } from "./frames";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NatLayout {
  w: number;
  h: number;
  narrow: boolean;
  /** 안쪽 망과 바깥 상자, 그 이름표 기준선 */
  inside: Box;
  outside: Box;
  zoneLabelDy: number;
  /** 호스트 상자 (A, B, S, C) 와 R */
  hosts: Record<Exclude<Host, "R">, Box>;
  router: Box;
  /** R 상자 안 글자: 이름(가운데 또는 왼쪽), 안쪽 주소 줄, 바깥 주소 줄 */
  routerNameX: number;
  routerNameY: number;
  routerIpX: number;
  routerIp1Y: number;
  routerIp2Y: number;
  /** 링크: 호스트 쪽 끝과 R 쪽 끝 */
  links: Record<Exclude<Host, "R">, { x1: number; y1: number; x2: number; y2: number }>;
  /** 패킷: 종류 칩과 구간 글자, 출발 칸과 도착 칸 */
  kindChip: Box;
  routeX: number;
  routeY: number;
  srcBox: Box;
  dstBox: Box;
  /** 체크섬 또는 규칙 줄의 기준선, 체크섬 앞 이름표를 쓰는지 */
  noteY: number;
  notePrefix: boolean;
  /** NAT 표 */
  tableTitleY: number;
  tableX: number;
  headY: number;
  headH: number;
  rowY: number;
  /** 줄 하나의 위 칸 높이와 (좁은 배치) 상대 칸 높이 */
  rowH: number;
  peerH: number;
  /** 열 폭: 넓은 배치 번호, 안쪽, 바깥, 상대, 종류 / 좁은 배치 번호, 안쪽, 바깥, 종류 */
  cols: number[];
}

export const MONO = 0.6;
/** 글자 폭 어림: 한글 1em, 그 밖 고정폭 0.6em */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * MONO), 0);

export const ROWS_MAX = 2;
export const HOST_H = 40;

const linkH = (from: Box, to: Box, y: number) => ({
  x1: from.x + from.w,
  y1: y,
  x2: to.x,
  y2: y,
});

const WIDE_HOSTS = {
  A: { x: 24, y: 36, w: 176, h: HOST_H },
  B: { x: 24, y: 88, w: 176, h: HOST_H },
  S: { x: 440, y: 36, w: 176, h: HOST_H },
  C: { x: 440, y: 88, w: 176, h: HOST_H },
};
const WIDE_ROUTER = { x: 248, y: 36, w: 144, h: 92 };

export const WIDE: NatLayout = {
  w: 640,
  h: 318,
  narrow: false,
  inside: { x: 8, y: 8, w: 208, h: 128 },
  outside: { x: 424, y: 8, w: 208, h: 128 },
  zoneLabelDy: 18,
  hosts: WIDE_HOSTS,
  router: WIDE_ROUTER,
  routerNameX: 320,
  routerNameY: 60,
  routerIpX: 262,
  routerIp1Y: 86,
  routerIp2Y: 110,
  links: {
    A: linkH(WIDE_HOSTS.A, WIDE_ROUTER, 56),
    B: linkH(WIDE_HOSTS.B, WIDE_ROUTER, 108),
    S: { x1: WIDE_HOSTS.S.x, y1: 56, x2: WIDE_ROUTER.x + WIDE_ROUTER.w, y2: 56 },
    C: { x1: WIDE_HOSTS.C.x, y1: 108, x2: WIDE_ROUTER.x + WIDE_ROUTER.w, y2: 108 },
  },
  kindChip: { x: 8, y: 152, w: 72, h: 24 },
  routeX: 508,
  routeY: 168,
  srcBox: { x: 92, y: 152, w: 196, h: 24 },
  dstBox: { x: 300, y: 152, w: 196, h: 24 },
  noteY: 200,
  notePrefix: true,
  tableTitleY: 228,
  tableX: 8,
  headY: 236,
  headH: 22,
  rowY: 258,
  rowH: 24,
  peerH: 0,
  cols: [28, 156, 160, 140, 72],
};

const NARROW_HOSTS = {
  A: { x: 20, y: 34, w: 172, h: HOST_H },
  B: { x: 208, y: 34, w: 172, h: HOST_H },
  S: { x: 20, y: 194, w: 172, h: HOST_H },
  C: { x: 208, y: 194, w: 172, h: HOST_H },
};
const NARROW_ROUTER = { x: 100, y: 100, w: 200, h: 48 };
const midX = (b: Box) => b.x + b.w / 2;

export const NARROW: NatLayout = {
  w: 400,
  h: 500,
  narrow: true,
  inside: { x: 8, y: 8, w: 384, h: 76 },
  outside: { x: 8, y: 168, w: 384, h: 76 },
  zoneLabelDy: 17,
  hosts: NARROW_HOSTS,
  router: NARROW_ROUTER,
  routerNameX: 120,
  routerNameY: 129,
  routerIpX: 142,
  routerIp1Y: 119,
  routerIp2Y: 139,
  links: {
    A: { x1: midX(NARROW_HOSTS.A), y1: 74, x2: midX(NARROW_HOSTS.A), y2: 100 },
    B: { x1: midX(NARROW_HOSTS.B), y1: 74, x2: midX(NARROW_HOSTS.B), y2: 100 },
    S: { x1: midX(NARROW_HOSTS.S), y1: 194, x2: midX(NARROW_HOSTS.S), y2: 148 },
    C: { x1: midX(NARROW_HOSTS.C), y1: 194, x2: midX(NARROW_HOSTS.C), y2: 148 },
  },
  kindChip: { x: 8, y: 260, w: 72, h: 24 },
  routeX: 92,
  routeY: 276,
  srcBox: { x: 8, y: 292, w: 188, h: 24 },
  dstBox: { x: 204, y: 292, w: 188, h: 24 },
  noteY: 340,
  notePrefix: false,
  tableTitleY: 368,
  tableX: 8,
  headY: 376,
  headH: 22,
  rowY: 398,
  rowH: 24,
  peerH: 22,
  cols: [28, 146, 150, 60],
};

/** 줄 i 의 위쪽 */
export const rowTop = (l: NatLayout, i: number) => l.rowY + i * (l.rowH + l.peerH);

/** 표 폭 */
export const tableW = (l: NatLayout) => l.cols.reduce((a, b) => a + b, 0);

/** 열 c 의 왼쪽 */
export const colX = (l: NatLayout, c: number) =>
  l.tableX + l.cols.slice(0, c).reduce((a, b) => a + b, 0);
