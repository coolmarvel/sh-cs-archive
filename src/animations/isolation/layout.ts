// 격리 수준 장면의 배치 두 가지 (ADR-0008). 위에 격리 수준 줄과 행 버전 표(행, 확정 값, 확정 전 새 버전과 주인,
// 잠금), 아래에 T1, T2 세로줄. 두 줄은 같은 시간 축을 쓴다: 기록 줄 i 는 두 세로줄에서 같은 높이라 어느 쪽이 먼저
// 보냈는지 보인다. 넓은 배치(640)는 문장과 결과를 한 줄에, 좁은 배치(400)는 두 줄(문장 / 결과)에 쓴다.
export interface IsoLayout {
  w: number;
  h: number;
  levelY: number;
  table: { x: number; y: number; cols: readonly number[]; headH: number; rowH: number };
  lanes: readonly [number, number];
  laneW: number;
  /** 세로줄 머리(이름, 상태) 기준선, 스냅숏 줄 기준선 */
  headY: number;
  snapY: number;
  logTop: number;
  rowH: number;
  /** 결과를 문장 아래 줄에 쓰나 */
  twoLine: boolean;
}

export const MAX_ROWS = 11;
export const MAX_TABLE_ROWS = 2;
export const PAD = 6;

const base = (w: number, cols: readonly number[], twoLine: boolean, rowH: number): IsoLayout => {
  const tableW = cols.reduce((a, b) => a + b, 0);
  const tableY = 30;
  const headH = 20;
  const tRowH = 22;
  const laneW = (w - 24 - 12) / 2;
  const headY = tableY + headH + MAX_TABLE_ROWS * tRowH + 24;
  const logTop = headY + 30;
  return {
    w,
    h: logTop + MAX_ROWS * rowH + 8,
    levelY: 20,
    table: { x: (w - tableW) / 2, y: tableY, cols, headH, rowH: tRowH },
    lanes: [12, 12 + laneW + 12],
    laneW,
    headY,
    snapY: headY + 19,
    logTop,
    rowH,
    twoLine,
  };
};

export const WIDE = base(640, [72, 112, 184, 72], false, 26);
export const NARROW = base(400, [56, 88, 148, 64], true, 38);
