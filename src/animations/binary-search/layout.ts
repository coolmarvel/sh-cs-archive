// 이진 탐색 장면의 배치 값(viewBox 단위). 코드 패널 옆(넓은 재생기)과 아래(좁은 재생기) 모두 400 폭 하나로 그린다.
// 맨 위 부른 메서드와 살펴본 칸 수, 둘째 줄 이번 단계의 셈, 후보 구간 괄호, 배열 15칸과 반열린 구간의 끝 자리
// (a.length) 하나, 칸 아래 견줌 기호와 인덱스, lo, mid, hi 포인터 세 줄, 남은 후보 수의 기록, 돌려준 값 칩, 범례.
import type { Locale } from "@/lib/i18n/config";
import { josa } from "./frames";

export const VIEW_W = 400;
export const MARGIN = 8;
/** 15칸 + 끝 자리 하나 */
export const SLOTS = 16;
export const PITCH = 24;
export const CELL_W = 22;
export const CELL_H = 30;
export const ARRAY_X0 = (VIEW_W - SLOTS * PITCH) / 2;

/** 글자 줄의 기준선 y */
export const CALL_Y = 16;
export const CALC_Y = 36;
export const BRACKET_Y = 50;
export const BRACKET_LEG = 7;
export const CELL_Y = 62;
export const REL_Y = CELL_Y + CELL_H + 14;
export const INDEX_Y = REL_Y + 15;
export const POINTER_Y = { lo: INDEX_Y + 18, mid: INDEX_Y + 34, hi: INDEX_Y + 50 } as const;
export const LEFT_Y = POINTER_Y.hi + 26;
export const CHIP_Y = LEFT_Y + 12;
export const CHIP_H = 20;
export const LEGEND_Y = CHIP_Y + CHIP_H + 24;
export const LEGEND_BOX = 12;
export const NOTE_Y = LEGEND_Y + 18;
export const VIEW_H = NOTE_Y + 10;

/** 칸 i 의 왼쪽 x (칸은 PITCH 안에서 가운데) */
export const cellX = (i: number) => ARRAY_X0 + i * PITCH + (PITCH - CELL_W) / 2;
/** 칸 i 의 가운데 x */
export const slotMid = (i: number) => ARRAY_X0 + i * PITCH + PITCH / 2;
/** 칸 i 의 왼쪽 경계 x (칸 사이 틈의 가운데). 넣을 자리와 경계선 */
export const gapX = (i: number) => ARRAY_X0 + i * PITCH;

/** 글자 폭 어림 (한글 1em, 그 밖 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 칩 폭: 12px 고정폭 라벨 + 좌우 여백 8 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

export const SCENE_TEXT: Record<
  Locale,
  {
    probes: (n: number) => string;
    left: string;
    returns: (v: number) => string;
    insertion: (i: number) => string;
    run: (key: number, from: number, to: number) => string;
    count: (upper: number, lower: number) => string;
    legend: [string, string][];
    note: string;
  }
> = {
  ko: {
    probes: (n) => `살펴본 칸 ${n}`,
    left: "남은 후보",
    returns: (v) => `돌려줌 ${v}`,
    insertion: (i) => `넣을 자리 ${i}`,
    run: (key, from, to) => `${josa(key, "은", "는")} ${from} ~ ${to} 칸`,
    count: (upper, lower) => `개수 ${upper} - ${lower} = ${upper - lower}`,
    legend: [
      ["cand", "후보"],
      ["out", "후보 밖"],
      ["mid", "mid"],
      ["found", "찾음"],
    ],
    note: "칸 아래 기호: a[i] 를 key 와 견준 결과",
  },
  en: {
    probes: (n) => `probes ${n}`,
    left: "candidates",
    returns: (v) => `returns ${v}`,
    insertion: (i) => `insertion point ${i}`,
    run: (key, from, to) => `${key} in cells ${from} to ${to}`,
    count: (upper, lower) => `count ${upper} - ${lower} = ${upper - lower}`,
    legend: [
      ["cand", "candidate"],
      ["out", "outside"],
      ["mid", "mid"],
      ["found", "found"],
    ],
    note: "sign under a cell: a[i] compared with key",
  },
};

/** 범례 항목의 x: 네모, 6 띄고 글자, 14 띄고 다음 항목 */
export function legendPositions(texts: readonly string[]): number[] {
  const xs: number[] = [];
  let x = MARGIN;
  for (const text of texts) {
    xs.push(x);
    x += LEGEND_BOX + 6 + textW(text, 11) + 14;
  }
  return xs;
}

/** 남은 후보 줄: 이름표 다음 값이 시작하는 x */
export const leftValueX = (locale: Locale) =>
  MARGIN + Math.ceil(textW(SCENE_TEXT[locale].left, 11)) + 8;

/** 돌려준 값 칩 다음 보조 글자가 시작하는 x */
export const noteX = (label: string) => MARGIN + chipW(label) + 8;
