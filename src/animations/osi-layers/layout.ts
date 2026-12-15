// OSI 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
import type { Part } from "./frames";

export const VIEW_W = 640;
export const VIEW_H = 356;
export const STACK_W = 128;
export const ROW_H = 32;
export const TOP = 40;
export const LEFT_X = 8;
export const RIGHT_X = 504;
export const MID_X = 320;
export const PART_H = 24;
export const WIRE_Y = 300;
/** 매체 이름 글자의 기준선. 매체 위 비트 묶음의 설명 글자(WIRE_Y + 30 근처)와 겹치지 않게 더 아래에 둔다 */
export const WIRE_LABEL_Y = WIRE_Y + 52;
/** PDU 와 계층 더미 사이에 남길 최소 여백 */
export const PDU_GAP = 8;

export function rowY(layer: number): number {
  return TOP + (7 - layer) * ROW_H;
}

/** 조각 폭: 데이터는 글자 수에 맞추고(mono 12px 약 7.2 단위), 헤더와 트레일러는 고정 */
export function partWidth(part: Part): number {
  if (part.kind === "data") return Math.max(56, Math.round(part.label.length * 7.2) + 16);
  return part.kind === "trailer" ? 34 : 36;
}

/** 비트 묶음 폭: 프레임 폭과 비트 글자 폭 중 큰 쪽 (글자가 테두리에 닿지 않게) */
export function bitsWidth(parts: readonly Part[], sample: string): number {
  return Math.max(pduWidth(parts), Math.round(sample.length * 7.2) + 20);
}

export function pduWidth(parts: readonly Part[]): number {
  return parts.reduce((sum, p) => sum + partWidth(p), 0);
}

/** 두 계층 더미 사이에 PDU 가 들어갈 수 있는 최대 폭 */
export const PDU_MAX_W = RIGHT_X - (LEFT_X + STACK_W) - PDU_GAP * 2;
