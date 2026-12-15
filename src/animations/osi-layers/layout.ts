// OSI 장면의 배치 값(viewBox 단위)과 배치 계산. 장면 부품과 배치 검사 테스트가 함께 쓴다.
// PDU 는 "상자 안에 상자"로 그린다: n계층 PDU 상자 = [n계층 헤더][안쪽 PDU 상자][n계층 트레일러].
// 자바로 치면 Composite 패턴의 크기 계산(안쪽부터 재귀로 폭과 높이를 더해 나간다)이다.
// 계층 더미는 TCP/IP 4계층(RFC 1122) 묶음 틀 안에 OSI 칸을 넣어, 두 모델의 대응을 한눈에 보이게 한다.
// 넓은 배치(688)는 두 계층 더미 사이에서 PDU 가 지금 계층 높이로 오르내리고, 좁은 배치(400, ADR-0008)는 두 더미를
// 위에 나란히, 매체 선을 그 아래, PDU 를 그 아래 전체 폭 띠에 둔다(높이는 고정, 지금 계층은 더미의 칸 색으로).
import { TCPIP_LAYERS, byteLines, type OsiState, type Part } from "./frames";

/** 그림 폭. 넓은 화면에서 1.2배 이상으로 보이게 688 을 넘기지 않는다 (DESIGN.md 17.4) */
export const VIEW_W = 688;
export const VIEW_H = 476;
export const STACK_W = 132;
export const ROW_H = 34;
/** 계층 더미(첫 묶음 틀)의 위쪽 */
export const STACK_TOP = 36;
/** 묶음 틀 위쪽의 이름 띠 높이 */
export const GROUP_TAB = 15;
/** 묶음 틀 사이 간격 */
export const GROUP_GAP = 8;
/** 묶음 틀이 칸 밖으로 나오는 여백 */
export const GROUP_PAD = 4;
export const LEFT_X = 8;
export const RIGHT_X = VIEW_W - 8 - STACK_W;
export const MID_X = VIEW_W / 2;
export const WIRE_Y = 400;
/** 매체 이름 글자의 기준선. 매체 위 비트 묶음의 설명 두 줄 아래에 둔다 */
export const WIRE_LABEL_Y = WIRE_Y + 64;
/** PDU 와 계층 더미 사이에 남길 최소 여백 */
export const PDU_GAP = 8;
/** 한 줄 상자(헤더, 글자 데이터, 비트 묶음)의 높이 */
export const DATA_H = 22;
/** 바이트 두 줄 데이터 상자의 높이와 줄 간격 */
export const DATA_H2 = 36;
export const DATA_LINE = 15;
/** 감싸는 상자의 안쪽 여백: 가로, 세로 */
export const WRAP_PAD_X = 3;
export const WRAP_PAD_Y = 4;
/** 헤더, 안쪽 상자, 트레일러 사이 간격 */
export const WRAP_GAP = 2;
/** 설명 글자 줄 간격 */
export const CAPTION_LINE = 16;
/** PDU 위 말풍선(이 계층이 보는 값)의 높이와 PDU 사이 간격 */
export const CALLOUT_H = 18;
export const CALLOUT_GAP = 6;
/** 6계층 글자 -> 바이트 표: 칸 폭, 줄 높이 */
export const STRIP_CELL_W = 24;
export const STRIP_ROW_H = 15;
export const STRIP_H = STRIP_ROW_H * 2;

/** 넓은 배치 범례 첫 줄 견본의 위쪽 (매체 선 바로 아래, 왼쪽) */
export const LEGEND_TOP = WIRE_Y + 10;
export const LEGEND_ROW = 18;

/** PDU 와 그 위아래 글자가 쓸 수 있는 가로 구간 */
export const MID_LEFT = LEFT_X + STACK_W + PDU_GAP;
export const MID_RIGHT = RIGHT_X - PDU_GAP;
/** 두 계층 더미 사이에 PDU 가 들어갈 수 있는 최대 폭 */
export const PDU_MAX_W = MID_RIGHT - MID_LEFT;

/** 묶음 틀마다 위쪽 좌표와 그 안의 OSI 계층 칸 위쪽 좌표 */
function stackGeometry() {
  const rows = new Map<number, number>();
  const groups: { id: string; top: number; bottom: number }[] = [];
  let y = STACK_TOP;
  for (const g of TCPIP_LAYERS) {
    const top = y;
    y += GROUP_TAB;
    for (let layer = g.from; layer >= g.to; layer--) {
      rows.set(layer, y);
      y += ROW_H;
    }
    groups.push({ id: g.id, top, bottom: y + GROUP_PAD - 1 });
    y += GROUP_GAP;
  }
  return { rows, groups };
}

