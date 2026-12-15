// 윈도우 레지스트리 장면의 배치 값(viewBox 단위). 넓은 배치(640)는 위에 명령 줄, 왼쪽 키 트리, 오른쪽 메모와 결과,
// 아래에 찾은 키의 값 표(이름, 종류, 데이터). 좁은 배치(400)는 명령 줄을 두 줄로, 트리 아래 메모와 결과,
// 값 표는 값마다 두 줄(이름과 종류, 그 아래 데이터)로 쌓는다(ADR-0008).

export interface RegLayout {
  w: number;
  h: number;
  query: { y: number; h: number; twoLines: boolean };
  tree: { x: number; y: number; w: number };
  notes: { x: number; y: number };
  result: { x: number; y: number };
  table: { x: number; titleY: number; y: number; cols: readonly number[]; dataBelow: boolean };
}

export const MARGIN = 12;
export const ROW = 20;
export const INDENT = 16;
/** 줄 안: 접기 삼각형, 폴더 그림, 이름의 x (줄 왼쪽 + 깊이 * INDENT 에서) */
export const TOGGLE_DX = 6;
export const FOLDER_DX = 14;
export const NAME_DX = 32;
export const NOTE_GAP = 44;
export const TABLE_ROW = 22;
export const BITS_W = 76;
export const BITS_H = 18;
export const MAX_ROWS = 12;
export const MAX_VALUES = 3;

export const WIDE: RegLayout = {
  w: 640,
  h: 410,
  query: { y: 8, h: 26, twoLines: false },
  tree: { x: MARGIN, y: 44, w: 280 },
  notes: { x: 312, y: 62 },
  result: { x: 312, y: 236 },
  table: { x: MARGIN, titleY: 306, y: 314, cols: [140, 140, 336], dataBelow: false },
};

export const NARROW: RegLayout = {
  w: 400,
  h: 642,
  query: { y: 8, h: 44, twoLines: true },
  tree: { x: MARGIN, y: 62, w: 376 },
  notes: { x: MARGIN, y: 322 },
  result: { x: MARGIN, y: 428 },
  table: { x: MARGIN, titleY: 474, y: 482, cols: [160, 216], dataBelow: true },
};

/** 좁은 배치의 명령 줄 두 줄: 첫 " /" 앞에서 자른다 */
export function splitQuery(q: string): [string, string] {
  const i = q.indexOf(" /");
  return i < 0 ? [q, ""] : [q.slice(0, i), `  ${q.slice(i + 1)}`];
}
