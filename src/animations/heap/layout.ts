// 힙 장면의 배치 값(viewBox 단위). 코드 패널 옆(넓은 재생기)과 아래(좁은 재생기) 모두 400 폭 하나로 그린다.
// 위에 완전 이진 트리(세 층, 7칸), 아래에 같은 원소의 배열(인덱스는 칸 아래), 맨 아래 변수 줄.
export const VIEW_W = 400;
export const VIEW_H = 292;
export const NODE_R = 17;
export const TREE_X0 = 20;
export const TREE_W = 360;
export const LEVEL_Y = [36, 94, 152] as const;
export const CELL_W = 44;
export const CELL_H = 34;
export const ARRAY_Y = 196;
export const INDEX_Y = ARRAY_Y + CELL_H + 16;
export const VARS_Y = 278;
export const CHIP = { x: 12, y: 8, h: 20 } as const;

export const level = (i: number) => Math.floor(Math.log2(i + 1));

/** 트리에서 인덱스 i 의 가운데 */
export function nodeAt(i: number): { x: number; y: number } {
  const lv = level(i);
  const pos = i - (2 ** lv - 1);
  const slot = TREE_W / 2 ** lv;
  return { x: TREE_X0 + (pos + 0.5) * slot, y: LEVEL_Y[lv] };
}

export const arrayX0 = (cap: number) => (VIEW_W - cap * CELL_W) / 2;
export const cellX = (cap: number, i: number) => arrayX0(cap) + i * CELL_W;

/** 꺼낸 값 칩 폭: 글자 수 어림 */
export const chipWidth = (text: string) =>
  Math.ceil([...text].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? 12 : 7.2), 0)) + 16;
