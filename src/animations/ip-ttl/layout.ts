// IP 헤더와 TTL 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위: 길(A, R1, R2, R3, B)과 그 위를 가는 패킷 칩. 아래: IPv4 헤더 20바이트 격자(한 줄 32비트, 다섯 줄)와 16진수 바이트.
// 넓은 배치(688)는 바이트를 격자 오른쪽에 줄마다 나란히, 좁은 배치(400)는 격자 아래에 다섯 줄로 쓰고, 노드 주소는
// 이웃끼리 겹치지 않게 두 줄로 엇갈려 쓴다. 좁은 격자는 비트 폭이 11.75 라 필드 이름을 10px 로 줄인다(Flags 칸 3비트).
import type { FieldKey } from "./frames";

export interface IpLayout {
  w: number;
  h: number;
  /** 길 */
  nodeW: number;
  nodeH: number;
  nodeY: number;
  nodeX0: number;
  nodeGap: number;
  /** 노드 주소 기준선: [짝수 번째, 홀수 번째] */
  addrY: readonly [number, number];
  chipW: number;
  chipH: number;
  chipY: number;
  /** 헤더 격자 */
  bitW: number;
  gridX: number;
  rulerY: number;
  gridY: number;
  rowH: number;
  /** 필드 이름 글자 크기(px)와 왼쪽 여백 */
  nameSize: number;
  namePad: number;
  /** 바이트 표: 머리 기준선, 첫 줄 기준선, 줄 간격, 왼쪽 x */
  hex: { x: number; headY: number; y0: number; dy: number };
  verifyY: number;
}

const GRID_ROWS = 5;

export const WIDE: IpLayout = (() => {
  const gridX = 24;
  const bitW = 14;
  const gridY = 106;
  const rowH = 30;
  return {
    w: 688,
    h: 292,
    nodeW: 72,
    nodeH: 26,
    nodeY: 34,
    nodeX0: 56,
    nodeGap: 144,
    addrY: [74, 74],
    chipW: 84,
    chipH: 20,
    chipY: 6,
    bitW,
    gridX,
    rulerY: 100,
    gridY,
    rowH,
    nameSize: 11,
    namePad: 4,
    hex: { x: gridX + 32 * bitW + 24, headY: 100, y0: gridY + 20, dy: rowH },
    verifyY: gridY + GRID_ROWS * rowH + 26,
  };
})();

export const NARROW: IpLayout = (() => {
  const gridX = 12;
  const bitW = 11.75;
  const gridY = 118;
  const rowH = 30;
  const gridEnd = gridY + GRID_ROWS * rowH;
  const hexHead = gridEnd + 24;
  return {
    w: 400,
    h: hexHead + 18 + 4 * 18 + 34,
    nodeW: 60,
    nodeH: 26,
    nodeY: 34,
    nodeX0: 44,
    nodeGap: 78,
    addrY: [74, 88],
    chipW: 84,
    chipH: 20,
    chipY: 6,
    bitW,
    gridX,
    rulerY: 112,
    gridY,
    rowH,
    nameSize: 10,
    namePad: 3,
    hex: { x: gridX, headY: hexHead, y0: hexHead + 18, dy: 18 },
    verifyY: hexHead + 18 + 4 * 18 + 24,
  };
})();

/** 노드 중심 x (0 = A ... 4 = B, 사이 값은 길 위) */
export function nodeX(pos: number, l: IpLayout = WIDE): number {
  return l.nodeX0 + pos * l.nodeGap;
}

/** RFC 791 3.1 그림 그대로: 줄, 시작 비트, 비트 폭 */
export const FIELD_LAYOUT: Record<
  FieldKey,
  { row: number; bit: number; bits: number; name: string }
> = {
  version: { row: 0, bit: 0, bits: 4, name: "Version" },
  ihl: { row: 0, bit: 4, bits: 4, name: "IHL" },
  tos: { row: 0, bit: 8, bits: 8, name: "ToS" },
  totalLength: { row: 0, bit: 16, bits: 16, name: "Total Length" },
  id: { row: 1, bit: 0, bits: 16, name: "Identification" },
  flags: { row: 1, bit: 16, bits: 3, name: "Flags" },
  fragOffset: { row: 1, bit: 19, bits: 13, name: "Fragment Offset" },
  ttl: { row: 2, bit: 0, bits: 8, name: "TTL" },
  protocol: { row: 2, bit: 8, bits: 8, name: "Protocol" },
  checksum: { row: 2, bit: 16, bits: 16, name: "Header Checksum" },
  src: { row: 3, bit: 0, bits: 32, name: "Source Address" },
  dst: { row: 4, bit: 0, bits: 32, name: "Destination Address" },
};

export function fieldBox(
  key: FieldKey,
  l: IpLayout = WIDE,
): { x: number; y: number; w: number; h: number } {
  const f = FIELD_LAYOUT[key];
  return {
    x: l.gridX + f.bit * l.bitW,
    y: l.gridY + f.row * l.rowH,
    w: f.bits * l.bitW,
    h: l.rowH,
  };
}

/** 바이트 표 한 줄의 x: 오프셋, 바이트 k */
export const hexOffsetX = (l: IpLayout) => l.hex.x;
export const hexByteX = (l: IpLayout, k: number) => l.hex.x + 36 + k * 30;