const GEOMETRY = stackGeometry();

export function rowY(layer: number): number {
  const y = GEOMETRY.rows.get(layer);
  if (y === undefined) throw new Error(`없는 계층: ${layer}`);
  return y;
}

/** TCP/IP 묶음 틀의 위, 아래 (그 안에 이름 띠와 OSI 칸들) */
export function groupSpan(id: string): { top: number; bottom: number } {
  const g = GEOMETRY.groups.find((x) => x.id === id);
  if (!g) throw new Error(`없는 묶음: ${id}`);
  return g;
}

/** 계층 더미의 아래 끝 (매체 선이 시작하는 곳) */
export const STACK_BOTTOM = rowY(1) + ROW_H;

/** 배치 하나: 두 계층 더미, PDU 가 쓸 수 있는 가로 구간, 매체 선, 범례, (좁은 배치) PDU 띠 */
export interface OsiLayout {
  w: number;
  h: number;
  narrow: boolean;
  leftX: number;
  rightX: number;
  stackW: number;
  midX: number;
  midLeft: number;
  midRight: number;
  wireY: number;
  wireLabelY: number;
  legendX: number;
  legendTop: number;
  /** 좁은 배치: PDU 띠의 위쪽(말풍선 자리부터). 넓은 배치는 null (PDU 가 계층 높이를 따라간다) */
  bandTop: number | null;
}

export const WIDE: OsiLayout = {
  w: VIEW_W,
  h: VIEW_H,
  narrow: false,
  leftX: LEFT_X,
  rightX: RIGHT_X,
  stackW: STACK_W,
  midX: MID_X,
  midLeft: MID_LEFT,
  midRight: MID_RIGHT,
  wireY: WIRE_Y,
  wireLabelY: WIRE_LABEL_Y,
  legendX: LEFT_X,
  legendTop: LEGEND_TOP,
  bandTop: null,
};

/** 좁은 배치 PDU 띠: 위 말풍선(또는 6계층 바이트 표) 자리, 가장 높은 PDU, 아래 글자 두 줄 */
export const BAND_ABOVE = STRIP_H + CALLOUT_GAP;
export const BAND_PDU_H = 84;
export const BAND_BELOW = CAPTION_LINE * 2 + 4;
const N_STACK_W = 176;
const N_WIRE_Y = groupSpan("link").bottom + 19;
const N_BAND_TOP = N_WIRE_Y + 28;
const N_LEGEND_TOP = N_BAND_TOP + BAND_ABOVE + BAND_PDU_H + BAND_BELOW + 8;

export const NARROW: OsiLayout = {
  w: 400,
  h: N_LEGEND_TOP + 2 * LEGEND_ROW + 10 + 8,
  narrow: true,
  leftX: 12,
  rightX: 400 - 12 - N_STACK_W,
  stackW: N_STACK_W,
  midX: 200,
  midLeft: 8,
  midRight: 392,
  wireY: N_WIRE_Y,
  wireLabelY: N_WIRE_Y + 16,
  legendX: 8,
  legendTop: N_LEGEND_TOP,
  bandTop: N_BAND_TOP,
};

/** mono 글자 폭 어림값: 한글은 글자 크기만큼, 그 밖은 0.6배 */
export function monoWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += /[ㄱ-힣]/.test(ch) ? size : size * 0.6;
  return Math.round(w);
}

/** 헤더, 트레일러 칸 폭: 글자 수에 맞추되 최소 28 */
export function blockWidth(label: string): number {
  return Math.max(28, monoWidth(label, 12) + 12);
}

export function dataWidth(lines: readonly string[]): number {
  return Math.max(56, ...lines.map((l) => monoWidth(l, 12) + 16));
}

/** 데이터 상자에 쓸 줄: 7계층은 글자 그대로, 6계층부터는 UTF-8 바이트 두 줄 */
export function dataLines(label: string, view: OsiState["view"]): string[] {
  return view === "text" ? [label] : byteLines(label);
}

export type NestKind = "wrap" | "header" | "trailer" | "data";

