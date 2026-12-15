// TCP 와 UDP 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(688): 왼쪽 보내는 쪽 상자, 가운데 네트워크 길 세 줄(데이터, 돌아가는 길, ACK), 오른쪽 받는 쪽 상자.
// 좁은 배치(400): 두 상자를 위에 나란히 두고 네트워크 길 세 줄을 그 아래에 그림 폭 가득 놓는다. 길은 그대로
// 왼쪽(보내는 쪽 아래)에서 오른쪽(받는 쪽 아래)으로 흐른다.
export interface TuLayout {
  w: number;
  h: number;
  hostW: number;
  hostY: number;
  senderX: number;
  receiverX: number;
  laneX0: number;
  laneX1: number;
  dataY: number;
  detourY: number;
  ackY: number;
  timeY: number;
}

/** 바이트 칸: 다섯 칸, 폭 26, 간격 4 */
export const CELL = 26;
export const CELL_GAP = 4;
export const CELL_ROW_W = 5 * CELL + 4 * CELL_GAP;
export const HOST_H = 144;
export const PKT_W = 56;
export const PKT_H = 22;
/** 길 사이 간격. 데이터 길에서 사라진 조각의 "손실" 글자(조각 위 끝 + 38)가 다음 길 이름보다 위에 온다 */
export const LANE_GAP = 44;

/** 상자 위 끝에서 상자 안 줄까지 */
export const TITLE_DY = 18;
export const BYTES_DY = 30;
export const SEQ_DY = BYTES_DY + CELL + 14;
export const INFO1_DY = SEQ_DY + 26;
export const INFO2_DY = INFO1_DY + 20;
/** 받는 쪽: 버퍼 줄, 그 아래 앱이 읽은 글자 줄 */
export const APP_LABEL_DY = SEQ_DY + 22;
export const APP_DY = APP_LABEL_DY + 8;

export function cellX(l: TuLayout, hostX: number, i: number): number {
  return hostX + (l.hostW - CELL_ROW_W) / 2 + i * (CELL + CELL_GAP);
}

/** 진행도 x(0 = 보낸 쪽, 1 = 받는 쪽)를 조각 상자 왼쪽 x 로 */
export function packetX(l: TuLayout, x: number): number {
  return l.laneX0 + x * (l.laneX1 - l.laneX0 - PKT_W);
}

const HOST_W = 168;
const WIDE_W = 688;
export const WIDE: TuLayout = {
  w: WIDE_W,
  h: 182,
  hostW: HOST_W,
  hostY: 30,
  senderX: 8,
  receiverX: WIDE_W - 8 - HOST_W,
  laneX0: 8 + HOST_W + 12,
  laneX1: WIDE_W - 8 - HOST_W - 12,
  dataY: 60,
  detourY: 60 + LANE_GAP,
  ackY: 60 + 2 * LANE_GAP,
  timeY: 20,
};

const NARROW_HOST_W = 186;
const NARROW_DATA_Y = 30 + HOST_H + 30;
export const NARROW: TuLayout = {
  w: 400,
  h: NARROW_DATA_Y + 2 * LANE_GAP + PKT_H + 10,
  hostW: NARROW_HOST_W,
  hostY: 30,
  senderX: 8,
  receiverX: 400 - 8 - NARROW_HOST_W,
  laneX0: 8,
  laneX1: 392,
  dataY: NARROW_DATA_Y,
  detourY: NARROW_DATA_Y + LANE_GAP,
  ackY: NARROW_DATA_Y + 2 * LANE_GAP,
  timeY: 20,
};
