// 윈도우 경로 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 위 띠에 이름표와 경로를 한 줄에(전, 후 두 줄). 왼쪽에 정규화 5단계 + 볼륨 찾기,
// 오른쪽에 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표.
// 좁은 배치(400): 이름표를 경로 위 줄에 따로 두고 경로 글자를 12px 로 줄여 가장 긴 경로(49자)가 폭 안에 든다.
// 단계 묶음은 그림 폭 가득, 오른쪽 칸(현재 디렉터리, 드라이브별 현재 디렉터리, 볼륨 표)은 그 아래에 같은 차례로 쌓는다.
// 글자마다 x 를 고정 간격으로 주어 강조 칸이 글꼴과 상관없이 글자에 맞는다.
export interface WinLayout {
  w: number;
  h: number;
  narrow: boolean;
  /** 위 띠: 이름표 x, 글자 시작 x, 글자 간격, 경로 글자 크기, 두 줄의 이름표와 경로 기준선 */
  labelX: number;
  textX: number;
  ch: number;
  pathSize: number;
  label1: number;
  line1: number;
  label2: number;
  line2: number;
  hlH: number;
  /** 연결선이 띠 아래를 지나는 높이 */
  linkY: number;
  /** 왼쪽(좁은 배치는 가운데) 단계 묶음 */
  groupX: number;
  groupY: number;
  groupW: number;
  groupH: number;
  stepTop0: number;
  volumeTop: number;
  nameX: number;
  /** 단계 줄 위쪽에서 단계 이름(13px)과 결과 한 줄(12px)의 기준선까지. 휴대폰은 글자 상자를 정수 px 로
   * 올려 재서 좁은 배치는 두 줄 사이를 2 넓힌다(15 에서 2.5px 겹침, e2e) */
  nameDy: number;
  noteDy: number;
  stepRight: number;
  /** 연결선이 올라가는 x. 넓은 배치는 두 칸 사이 홈, 좁은 배치는 그림 왼쪽 가장자리 */
  gutterX: number;
  /** 오른쪽 칸(좁은 배치는 아래 칸) */
  cwdX: number;
  cwdLabelY: number;
  cwdY: number;
  drivesX: number;
  drivesLabelY: number;
  drivesTop: number;
  panelX: number;
  volumesLabelY: number;
  volumesHeadY: number;
  volumesTop: number;
}

export const STEP_H = 38;
export const TABLE_ROW = 20;
/** 드라이브 문자에서 디렉터리 칸까지, 볼륨 이름에서 장치 칸까지의 거리 */
export const DRIVE_DX = 40;
export const DEVICE_DX = 120;

const GROUP_HEAD = 22;
const GROUP_H = GROUP_HEAD + 5 * STEP_H + 6;

const WIDE_GROUP_Y = 72;
const WIDE_VOLUME_TOP = WIDE_GROUP_Y + GROUP_H + 10;
const WIDE_PANEL_X = 336;
export const WIDE: WinLayout = {
  w: 640,
  h: WIDE_VOLUME_TOP + STEP_H + 8,
  narrow: false,
  labelX: 8,
  textX: 64,
  ch: 8,
  pathSize: 13,
  label1: 24,
  line1: 24,
  label2: 50,
  line2: 50,
  hlH: 18,
  linkY: 62,
  groupX: 8,
  groupY: WIDE_GROUP_Y,
  groupW: 308,
  groupH: GROUP_H,
  stepTop0: WIDE_GROUP_Y + GROUP_HEAD,
  volumeTop: WIDE_VOLUME_TOP,
  nameX: 44,
  nameDy: 17,
  noteDy: 32,
  stepRight: 8 + 308 - 4,
  gutterX: 322,
  cwdX: WIDE_PANEL_X,
  cwdLabelY: 86,
  cwdY: 106,
  drivesX: WIDE_PANEL_X,
  drivesLabelY: 136,
  drivesTop: 156,
  panelX: WIDE_PANEL_X,
  volumesLabelY: 208,
  volumesHeadY: 226,
  volumesTop: 246,
};

