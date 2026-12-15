// 이더넷과 ARP 장면의 배치 값(viewBox 단위). 넓은 장면(688) 위쪽에 호스트 넷, 가운데 스위치 막대와 판단 두 줄,
// 아래에 A 의 ARP 캐시와 스위치 MAC 표, 맨 아래에 선 위의 프레임 칸.
export const VIEW_W = 688;
export const VIEW_H = 376;

export const HOST_W = 136;
export const HOST_H = 60;
export const HOST_GAP = 34;
export const HOST_Y = 10;
export const HOST_X0 = (VIEW_W - (4 * HOST_W + 3 * HOST_GAP)) / 2;
export const hostX = (i: number) => HOST_X0 + i * (HOST_W + HOST_GAP);
export const hostCx = (i: number) => hostX(i) + HOST_W / 2;

export const SWITCH_Y = 122;
export const SWITCH_H = 30;
export const PORT_W = 22;
export const PORT_H = 16;
export const CHIP_W = 44;
export const CHIP_H = 18;
/** 선 위 칩의 세로 가운데 */
export const CHIP_CY = (HOST_Y + HOST_H + SWITCH_Y) / 2;

export const DECISION_Y = [176, 194] as const;

export const TABLE_TITLE_Y = 222;
export const TABLE_Y = 230;
export const ROW_H = 22;
export const ARP_X = HOST_X0;
export const ARP_COLS = [160, 140] as const;
export const MAC_X = VIEW_W - HOST_X0 - 300;
export const MAC_COLS = [190, 110] as const;

export const FRAME_HEAD_Y = 340;
export const FRAME_Y = 346;
export const FRAME_H = 24;
export const FRAME_COLS = [140, 140, 64, 302] as const;
