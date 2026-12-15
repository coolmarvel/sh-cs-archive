// IP 조각화 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 위에 노드 A, R, B 와 링크 둘(MTU 글자), 그 아래 자리마다 패킷 칩을 세로로 쌓고, 가운데에 지금 있는 패킷의
// 헤더 표(길이, Identification, 오프셋, MF, DF, 내용), 아래에 A 상자(경로 MTU, MSS, 시각)와 B 의 다시 맞추기 막대, 맨 아래 카운터.
// 좁은 배치(400): 노드와 링크를 위에서 아래로 한 줄씩(칩은 그 줄 오른쪽에 가로로), 그 아래 표(11px), A 상자, B 막대, 카운터.
import type { Locale } from "@/lib/i18n/config";
import {
  ADDR,
  SCENARIOS,
  ipFragFrames,
  type IpFragState,
  type Packet,
  type Reasm,
  type Where,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 흰 글자 칩(12px 고정폭, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const CHIP_ROW = 26;
export const CHIP_GAP = 4;
/** 다시 맞추기 막대가 나타내는 데이터 길이 (장면의 데이터그램 1500 - 헤더 20) */
export const BAR_BYTES = 1480;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  w: number;
  h: number;
  narrow: boolean;
  nodes: Record<"A" | "R" | "B", Box>;
  /** 링크 선 두 끝과 MTU 글자 자리 */
  links: Record<
    "A-R" | "R-B",
    {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      labelX: number;
      labelY: number;
      anchor: "middle" | "start";
    }
  >;
  /** 자리마다 칩을 놓기 시작하는 곳과 쌓는 방향 */
  slots: Record<Exclude<Where, "lost">, { x: number; y: number; dir: "down" | "right"; w: number }>;
  table: Box;
  tablePx: number;
  aBox: Box;
  bBox: Box;
  counters: Box;
}

const NODE_H = 64;
const ROW = 18;
/** 표는 머리 한 줄과 패킷 세 줄 */
export const TABLE_ROWS = 3;

export function wide(): Geometry {
  const ny = 8;
  const A = { x: 8, y: ny, w: 112, h: NODE_H };
  const R = { x: 264, y: ny, w: 112, h: NODE_H };
  const B = { x: 520, y: ny, w: 112, h: NODE_H };
  const ly = ny + 40;
  const chipsY = ny + NODE_H + 8;
  const tableY = chipsY + 3 * CHIP_ROW + 6;
  const table = { x: 8, y: tableY, w: 624, h: 10 + ROW * (TABLE_ROWS + 1) + 6 };
  const by = table.y + table.h + 10;
  const aBox = { x: 8, y: by, w: 200, h: 78 };
  const bBox = { x: 216, y: by, w: 416, h: 78 };
  const counters = { x: 8, y: by + 78 + 10, w: 624, h: 46 };
  const col = (x: number, w: number) => ({
    x,
    y: chipsY,
    dir: "down" as const,
    w,
  });
  return {
    w: 640,
    h: counters.y + counters.h + 8,
    narrow: false,
    nodes: { A, R, B },
    links: {
      "A-R": {
        x1: 120,
        y1: ly,
        x2: 264,
        y2: ly,
        labelX: 192,
        labelY: ly - 6,
        anchor: "middle",
      },
      "R-B": {
        x1: 376,
        y1: ly,
        x2: 520,
        y2: ly,
        labelX: 448,
        labelY: ly - 6,
        anchor: "middle",
      },
    },
    slots: {
      A: col(8, 112),
      "A-R": col(128, 128),
      R: col(264, 112),
      "R-B": col(384, 128),
      B: col(520, 112),
    },
    table,
    tablePx: 12,
    aBox,
    bBox,
    counters,
  };
}

export function narrow(): Geometry {
  const LINK_H = 44;
  const A = { x: 8, y: 8, w: 120, h: NODE_H };
  const R = { x: 8, y: A.y + NODE_H + LINK_H, w: 120, h: NODE_H };
  const B = { x: 8, y: R.y + NODE_H + LINK_H, w: 120, h: NODE_H };
  const lx = 40;
  const tableY = B.y + NODE_H + 12;
  const table = { x: 8, y: tableY, w: 384, h: 10 + ROW * (TABLE_ROWS + 1) + 6 };
  const ay = table.y + table.h + 10;
  const aBox = { x: 8, y: ay, w: 384, h: 52 };
  const bBox = { x: 8, y: ay + 52 + 10, w: 384, h: 78 };
  const counters = { x: 8, y: bBox.y + bBox.h + 10, w: 384, h: 46 };
  const row = (top: number, h: number) => ({
    x: 140,
    y: top + (h - CHIP_H) / 2,
    dir: "right" as const,
    w: 252,
  });
  return {
    w: 400,
    h: counters.y + counters.h + 8,
    narrow: true,
    nodes: { A, R, B },
    links: {
      "A-R": {
        x1: lx,
        y1: A.y + NODE_H,
        x2: lx,
        y2: R.y,
        labelX: lx + 10,
        labelY: A.y + NODE_H + LINK_H / 2 + 4,
        anchor: "start",
      },
      "R-B": {
        x1: lx,
        y1: R.y + NODE_H,
        x2: lx,
        y2: B.y,
        labelX: lx + 10,
        labelY: R.y + NODE_H + LINK_H / 2 + 4,
        anchor: "start",
      },
    },
    slots: {
      A: row(A.y, NODE_H),
      "A-R": row(A.y + NODE_H, LINK_H),
      R: row(R.y, NODE_H),
      "R-B": row(R.y + NODE_H, LINK_H),
      B: row(B.y, NODE_H),
    },
    table,
    tablePx: 11,
    aBox,
    bBox,
    counters,
  };
}

/** 노드 상자 안 주소 줄 */
export const nodeAddrs = (n: "A" | "R" | "B"): string[] =>
  n === "A" ? [ADDR.A] : n === "R" ? [ADDR.RA, ADDR.RB] : [ADDR.B];

/** 잃은 패킷은 R-B 자리에 둔다 */
export const placeOf = (p: Packet): Exclude<Where, "lost"> => (p.at === "lost" ? "R-B" : p.at);

export const IPFRAG_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    lost: string;
    cols: [string, string, string, string, string, string, string];
    none: string;
    pathTitle: string;
    reasmTitle: string;
    status: (r: Reasm) => string;
    noReasm: string;
    unknownEnd: string;
  }
