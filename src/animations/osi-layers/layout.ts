// OSI 장면의 배치 값(viewBox 단위)과 PDU 상자 배치 계산. 장면 부품과 배치 검사 테스트가 함께 쓴다.
// PDU 는 "상자 안에 상자"로 그린다: n계층 PDU 상자 = [n계층 헤더][안쪽 PDU 상자][n계층 트레일러].
// 자바로 치면 Composite 패턴의 크기 계산(안쪽부터 재귀로 폭과 높이를 더해 나간다)이다.
import type { Part } from "./frames";

export const VIEW_W = 640;
export const VIEW_H = 380;
export const STACK_W = 128;
export const ROW_H = 32;
export const TOP = 40;
export const LEFT_X = 8;
export const RIGHT_X = 504;
export const MID_X = 320;
export const WIRE_Y = 300;
/** 매체 이름 글자의 기준선. 매체 위 비트 묶음의 설명 두 줄 아래에 둔다 */
export const WIRE_LABEL_Y = WIRE_Y + 70;
/** PDU 와 계층 더미 사이에 남길 최소 여백 */
export const PDU_GAP = 8;
/** 가장 안쪽 데이터 상자와 비트 묶음의 높이 */
export const DATA_H = 22;
/** 감싸는 상자의 안쪽 여백: 가로, 세로 */
export const WRAP_PAD_X = 3;
export const WRAP_PAD_Y = 4;
/** 헤더, 안쪽 상자, 트레일러 사이 간격 */
export const WRAP_GAP = 2;
/** 설명 글자 줄 간격 */
export const CAPTION_LINE = 16;

/** 두 계층 더미 사이에 PDU 가 들어갈 수 있는 최대 폭 */
export const PDU_MAX_W = RIGHT_X - (LEFT_X + STACK_W) - PDU_GAP * 2;

export function rowY(layer: number): number {
  return TOP + (7 - layer) * ROW_H;
}

/** mono 12px 글자 한 자의 폭(약 7.2 단위) */
const CHAR_W = 7.2;

/** 헤더, 트레일러 칸 폭: 글자 수에 맞추되 최소 28 */
export function blockWidth(label: string): number {
  return Math.max(28, Math.round(label.length * CHAR_W + 12));
}

export function dataWidth(label: string): number {
  return Math.max(56, Math.round(label.length * CHAR_W + 16));
}

export type NestKind = "wrap" | "header" | "trailer" | "data";

/** 그릴 상자 하나 (PDU 왼쪽 위 기준 좌표) */
export interface NestBox {
  kind: NestKind;
  /** 조각 id (감싸는 상자는 `w<계층>`) */
  id: string;
  layer: number;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 감싸는 상자의 깊이 (0 = 가장 바깥) */
  depth: number;
}

export interface NestLayout {
  boxes: NestBox[];
  w: number;
  h: number;
}

/**
 * 조각 목록 [바깥 헤더 ... 안쪽 헤더, 데이터, 안쪽 트레일러 ... 바깥 트레일러] 을
 * 상자 안의 상자 배치로 바꾼다. 헤더가 있는 계층마다 감싸는 상자 하나가 생긴다.
 */
export function nestLayout(parts: readonly Part[]): NestLayout {
  const dataIndex = parts.findIndex((p) => p.kind === "data");
  const data = parts[dataIndex];
  const headers = parts.slice(0, dataIndex).filter((p) => p.kind === "header");
  const trailers = parts.slice(dataIndex + 1).filter((p) => p.kind === "trailer");

  let w = dataWidth(data.label);
  let h = DATA_H;
  let boxes: NestBox[] = [
    { kind: "data", id: data.id, layer: data.layer, label: data.label, x: 0, y: 0, w, h, depth: 0 },
  ];

  // 안쪽 헤더부터 바깥으로 감싼다
  for (const header of [...headers].reverse()) {
    const trailer = trailers.find((t) => t.layer === header.layer);
    const hw = blockWidth(header.label);
    const tw = trailer ? blockWidth(trailer.label) : 0;
    const innerX = WRAP_PAD_X + hw + WRAP_GAP;
    const shifted = boxes.map((b) => ({
      ...b,
      x: b.x + innerX,
      y: b.y + WRAP_PAD_Y,
      depth: b.depth + 1,
    }));
    const outerW = innerX + w + (trailer ? WRAP_GAP + tw : 0) + WRAP_PAD_X;
    const outerH = h + WRAP_PAD_Y * 2;
    const ring: NestBox[] = [
      {
        kind: "wrap",
        id: `w${header.layer}`,
        layer: header.layer,
        label: header.label,
        x: 0,
        y: 0,
        w: outerW,
        h: outerH,
        depth: 0,
      },
      {
        kind: "header",
        id: header.id,
        layer: header.layer,
        label: header.label,
        x: WRAP_PAD_X,
        y: WRAP_PAD_Y,
        w: hw,
        h,
        depth: 0,
      },
    ];
    if (trailer) {
      ring.push({
        kind: "trailer",
        id: trailer.id,
        layer: trailer.layer,
        label: trailer.label,
        x: innerX + w + WRAP_GAP,
        y: WRAP_PAD_Y,
        w: tw,
        h,
        depth: 0,
      });
    }
    boxes = [...ring, ...shifted];
    w = outerW;
    h = outerH;
  }
  return { boxes, w, h };
}

/** 비트 묶음 폭: 가장 바깥 PDU 폭과 비트 글자 폭 중 큰 쪽 (글자가 테두리에 닿지 않게) */
export function bitsWidth(parts: readonly Part[], sample: string): number {
  return Math.max(nestLayout(parts).w, Math.round(sample.length * CHAR_W + 20));
}
