// 이더넷과 ARP 장면의 배치 값(viewBox 단위). 넓은 배치(688)는 위쪽에 호스트 넷, 가운데 스위치 막대와 판단 두 줄,
// 아래에 보내는 쪽의 ARP 캐시와 스위치 MAC 표를 나란히, 맨 아래에 선 위 프레임의 칸 한 줄.
// 좁은 배치(400)는 호스트 칸을 줄여(이름, IP 끝, MAC 끝) 한 줄에 두고 표를 위아래로, 프레임 칸을 두 줄로 쌓는다.
// 재생기 폭으로 둘 중 하나만 보인다(globals.css stage-only-*).

export interface TableBox {
  x: number;
  titleY: number;
  y: number;
  cols: readonly [number, number];
}

export interface FrameRow {
  headY: number;
  y: number;
  /** 칸: i 는 값 위치(0 목적지 MAC, 1 출발지 MAC, 2 타입, 3 내용) */
  cells: readonly { i: number; x: number; w: number }[];
}

export interface ArpLayout {
  w: number;
  h: number;
  host: { x0: number; gap: number; w: number; h: number; y: number; compact: boolean };
  sw: { y: number; h: number };
  /** 선 위 칩의 세로 가운데 */
  chipCy: number;
  decisionY: readonly [number, number];
  /** 줄인 호스트 칸을 풀어 쓰는 줄 (좁은 배치만) */
  legendY: number | null;
  arp: TableBox;
  mac: TableBox;
  frame: readonly FrameRow[];
}

export const ROW_H = 22;
export const FRAME_H = 24;
export const PORT_W = 22;
export const PORT_H = 16;
export const CHIP_W = 44;
export const CHIP_H = 18;

export const WIDE: ArpLayout = {
  w: 688,
  h: 376,
  host: { x0: 21, gap: 34, w: 136, h: 60, y: 10, compact: false },
  sw: { y: 122, h: 30 },
  chipCy: 96,
  decisionY: [176, 194],
  legendY: null,
  arp: { x: 21, titleY: 222, y: 230, cols: [160, 140] },
  mac: { x: 367, titleY: 222, y: 230, cols: [190, 110] },
  frame: [
    {
      headY: 340,
      y: 346,
      cells: [
        { i: 0, x: 21, w: 140 },
        { i: 1, x: 161, w: 140 },
        { i: 2, x: 301, w: 64 },
        { i: 3, x: 365, w: 302 },
      ],
    },
  ],
};

export const NARROW: ArpLayout = {
  w: 400,
  h: 506,
  host: { x0: 12, gap: 10, w: 86, h: 52, y: 8, compact: true },
  sw: { y: 112, h: 28 },
  chipCy: 86,
  decisionY: [162, 180],
  legendY: 204,
  arp: { x: 12, titleY: 228, y: 236, cols: [200, 176] },
  mac: { x: 12, titleY: 304, y: 312, cols: [256, 120] },
  frame: [
    {
      headY: 420,
      y: 426,
      cells: [
        { i: 0, x: 12, w: 150 },
        { i: 1, x: 162, w: 150 },
        { i: 2, x: 312, w: 76 },
      ],
    },
    { headY: 468, y: 474, cells: [{ i: 3, x: 12, w: 376 }] },
  ],
};

export const hostX = (l: ArpLayout, i: number) => l.host.x0 + i * (l.host.w + l.host.gap);
export const hostCx = (l: ArpLayout, i: number) => hostX(l, i) + l.host.w / 2;
