// 경쟁 상태 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(ADR-0008).
// 위: 두 스레드가 함께 실행하는 코드 한 벌. 왼쪽 골에 T1, 오른쪽 골에 T2 의 "다음 줄" 칩을 두어 두 스레드가 같은
//   코드의 어디쯤에 있는지 한눈에 본다(자바로 치면 스레드마다 따로 가진 프로그램 카운터 둘).
// 가운데: 스레드 칸 둘(상태 칩, 지역 변수 r)과 공유 변수 count. 읽기와 쓰기는 r 과 count 사이의 화살표.
//   넓은 배치는 T1 | count | T2 를 한 줄에, 좁은 배치는 T1 / count / T2 를 위아래로.
// 아래: 뮤텍스는 잠금 상자(주인, 기다리는 줄), CAS 는 compareAndSet 결과 상자. 끼어들기는 없음.
import { CODE, type RaceScenario } from "./frames";

export const CODE_TOP = 26;
export const CARD_H = 40;
export const COUNT_H = 56;
export const EXTRA_H = 48;
/** 칩: 사각형 폭과 코드 쪽으로 내민 뾰족한 끝 */
export const TIP = 6;
export const CHIP_H = 20;

export interface RaceLayout {
  w: number;
  narrow: boolean;
  /** 코드 글자 크기와 줄 높이 */
  codePx: number;
  rowH: number;
  /** 코드 한 벌: T1 칩 왼쪽 x, 코드 글자 x, 코드 칸 오른쪽 끝, T2 칩 오른쪽 끝 */
  listX: number;
  codeX: number;
  codeRight: number;
  listRight: number;
  chipW: number;
  /** 스레드 칸 둘과 count 상자 */
  cardW: number;
  countW: number;
}

/** 고정폭 글자 폭 어림(0.6em) */
export const monoW = (text: string, px: number) => text.length * px * 0.6;

const LONGEST = Math.max(...Object.values(CODE).flatMap((lines) => lines.map((l) => l.length)));

function listing(w: number, codePx: number, chipW: number, gap: number) {
  const codeW = Math.ceil(LONGEST * codePx * 0.6);
  const total = 2 * (chipW + TIP) + 2 * gap + codeW;
  const listX = Math.round((w - total) / 2);
  const codeX = listX + chipW + TIP + gap;
  return {
    listX,
    codeX,
    codeRight: codeX + codeW,
    listRight: codeX + codeW + gap + TIP + chipW,
  };
}

export const WIDE: RaceLayout = {
  w: 640,
  narrow: false,
  codePx: 13,
  rowH: 24,
  ...listing(640, 13, 36, 10),
  chipW: 36,
  cardW: 184,
  countW: 136,
};

export const NARROW: RaceLayout = {
  w: 400,
  narrow: true,
  codePx: 12,
  rowH: 24,
  ...listing(400, 12, 30, 6),
  chipW: 30,
  cardW: 384,
  countW: 140,
};

/** 코드 줄 수 + 끝 줄(끝난 스레드의 칩이 가는 자리) */
export const rows = (scenario: RaceScenario) => CODE[scenario].length + 1;

/** 줄 n(1부터, 끝 줄은 rows)의 위쪽 */
export const rowTop = (l: RaceLayout, n: number) => CODE_TOP + (n - 1) * l.rowH;

export const codeBottom = (l: RaceLayout, scenario: RaceScenario) =>
  rowTop(l, rows(scenario)) + l.rowH;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 스레드 칸 둘과 count 상자, 끝난 증가 글자 자리, 아래 상자 */
