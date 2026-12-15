// 목차 폭 범위 계산 (분할 막대가 쓰는 순수 함수). 상한은 "본문 열이 줄지 않는 만큼"이다.
export const NAV_MIN = 200;
export const NAV_DEFAULT = 288;
export const NAV_MAX = 480;

/** 창 폭과 본문 열 폭으로 지금 허용하는 목차 폭 범위를 구한다 */
export function navBounds(viewport: number, column: number): { min: number; max: number } {
  return { min: NAV_MIN, max: Math.max(NAV_MIN, Math.min(NAV_MAX, viewport - column)) };
}

export function clampNavWidth(width: number, viewport: number, column: number): number {
  const { min, max } = navBounds(viewport, column);
  return Math.round(Math.min(max, Math.max(min, width)));
}
