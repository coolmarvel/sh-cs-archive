// 잠금과 교착 상태 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위에서부터: 시각 줄, 트랜잭션 칸 둘(상태 칩, 마지막 답, 줄인 SQL 네 줄, 기다리는 행과 기다린 시간)과 행 카드 둘
// (확정 잔액, 확정 전 값, 잠금, 기다리는 줄), 대기 그래프(원 둘과 위아래 호), PostgreSQL 오류 상자.
// 넓은 배치(640)는 T1 | 행 카드 | T2 세 칸, 좁은 배치(400)는 T1 | T2 아래에 행 카드 둘을 나란히 둔다.
// 오류의 DETAIL 줄은 좁은 배치에서 공백에서 접는다(글자를 줄이지 않는다, ADR-0005).

/** 글자 폭 어림: 한글 1em, 그 밖 고정폭 0.6em (다른 장면의 textW 와 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 트랜잭션 칸 안: 머리 24, 답 줄, 코드 네 줄(줄 간격 CODE_ROW), 기다림 줄 */
export const TX_HEAD = 24;
export const CODE_ROW = 22;
export const TX_H = TX_HEAD + 22 + 4 * CODE_ROW + 26;
/** 행 카드: 네 줄(줄 간격 ROW_LINE) */
export const ROW_LINE = 18;
export const ROW_H = 4 * ROW_LINE + 10;
export const GRAPH_H = 92;
export const NODE_R = 16;
export const ERR_LINE = 16;

export interface LocksLayout {
  w: number;
  narrow: boolean;
  /** 트랜잭션 칸 T1, T2 */
  tx: readonly [Box, Box];
  /** 행 카드 id 1, id 2 */
  rows: readonly [Box, Box];
  codePx: number;
  graph: Box;
  /** 대기 그래프 원 가운데 x: T1, T2 */
  nodeX: readonly [number, number];
  err: Box & { rows: number; px: number };
  h: number;
}

function finish(o: Omit<LocksLayout, "graph" | "nodeX" | "err" | "h">, errRows: number) {
  const top = Math.max(o.tx[0].y + o.tx[0].h, o.rows[1].y + o.rows[1].h) + 10;
  const margin = o.tx[0].x;
  const graph = { x: margin, y: top, w: o.w - 2 * margin, h: GRAPH_H };
  const mid = o.w / 2;
  const half = o.narrow ? 64 : 60;
  const errY = graph.y + graph.h + 10;
  const err = {
    x: margin,
    y: errY,
    w: o.w - 2 * margin,
    h: 12 + errRows * ERR_LINE + 8,
    rows: errRows,
    px: 11,
  };
  return { ...o, graph, nodeX: [mid - half, mid + half] as const, err, h: err.y + err.h + 8 };
}

export const WIDE: LocksLayout = finish(
  {
    w: 640,
    narrow: false,
    tx: [
      { x: 16, y: 30, w: 196, h: TX_H },
      { x: 428, y: 30, w: 196, h: TX_H },
    ],
    rows: [
      { x: 224, y: 30, w: 192, h: ROW_H },
      { x: 224, y: 30 + ROW_H + 8, w: 192, h: ROW_H },
    ],
    codePx: 12,
  },
  3,
);

export const NARROW: LocksLayout = finish(
  {
    w: 400,
    narrow: true,
    tx: [
      { x: 8, y: 30, w: 188, h: TX_H },
      { x: 204, y: 30, w: 188, h: TX_H },
    ],
    rows: [
      { x: 8, y: 30 + TX_H + 10, w: 188, h: ROW_H },
      { x: 204, y: 30 + TX_H + 10, w: 188, h: ROW_H },
    ],
    codePx: 11,
  },
  5,
);

/** 오류 상자 안 한 줄에 드는 글자 수 */
export const errCols = (l: LocksLayout) => Math.floor((l.err.w - 24) / (l.err.px * 0.6));

/** 공백에서만 접는 줄 접기. 이어지는 줄은 두 칸 들여 쓴다 */
export function wrapLine(text: string, cols: number): string[] {
  const rows: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur === "" ? word : `${cur} ${word}`;
    const lead = rows.length ? "  " : "";
    if (cur !== "" && (lead + next).length > cols) {
      rows.push(lead + cur);
      cur = word;
    } else cur = next;
  }
  if (cur !== "") rows.push((rows.length ? "  " : "") + cur);
  return rows;
}

/** 오류 상자 줄: ERROR 한 줄, DETAIL 첫 줄은 머리를 붙이고 다음 줄은 psql 처럼 맨 앞부터 */
export function errorRows(message: string, detail: readonly string[], cols: number): string[] {
  const lines = [`ERROR:  ${message}`, ...detail.map((d, i) => (i === 0 ? `DETAIL:  ${d}` : d))];
  return lines.flatMap((line) => wrapLine(line, cols));
}
