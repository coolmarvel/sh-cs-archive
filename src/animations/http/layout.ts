// HTTP 응답 읽기 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 맨 위 보낸 요청 칩 줄, 왼쪽 열에 받은 바이트(줄마다 위치, 글자, 줄 끝 칩, 바이트 수),
// 오른쪽 열에 파서 상태(단계, 상태 줄, 헤더 표, 규칙, 본문, 연결), 맨 아래 읽은 본문 한 줄.
// 좁은 배치(400): 요청 칩을 두 줄로, 받은 바이트를 전체 폭으로, 그 아래 파서 상태를 한 줄씩.

export interface HttpLayout {
  w: number;
  h: number;
  narrow: boolean;
  /** 보낸 요청: 이름표, 칩 줄. 넓은 배치는 칩을 옆으로, 좁은 배치는 아래로 잇는다 */
  reqLabelX: number;
  reqLabelY: number;
  chipX: number;
  chipY: number;
  chipH: number;
  chipStack: boolean;
  /** 받은 바이트 열 */
  colX: number;
  colW: number;
  headY: number;
  rowY: number;
  rowH: number;
  /** 위치(오른쪽 맞춤)의 오른쪽 끝, 줄 글자의 왼쪽 */
  offRight: number;
  textX: number;
  /** 파서 상태 */
  panelX: number;
  panelW: number;
  cellH: number;
  phaseY: number;
  statusY: number;
  /** 상태 줄 세 칸: 버전, 코드, 이유 문구 */
  statusCols: [number, number, number];
  classX: number;
  classY: number;
  fieldsY: number;
  nameW: number;
  ruleY: number;
  bodyY: number;
  connY: number;
  bodyLineY: number;
}

/** 받은 바이트 열에 놓는 줄 수의 최대 (chunked 의 조각 10개) */
export const SLOTS = 10;
export const FIELDS_MAX = 3;
export const PHASE_GAP = 2;
/** 줄 끝 칩: 오른쪽 끝은 열 오른쪽에서 이만큼 안쪽, 바이트 수는 열 오른쪽에서 4 안쪽 */
export const EOL_INSET = 42;
export const COUNT_INSET = 4;
export const EOL_GAP = 4;
export const EOL_PX = 11;

export const MONO = 0.6;
/** 글자 폭 어림: 한글 1em, 그 밖 고정폭 0.6em */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * MONO), 0);
export const chipW = (s: string) => Math.ceil(textW(s, 12)) + 14;
export const eolW = (s: string) => Math.ceil(textW(s, EOL_PX)) + 10;

export const WIDE: HttpLayout = {
  w: 640,
  h: 316,
  narrow: false,
  reqLabelX: 12,
  reqLabelY: 23,
  chipX: 76,
  chipY: 8,
  chipH: 22,
  chipStack: false,
  colX: 12,
  colW: 364,
  headY: 50,
  rowY: 56,
  rowH: 20,
  offRight: 42,
  textX: 50,
  panelX: 388,
  panelW: 240,
  cellH: 22,
  phaseY: 56,
  statusY: 84,
  statusCols: [72, 48, 120],
  classX: 392,
  classY: 124,
  fieldsY: 132,
  nameW: 136,
  ruleY: 204,
  bodyY: 232,
  connY: 260,
  bodyLineY: 304,
};

export const NARROW: HttpLayout = {
  w: 400,
  h: 532,
  narrow: true,
  reqLabelX: 8,
  reqLabelY: 23,
  chipX: 70,
  chipY: 8,
  chipH: 22,
  chipStack: true,
  colX: 8,
  colW: 384,
  headY: 76,
  rowY: 82,
  rowH: 20,
  offRight: 34,
  textX: 40,
  panelX: 8,
  panelW: 384,
  cellH: 22,
  phaseY: 292,
  statusY: 320,
  statusCols: [72, 48, 120],
  classX: 260,
  classY: 336,
  fieldsY: 348,
  nameW: 160,
  ruleY: 420,
  bodyY: 448,
  connY: 476,
  bodyLineY: 520,
};

/** 줄 칸 i 의 위쪽 */
export const slotTop = (l: HttpLayout, i: number) => l.rowY + i * l.rowH;

/** 요청 칩 i 의 왼쪽 위 (앞 칩들의 폭이 필요하다) */
export function chipPos(l: HttpLayout, widths: number[], i: number) {
  if (l.chipStack) return { x: l.chipX, y: l.chipY + i * (l.chipH + 4) };
  return { x: l.chipX + widths.slice(0, i).reduce((a, b) => a + b + 8, 0), y: l.chipY };
}

/** 단계 칸 i 의 왼쪽과 폭 */
export function phaseCell(l: HttpLayout, i: number) {
  const w = (l.panelW - 3 * PHASE_GAP) / 4;
  return { x: l.panelX + i * (w + PHASE_GAP), w };
}

/** 상태 줄 칸 c 의 왼쪽 */
export const statusX = (l: HttpLayout, c: number) =>
  l.panelX + l.statusCols.slice(0, c).reduce((a, b) => a + b, 0);

/** 줄 끝 칩 묶음의 오른쪽 끝과 바이트 수의 오른쪽 끝 */
export const eolRight = (l: HttpLayout) => l.colX + l.colW - EOL_INSET;
export const countRight = (l: HttpLayout) => l.colX + l.colW - COUNT_INSET;