> = {
  ko: {
    heading: "IP 조각화: MTU 576 링크를 지나는 1500바이트, 잃은 조각, DF 와 경로 MTU (예시 시각)",
    lost: "잃음",
    cols: ["패킷", "길이", "ID", "오프셋", "MF", "DF", "내용"],
    none: "지금 링크와 노드에 패킷이 없습니다",
    pathTitle: "A 가 기억한 경로",
    reasmTitle: "B 의 다시 맞추기",
    status: (r) =>
      r.status === "open"
        ? `${r.deadline}ms 까지 기다림`
        : r.status === "done"
          ? `다 맞춤 ${r.total}바이트`
          : r.status === "expired"
            ? "시한이 지나 버림"
            : "",
    noReasm: "쪼개진 데이터그램이 오지 않았습니다",
    unknownEnd: "끝 모름",
  },
  en: {
    heading:
      "IP fragmentation: 1500 bytes over an MTU 576 link, a lost fragment, DF and path MTU (example times)",
    lost: "lost",
    cols: ["packet", "len", "ID", "offset", "MF", "DF", "payload"],
    none: "No packets on the links or nodes now",
    pathTitle: "Path as A remembers it",
    reasmTitle: "Reassembly at B",
    status: (r) =>
      r.status === "open"
        ? `waits until ${r.deadline}ms`
        : r.status === "done"
          ? `done, ${r.total} bytes`
          : r.status === "expired"
            ? "expired, dropped"
            : "",
    noReasm: "No fragmented datagram has arrived",
    unknownEnd: "end unknown",
  },
};

/** 표 한 줄의 칸 글자 */
export function rowCells(
  p: Packet,
  locale: Locale,
): [string, string, string, string, string, string, string] {
  const name = p.at === "lost" ? `${p.key} ${IPFRAG_SCENE_TEXT[locale].lost}` : p.key;
  // ICMP 오류는 패킷 칸이 이미 icmp 라 유형/코드(와 다음 홉 MTU)만
  const payload = p.icmp
    ? `${p.icmp.type}/${p.icmp.code}${p.icmp.mtu ? ` mtu ${p.icmp.mtu}` : ""}`
    : p.proto === "TCP"
      ? "TCP"
      : "ICMP echo";
  return [
    name,
    String(p.totalLength),
    String(p.id),
    `${p.offset} (${p.offset * 8})`,
    p.mf ? "1" : "0",
    p.df ? "1" : "0",
    payload,
  ];
}

/** 표 칸의 왼쪽 x (표 왼쪽 + 10 에서 시작, 칸마다 가장 긴 글자 + 간격). 모든 단계의 글자를 받아 한 번에 정한다 */
export function tableColumns(rows: string[][], px: number, x0: number, gap: number): number[] {
  const n = rows[0].length;
  const xs: number[] = [];
  let x = x0;
  for (let c = 0; c < n; c++) {
    xs.push(x);
    x += Math.ceil(Math.max(...rows.map((r) => textW(r[c], px)))) + gap;
  }
  xs.push(x - gap);
  return xs;
}

/** 다시 맞추기 막대: 바이트 범위를 막대 x 로 */
export function barX(b: Box, bytes: number) {
  const x0 = b.x + 10;
  const w = b.w - 20;
  return x0 + (w * bytes) / BAR_BYTES;
}

/** 카운터 두 줄 */
export function counterLines(s: IpFragState): [string, string] {
  const c = s.counters;
  return [
    `R  IpFragOKs ${c.fragOKs}  IpFragCreates ${c.fragCreates}`,
    `B  IpReasmReqds ${c.reasmReqds}  OKs ${c.reasmOKs}  Fails ${c.reasmFails}  Timeout ${c.reasmTimeout}`,
  ];
}

/** 표 칸 x: 세 시나리오의 모든 단계와 머리글을 함께 재 시나리오를 바꿔도 칸이 움직이지 않게 */
export function columnsFor(g: Geometry, locale: Locale): number[] {
  const rows: string[][] = [[...IPFRAG_SCENE_TEXT[locale].cols]];
  for (const sc of SCENARIOS)
    for (const f of ipFragFrames(sc, locale))
      for (const p of f.state.packets) rows.push(rowCells(p, locale));
  return tableColumns(rows, g.tablePx, g.table.x + 10, g.narrow ? 10 : 16);
}
