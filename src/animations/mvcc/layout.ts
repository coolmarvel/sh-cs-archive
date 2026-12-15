// MVCC 장면의 배치 두 가지 (ADR-0008). 맨 위 이번 단계를 일으킨 쪽(칩)과 SQL, 그 아래 T1, T2 상태와 T2 스냅숏,
// pg_xact 칩 줄, 페이지 표(lp, xmin, xmax, t_ctid, balance, T2 에게 보이나, 까닭), 맨 아래 결과.
// 넓은 배치(640)는 SQL 을 칩 오른쪽에, 까닭을 표의 마지막 칸에 둔다. 좁은 배치(400)는 SQL 을 칩 아래 줄에,
// 스냅숏을 상태 아래 줄에, 까닭을 줄마다 표 폭 가득한 아래 칸에 둔다.
export interface MvccLayout {
  w: number;
  h: number;
  chip: { x: number; y: number; h: number };
  sql: { x: number; y: number; step: number };
  statusY: number;
  /** T2 상태 글자 x */
  t2X: number;
  snap: { x: number; y: number };
  xactY: number;
  table: {
    x: number;
    y: number;
    cols: readonly number[];
    headH: number;
    rowH: number;
    /** 좁은 배치: 줄마다 아래에 붙는 까닭 칸 높이 (넓은 배치는 0, 까닭은 마지막 열) */
    reasonH: number;
  };
  resultY: number;
}

export const MARGIN = 12;
/** 상태 칩, pg_xact 칩, 결과 칩 높이 */
export const CHIP_H = 18;

const TABLE_ROWS = 2;

function build(w: number, narrow: boolean, cols: readonly number[]): MvccLayout {
  const sqlY = narrow ? 44 : 21;
  const statusY = sqlY + 18 + 29;
  const snapY = narrow ? statusY + 24 : statusY;
  const xactY = snapY + 26;
  const tableY = xactY + 14;
  const rowH = narrow ? 22 : 24;
  const reasonH = narrow ? 18 : 0;
  const tableW = cols.reduce((a, b) => a + b, 0);
  const tableEnd = tableY + 20 + TABLE_ROWS * (rowH + reasonH);
  return {
    w,
    h: tableEnd + 38,
    chip: { x: MARGIN, y: 8, h: CHIP_H },
    sql: { x: narrow ? MARGIN : 76, y: sqlY, step: 18 },
    statusY,
    t2X: 150,
    snap: { x: narrow ? MARGIN : 300, y: snapY },
    xactY,
    table: { x: (w - tableW) / 2, y: tableY, cols, headH: 20, rowH, reasonH },
    resultY: tableEnd + 26,
  };
}

export const WIDE = build(640, false, [36, 52, 52, 60, 64, 64, 284]);
export const NARROW = build(400, true, [32, 48, 48, 56, 60, 132]);
