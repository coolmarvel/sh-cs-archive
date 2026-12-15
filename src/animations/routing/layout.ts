// 라우팅 장면의 배치 두 가지 (ADR-0008). 위에 목적지 줄, 비트 비교 네 줄(목적지, 마스크, AND, 경로)과
// 접두사 길이만큼의 띠, 아래에 라우팅 표 다섯 줄과 상태 두 줄. 넓은 배치(640)는 비트 줄 옆에 점 십진수와
// 같음/다름 칩, 표는 다음 홉과 인터페이스를 따로 쓴다. 좁은 배치(400)는 점 십진수를 빼고(표의 AND 값 칸이
// 대신한다) 다음 홉과 인터페이스를 한 칸으로 합치며, R 과 R2 의 주소는 목적지 줄 아래 범례로 쓴다.
export interface RouteLayout {
  w: number;
  h: number;
  /** 목적지 줄과 A 줄의 기준선, 좁은 배치의 범례 줄 기준선(넓은 배치는 null) */
  titleY: number;
  legendY: number | null;
  /** 왼쪽 맞춤 x (표의 왼쪽 끝과 같다), 오른쪽 끝 x */
  left: number;
  right: number;
  bit: {
    binX: number;
    charW: number;
    rowY: readonly number[];
    /** 점 십진수 칸 x (좁은 배치는 null), 같음/다름 칩 x */
    dotX: number | null;
    chipX: number;
  };
  table: {
    x: number;
    y: number;
    cols: readonly number[];
    headH: number;
    rowH: number;
    /** 다음 홉과 인터페이스를 한 칸에 */
    merged: boolean;
  };
  statusY: readonly [number, number];
}

const CHAR_W = 12 * 0.6;
const ROW_H = 24;
const ROWS = 5;

const build = (
  w: number,
  cols: readonly number[],
  legend: boolean,
  nameW: number,
  dotted: boolean,
): RouteLayout => {
  const tableW = cols.reduce((a, b) => a + b, 0);
  const left = (w - tableW) / 2;
  const top = legend ? 74 : 58;
  const rowY = [0, 1, 2, 3].map((i) => top + i * 22);
  const binX = left + nameW;
  const binEnd = binX + 35 * CHAR_W;
  const dotX = dotted ? binEnd + 12 : null;
  const chipX = dotted ? binEnd + 12 + 15 * CHAR_W + 10 : binEnd + 6;
  const tableY = rowY[3] + 18;
  const end = tableY + 20 + ROWS * ROW_H;
  return {
    w,
    h: end + 54,
    titleY: 22,
    legendY: legend ? 40 : null,
    left,
    right: left + tableW,
    bit: { binX, charW: CHAR_W, rowY, dotX, chipX },
    table: { x: left, y: tableY, cols, headH: 20, rowH: ROW_H, merged: cols.length === 4 },
    statusY: [end + 22, end + 42],
  };
};

export const WIDE = build(640, [120, 150, 68, 110, 84], false, 56, true);
export const NARROW = build(400, [110, 88, 96, 70], true, 48, false);