/** 그릴 상자 하나 (PDU 왼쪽 위 기준 좌표) */
export interface NestBox {
  kind: NestKind;
  /** 조각 id (감싸는 상자는 `w<계층>`) */
  id: string;
  layer: number;
  label: string;
  /** 상자 안에 쓸 줄 (바이트 데이터는 두 줄) */
  lines: string[];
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
export function nestLayout(parts: readonly Part[], view: OsiState["view"] = "text"): NestLayout {
  const dataIndex = parts.findIndex((p) => p.kind === "data");
  const data = parts[dataIndex];
  const headers = parts.slice(0, dataIndex).filter((p) => p.kind === "header");
  const trailers = parts.slice(dataIndex + 1).filter((p) => p.kind === "trailer");

  const lines = dataLines(data.label, view);
  let w = dataWidth(lines);
  let h = lines.length > 1 ? DATA_H2 : DATA_H;
  let boxes: NestBox[] = [
    {
      kind: "data",
      id: data.id,
      layer: data.layer,
      label: data.label,
      lines,
      x: 0,
      y: 0,
      w,
      h,
      depth: 0,
    },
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
        lines: [],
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
        lines: [header.label],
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
        lines: [trailer.label],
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
export function bitsWidth(parts: readonly Part[], sample: string, view: OsiState["view"]): number {
  return Math.max(nestLayout(parts, view).w, monoWidth(sample, 12) + 20);
}

/** 말풍선 폭 (mono 11px 글자 + 좌우 여백) */
export function calloutWidth(text: string): number {
  return monoWidth(text, 11) + 12;
}

/** 6계층 글자 -> 바이트 표 폭 */
export function stripWidth(text: string): number {
  return Array.from(text).length * STRIP_CELL_W;
}

export interface PduPlacement {
  /** 가장 바깥 상자(또는 비트 묶음)의 폭, 높이, 왼쪽, 위쪽 */
  w: number;
  h: number;
  x0: number;
  top: number;
  /** 상자 위에 둘 것(말풍선 또는 글자 -> 바이트 표)의 높이 */
  above: number;
  /** 상자 아래 글자 두 줄(PDU 이름, 구성)의 높이 */
  below: number;
  nest: NestLayout;
}

/** 위에 두는 것: 6계층은 글자 -> 바이트 표, 그 밖은 말풍선 */
export function aboveHeight(state: OsiState): number {
  return (state.layer === 6 ? STRIP_H : CALLOUT_H) + CALLOUT_GAP;
}

/**
 * PDU 를 지금 계층 칸 높이에 맞춘다. 상자 가운데를 칸 가운데에 두되,
 * 위 말풍선과 아래 글자 두 줄까지 계층 더미 위쪽과 매체 선 사이에 들어가도록 밀어 넣는다.
 */
export function placePdu(state: OsiState, sample: string, l: OsiLayout = WIDE): PduPlacement {
  const nest = nestLayout(state.parts, state.view);
  const w = state.bits ? bitsWidth(state.parts, sample, state.view) : nest.w;
  const h = state.bits ? DATA_H : nest.h;
  const above = aboveHeight(state);
  const below = CAPTION_LINE * 2 + 4;
  if (l.bandTop !== null)
    return { w, h, x0: l.midX - w / 2, top: l.bandTop + BAND_ABOVE, above, below, nest };
  const centerY = state.layer === null ? WIRE_Y : rowY(state.layer) + ROW_H / 2;
  let top = centerY - h / 2;
  if (state.layer !== null) {
    const maxBottom = WIRE_Y - 8;
    if (top + h + below > maxBottom) top = maxBottom - h - below;
    const minTop = STACK_TOP - 4;
    if (top - above < minTop) top = minTop + above;
  }
  return { w, h, x0: MID_X - w / 2, top, above, below, nest };
}

/**
 * 말풍선 왼쪽 x: 이 계층 헤더가 있으면 그 헤더 위에 붙이고(지시선이 곧게 내려가게),
 * 없으면 가운데. 어느 쪽이든 두 계층 더미 사이를 벗어나지 않는다.
 */
export function calloutLeft(text: string, anchorX: number | null, l: OsiLayout = WIDE): number {
  const w = calloutWidth(text);
  const wanted = anchorX === null ? l.midX - w / 2 : anchorX - 18;
  return Math.min(Math.max(wanted, l.midLeft), l.midRight - w);
}
