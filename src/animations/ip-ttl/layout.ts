// IP 헤더와 TTL 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위: 길(A, R1, R2, R3, B)과 그 위를 가는 패킷 칩. 아래: IPv4 헤더 20바이트 격자(한 줄 32비트, 다섯 줄)와 줄마다 16진수 바이트.
import type { FieldKey } from "./frames";

export const VIEW_W = 688;
export const VIEW_H = 292;

/** 길 */
export const NODE_W = 72;
export const NODE_H = 26;
export const NODE_Y = 34;
export const NODE_GAP = 144;
export const NODE_X0 = 56;
export const ADDR_Y = NODE_Y + NODE_H + 14;
export const CHIP_W = 84;
export const CHIP_H = 20;
export const CHIP_Y = 6;
/** 노드 중심 x (0 = A ... 4 = B, 사이 값은 길 위) */
export function nodeX(pos: number): number {
  return NODE_X0 + pos * NODE_GAP;
}

/** 헤더 격자 */
export const BIT_W = 14;
export const GRID_X = 24;
export const GRID_W = 32 * BIT_W;
export const RULER_Y = 100;
export const GRID_Y = 106;
export const ROW_H = 30;
export const HEX_X = GRID_X + GRID_W + 24;
export const VERIFY_Y = GRID_Y + 5 * ROW_H + 26;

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

export function fieldBox(key: FieldKey): { x: number; y: number; w: number; h: number } {
  const f = FIELD_LAYOUT[key];
  return { x: GRID_X + f.bit * BIT_W, y: GRID_Y + f.row * ROW_H, w: f.bits * BIT_W, h: ROW_H };
}
