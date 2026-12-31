// 장면 캔버스의 크기와 글자 크기 맞추기 (ADR-0015). 모든 레슨의 장면은 이 두 크기 가운데 하나로만 그린다.
// 자바로 치면 모든 장면이 함께 쓰는 상수 클래스다. 장면마다 크기를 정하던 layout.ts 를 대신한다.

import { textUnits } from "./letters";

export { textUnits };

/** 그리는 사람이 받는 캔버스. 좌표의 원점은 왼쪽 위, 가운데는 (cx, cy) */
export interface StageView {
  w: number;
  h: number;
  cx: number;
  cy: number;
  narrow: boolean;
  /** 넓은 캔버스의 값과 좁은 캔버스의 값 가운데 하나 */
  pick: <T>(wide: T, narrow: T) => T;
}

const makeView = (w: number, h: number, narrow: boolean): StageView => ({
  w,
  h,
  cx: w / 2,
  cy: h / 2,
  narrow,
  pick: (wide, small) => (narrow ? small : wide),
});

/** 넓은 재생기(600px 이상) */
export const WIDE_VIEW = makeView(960, 540, false);
/** 휴대폰 */
export const NARROW_VIEW = makeView(400, 460, true);
export const VIEWS = [WIDE_VIEW, NARROW_VIEW] as const;

/** 그림이 닿지 않게 비워 두는 가장자리 */
export const SAFE = { wide: 40, narrow: 12 } as const;
/** 캔버스 안 글자의 하한 (넓은 쪽 1단위 = 큰 창에서 1px) */
export const MIN_TEXT = { wide: 15, narrow: 12 } as const;
/** 글자와 상자의 옆 끝 사이. 흰 테를 두르느라 앞면이 들어가도 이만큼은 남는다 */
export const CLEAR = { wide: 3, narrow: 2 } as const;

export interface Point {
  x: number;
  y: number;
}

/** 폭 안에 들어가는 글자 크기. size 에서 시작해 넘치면 줄이고 min 에서 멈춘다 */
export function fitSize(text: string, width: number, size: number, min: number, mono = false) {
  const units = textUnits(text, mono);
  if (units * size <= width) return size;
  return Math.max(min, Math.floor((width / units) * 2) / 2);
}

/** 폭이 width 인 것의 가운데를 x 에 두되, 비워 두는 가장자리를 넘지 않게 옮긴다 */
export function keepIn(v: StageView, x: number, width: number): number {
  const edge = v.pick(SAFE.wide, SAFE.narrow) + width / 2;
  return Math.min(v.w - edge, Math.max(edge, x));
}

/** 가운데를 기준으로 n 개를 같은 간격으로 놓을 때 i 번째의 자리 */
export function spread(center: number, n: number, gap: number, i: number): number {
  return center + (i - (n - 1) / 2) * gap;
}

/** 폭이 저마다 다른 것들을 center 를 가운데로 한 줄에 놓는다. 틈은 하나로 같거나, 사이마다 따로 준다 */
export function lay(center: number, widths: readonly number[], gap: number | readonly number[]) {
  const gapAfter = (i: number) =>
    i === widths.length - 1 ? 0 : typeof gap === "number" ? gap : gap[i];
  let left = center - widths.reduce((sum, w, i) => sum + w + gapAfter(i), 0) / 2;
  return widths.map((w, i) => {
    const x = left + w / 2;
    left += w + gapAfter(i);
    return { x, w };
  });
}
