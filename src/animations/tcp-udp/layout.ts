// TCP 와 UDP 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 왼쪽 보내는 쪽 상자, 가운데 네트워크 길 세 줄(데이터, 돌아가는 길, ACK), 오른쪽 받는 쪽 상자.
export const VIEW_W = 688;
export const VIEW_H = 182;

export const HOST_W = 168;
export const HOST_Y = 30;
export const HOST_H = 144;
export const SENDER_X = 8;
export const RECEIVER_X = VIEW_W - 8 - HOST_W;

/** 바이트 칸: 다섯 칸, 폭 26, 간격 4 */
export const CELL = 26;
export const CELL_GAP = 4;
export const CELL_ROW_W = 5 * CELL + 4 * CELL_GAP;
export function cellX(hostX: number, i: number): number {
  return hostX + (HOST_W - CELL_ROW_W) / 2 + i * (CELL + CELL_GAP);
}

/** 상자 안 줄 높이 */
export const TITLE_Y = HOST_Y + 18;
export const BYTES_Y = HOST_Y + 30;
export const SEQ_Y = BYTES_Y + CELL + 14;
export const INFO1_Y = SEQ_Y + 26;
export const INFO2_Y = INFO1_Y + 20;
/** 받는 쪽: 버퍼 줄, 그 아래 앱이 읽은 글자 줄 */
export const APP_LABEL_Y = SEQ_Y + 22;
export const APP_Y = APP_LABEL_Y + 8;

/** 네트워크 길: 상자 사이 */
export const LANE_X0 = SENDER_X + HOST_W + 12;
export const LANE_X1 = RECEIVER_X - 12;
export const PKT_W = 56;
export const PKT_H = 22;
export const DATA_LANE_Y = 60;
export const DETOUR_LANE_Y = 104;
export const ACK_LANE_Y = 148;
export const TIME_Y = 20;

/** 진행도 x(0 = 보낸 쪽, 1 = 받는 쪽)를 조각 상자 왼쪽 x 로 */
export function packetX(x: number): number {
  return LANE_X0 + x * (LANE_X1 - LANE_X0 - PKT_W);
}