export function boxes(l: RaceLayout, scenario: RaceScenario) {
  const top = codeBottom(l, scenario) + 12;
  if (!l.narrow) {
    const gap = (l.w - 24 - 2 * l.cardW - l.countW) / 2;
    const count: Box = { x: 12 + l.cardW + gap, y: top, w: l.countW, h: COUNT_H };
    const cardY = top + (COUNT_H - CARD_H) / 2;
    const extraY = top + COUNT_H + 46;
    return {
      t1: { x: 12, y: cardY, w: l.cardW, h: CARD_H },
      t2: { x: l.w - 12 - l.cardW, y: cardY, w: l.cardW, h: CARD_H },
      count,
      /** 끝난 증가와 잃은 증가 두 줄의 기준선, 가운데 맞춤 x */
      tally: { x: count.x + count.w / 2, y1: count.y + COUNT_H + 18, y2: count.y + COUNT_H + 34 },
      tallyAnchor: "middle" as const,
      extra: { x: 160, y: extraY, w: l.w - 320, h: EXTRA_H },
      bottom: scenario === "interleave" ? extraY - 6 : extraY + EXTRA_H + 8,
    };
  }
  const gap = 28;
  const t1: Box = { x: 8, y: top, w: l.cardW, h: CARD_H };
  const count: Box = {
    x: (l.w - l.countW) / 2,
    y: t1.y + CARD_H + gap,
    w: l.countW,
    h: COUNT_H,
  };
  const t2: Box = { x: 8, y: count.y + COUNT_H + gap, w: l.cardW, h: CARD_H };
  const extraY = t2.y + CARD_H + 12;
  return {
    t1,
    t2,
    count,
    tally: { x: count.x + count.w + 12, y1: count.y + 24, y2: count.y + 42 },
    tallyAnchor: "start" as const,
    extra: { x: 8, y: extraY, w: l.w - 16, h: EXTRA_H },
    bottom: scenario === "interleave" ? t2.y + CARD_H + 8 : extraY + EXTRA_H + 8,
  };
}

export const sceneH = (l: RaceLayout, scenario: RaceScenario) => boxes(l, scenario).bottom;

/** 스레드 칸 안의 자리: 이름, 상태 칩, r 이름표, r 값 칸 */
export const CARD = {
  nameDx: 10,
  chipDx: 38,
  chipW: 64,
  rLabelDx: 116,
  rBoxDx: 134,
  rBoxW: 38,
  rBoxH: 26,
};

/**
 * 읽기와 쓰기 화살표: count 와 스레드 칸 사이. toCount 면 스레드에서 count 로(쓰기), 아니면 count 에서 스레드로(읽기).
 * 이름표는 화살표 가운데 위(넓은 배치) 또는 화살표 옆(좁은 배치, 세로 화살표)
 */
export function arrow(
  l: RaceLayout,
  scenario: RaceScenario,
  thread: "T1" | "T2",
  toCount: boolean,
) {
  const b = boxes(l, scenario);
  const card = thread === "T1" ? b.t1 : b.t2;
  if (!l.narrow) {
    const y = b.count.y + COUNT_H / 2;
    const cardEdge = thread === "T1" ? card.x + card.w : card.x;
    const countEdge = thread === "T1" ? b.count.x : b.count.x + b.count.w;
    const [x1, x2] = toCount ? [cardEdge, countEdge] : [countEdge, cardEdge];
    return {
      x1,
      y1: y,
      x2,
      y2: y,
      labelX: (cardEdge + countEdge) / 2,
      labelY: y - 8,
      anchor: "middle" as const,
    };
  }
  // 좁은 배치: T1 은 count 위, T2 는 count 아래. 화살표는 세로, 이름표는 바깥쪽 옆
  const x = thread === "T1" ? b.count.x + 30 : b.count.x + b.count.w - 30;
  const cardEdge = thread === "T1" ? card.y + CARD_H : card.y;
  const countEdge = thread === "T1" ? b.count.y : b.count.y + COUNT_H;
  const [y1, y2] = toCount ? [cardEdge, countEdge] : [countEdge, cardEdge];
  return {
    x1: x,
    y1,
    x2: x,
    y2,
    labelX: thread === "T1" ? x - 8 : x + 8,
    labelY: (cardEdge + countEdge) / 2 + 4,
    anchor: thread === "T1" ? ("end" as const) : ("start" as const),
  };
}
