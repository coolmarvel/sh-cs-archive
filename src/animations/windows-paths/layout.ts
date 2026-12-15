// 윈도우 경로 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위 띠: 경로 두 줄(전, 후). 글자마다 x 를 고정 간격으로 주어 강조 칸이 글꼴과 상관없이 글자에 맞는다.
// 왼쪽: 정규화 5단계 + 볼륨 찾기 목록. 오른쪽: 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표.
export const VIEW_W = 640;

/** 위 띠: 이름표 자리, 글자 시작, 글자 간격(13px mono 를 고정 간격으로), 두 줄 기준선 */
export const LABEL_X = 8;
export const TEXT_X = 64;
export const CH = 8;
export const LINE1_BASE = 24;
export const LINE2_BASE = 50;
export const HL_H = 18;
/** 연결선이 띠 아래를 지나는 높이 */
export const LINK_Y = 62;

/** 왼쪽 단계 목록 */
export const GROUP_X = 8;
export const GROUP_Y = 72;
export const GROUP_W = 308;
export const STEP_TOP = 94;
export const STEP_H = 38;
export const GROUP_H = STEP_TOP - GROUP_Y + 5 * STEP_H + 6;
export const VOLUME_TOP = GROUP_Y + GROUP_H + 10;
export const NAME_X = 44;
/** 단계 줄 글자가 넘지 말아야 할 오른쪽 끝 */
export const STEP_RIGHT = GROUP_X + GROUP_W - 4;

/** 오른쪽 칸 */
export const GUTTER_X = 322;
export const PANEL_X = 336;
export const CWD_LABEL_Y = 86;
export const CWD_Y = 106;
export const DRIVES_LABEL_Y = 136;
export const DRIVES_TOP = 156;
export const DRIVE_COL = PANEL_X + 40;
export const VOLUMES_LABEL_Y = 208;
export const VOLUMES_HEAD_Y = 226;
export const VOLUMES_TOP = 246;
export const DEVICE_COL = PANEL_X + 120;
export const TABLE_ROW = 20;

export const VIEW_H = VOLUME_TOP + STEP_H + 8;

/** 단계 i(1-6)의 줄 위쪽 */
export function stepTop(stage: number): number {
  return stage <= 5 ? STEP_TOP + (stage - 1) * STEP_H : VOLUME_TOP;
}

/** 글자 i 의 왼쪽 x */
export function charX(i: number): number {
  return TEXT_X + i * CH;
}

/** 글자마다의 x 목록 (SVG text 의 x 속성) */
export function charXs(text: string): string {
  return Array.from(text, (_, i) => charX(i)).join(" ");
}

/** 비례 글꼴 글자 폭 어림값: 한글은 글자 크기만큼, 그 밖은 0.6배 (넉넉하게) */
export function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += /[ㄱ-힣]/.test(ch) ? size : size * 0.6;
  return Math.round(w);
}

/** 오른쪽 칸 줄(y 기준선)에서 띠 아래 글자 범위 가운데까지 꺾인 연결선 */
export function linkPath(rowY: number, targetX: number): string {
  return `M${PANEL_X - 6} ${rowY - 5} H${GUTTER_X} V${LINK_Y} H${targetX} V${LINE2_BASE - 13 + HL_H}`;
}