const N_W = 400;
const N_GROUP_Y = 88;
const N_VOLUME_TOP = N_GROUP_Y + GROUP_H + 10;
const N_CWD_LABEL_Y = N_VOLUME_TOP + STEP_H + 26;
const N_DRIVES_LABEL_Y = N_CWD_LABEL_Y + 50;
const N_VOLUMES_LABEL_Y = N_DRIVES_LABEL_Y + 20 + TABLE_ROW + 32;
export const NARROW: WinLayout = {
  w: N_W,
  h: N_VOLUMES_LABEL_Y + 38 + 3 * TABLE_ROW + 12,
  narrow: true,
  labelX: 8,
  textX: 10,
  ch: 7.2,
  pathSize: 12,
  label1: 14,
  line1: 30,
  label2: 50,
  line2: 66,
  hlH: 17,
  linkY: 78,
  groupX: 8,
  groupY: N_GROUP_Y,
  groupW: N_W - 16,
  groupH: GROUP_H,
  stepTop0: N_GROUP_Y + GROUP_HEAD,
  volumeTop: N_VOLUME_TOP,
  nameX: 44,
  nameDy: 16,
  noteDy: 33,
  stepRight: N_W - 8 - 4,
  gutterX: 4,
  cwdX: 14,
  cwdLabelY: N_CWD_LABEL_Y,
  cwdY: N_CWD_LABEL_Y + 20,
  drivesX: 14,
  drivesLabelY: N_DRIVES_LABEL_Y,
  drivesTop: N_DRIVES_LABEL_Y + 20,
  panelX: 14,
  volumesLabelY: N_VOLUMES_LABEL_Y,
  volumesHeadY: N_VOLUMES_LABEL_Y + 18,
  volumesTop: N_VOLUMES_LABEL_Y + 38,
};

/** 단계 i(1-6)의 줄 위쪽 */
export function stepTop(l: WinLayout, stage: number): number {
  return stage <= 5 ? l.stepTop0 + (stage - 1) * STEP_H : l.volumeTop;
}

/** 글자 i 의 왼쪽 x */
export function charX(l: WinLayout, i: number): number {
  return l.textX + i * l.ch;
}

/** 글자마다의 x 목록 (SVG text 의 x 속성) */
export function charXs(l: WinLayout, text: string): string {
  return Array.from(text, (_, i) => charX(l, i)).join(" ");
}

/** 비례 글꼴 글자 폭 어림값: 한글은 글자 크기만큼, 그 밖은 0.6배 (넉넉하게) */
export function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += /[ㄱ-힣]/.test(ch) ? size : size * 0.6;
  return Math.round(w);
}

/** 오른쪽 칸의 한 줄: 강조 상자의 x, 폭과 글자 기준선 y */
export interface RowBox {
  x: number;
  w: number;
  y: number;
}

/** 줄 이름: 프로세스 현재 디렉터리, 드라이브 C, D, 또는 볼륨 표의 몇째 줄 */
export function rowBox(l: WinLayout, row: "process" | "C" | "D" | number): RowBox {
  const [x, y] =
    row === "process"
      ? [l.cwdX, l.cwdY]
      : row === "C" || row === "D"
        ? [l.drivesX, l.drivesTop + (row === "C" ? 0 : TABLE_ROW)]
        : [l.panelX, l.volumesTop + row * TABLE_ROW];
  return { x: x - 6, w: l.w - x + 2, y };
}

/**
 * 오른쪽 칸 줄에서 띠 아래 글자 범위 가운데까지 꺾인 연결선.
 * 넓은 배치는 두 칸 사이 홈을, 좁은 배치는 그림 왼쪽 가장자리를 따라 올라간다.
 */
export function linkPath(l: WinLayout, row: RowBox, targetX: number): string {
  return `M${row.x} ${row.y - 5} H${l.gutterX} V${l.linkY} H${targetX} V${l.line2 - l.pathSize + l.hlH}`;
}
