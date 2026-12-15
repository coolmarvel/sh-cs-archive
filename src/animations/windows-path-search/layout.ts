// 윈도우 실행 파일 찾기 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(660): 찾는 곳마다 한 줄에 순서, 역할, 폴더, 붙여 보는 이름 칩, 그 폴더의 tool 파일.
// 좁은 배치(400): 찾는 곳마다 두 줄. 윗줄에 순서, 역할, 폴더, 아랫줄에 이름 칩과 tool 파일.
// 환경 줄(PATH, PATHEXT)과 머리글도 두 줄로 나눈다.
export interface PsLayout {
  w: number;
  narrow: boolean;
  cmdY: number;
  envY: number;
  /** 좁은 배치에서 PATHEXT 를 놓는 둘째 환경 줄. 넓은 배치는 null(같은 줄에 띄워 둔다) */
  env2Y: number | null;
  headY: number;
  /** 이름 칩과 파일 머리글 줄 */
  head2Y: number;
  rowY: number;
  rowH: number;
  idxX: number;
  roleX: number;
  dirX: number;
  chipX0: number;
  filesX: number;
  /** 줄 위에서 윗줄, 아랫줄 글자 기준선까지 */
  line1Dy: number;
  line2Dy: number;
}

export const CHIP_W = 42;
export const CHIP_GAP = 4;
export const CHIP_H = 20;

export const WIDE: PsLayout = {
  w: 660,
  narrow: false,
  cmdY: 22,
  envY: 42,
  env2Y: null,
  headY: 66,
  head2Y: 66,
  rowY: 74,
  rowH: 28,
  idxX: 24,
  roleX: 44,
  dirX: 156,
  chipX0: 330,
  filesX: 520,
  line1Dy: 18,
  line2Dy: 18,
};

export const NARROW: PsLayout = {
  w: 400,
  narrow: true,
  cmdY: 22,
  envY: 42,
  env2Y: 60,
  headY: 84,
  head2Y: 100,
  rowY: 106,
  rowH: 48,
  idxX: 20,
  roleX: 38,
  dirX: 150,
  chipX0: 38,
  filesX: 234,
  line1Dy: 18,
  line2Dy: 40,
};

/** 결과 줄까지 포함한 높이: 줄 수에 따라 */
export const viewHeight = (l: PsLayout, rows: number) => l.rowY + rows * l.rowH + 40;

export const chipX = (l: PsLayout, i: number) => l.chipX0 + i * (CHIP_W + CHIP_GAP);

/** 줄 i 의 위쪽 */
export const rowTop = (l: PsLayout, i: number) => l.rowY + i * l.rowH;

/** 이름 칩의 위쪽: 그 칩이 놓인 글자 줄 가운데에 맞춘다 */
export const chipTop = (l: PsLayout, i: number) => rowTop(l, i) + l.line2Dy - 14;
