// 해시 테이블 장면 배치 (DSA-006, ADR-0008). 시나리오마다 배치가 다르다: 넣기는 16칸 배열 하나, 늘리기는 위에 16칸(옛 배열)과
// 아래에 32칸(새 배열), 트리는 64칸까지 늘어나는 배열(칸 안에 노드 수)과 그 아래 칸 상자(사슬이나 트리).
// 배열 줄마다 매달 사슬의 깊이는 그 시나리오의 모든 프레임에서 가장 긴 값으로 잡아, 단계를 넘겨도 자리가 흔들리지 않는다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import { hex8, type BinView, type HashScenario, type HashState, type TableView } from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const CELL_H = 24;
export const LABEL_H = 13;
export const HEADING_H = 20;
export const NODE_H = 20;
export const NODE_PITCH = 24;
/** 트리 상자: 깊이 0 ~ 4 */
export const TREE_LEVELS = 5;
export const TREE_PITCH = 36;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type RegionId = "main" | "top" | "bottom";

export interface Region {
  id: RegionId;
  /** 이 자리에 그리는 배열의 칸 수 */
  cap: number;
  headingY: number;
  rows: { y: number; depth: number }[];
}

export interface Geometry {
  narrow: boolean;
  scenario: HashScenario;
  w: number;
  h: number;
  px: number;
  calc: Box;
  /** 셈 띠의 줄 수 (넓으면 2, 좁으면 4) */
  calcLines: number;
  cols: number;
  pitch: number;
  cellW: number;
  x0: number;
  /** 칸 아래에 사슬을 매다나 (트리 시나리오는 칸 안에 노드 수만) */
  chains: boolean;
  regions: Region[];
  bin: Box | null;
}

/** 이 시나리오에서 region 자리에 그릴 배열 (없으면 null) */
export function regionTable(id: RegionId, s: HashState): TableView | null {
  if (id === "main") return s.table.cap > 0 ? s.table : null;
  if (id === "top") return s.old ?? (s.table.cap === 16 ? s.table : null);
  return s.table.cap === 32 ? s.table : null;
}

const REGIONS: Record<HashScenario, { id: RegionId; cap: number }[]> = {
  put: [{ id: "main", cap: 16 }],
  resize: [
    { id: "top", cap: 16 },
    { id: "bottom", cap: 32 },
  ],
  treeify: [{ id: "main", cap: 64 }],
};

export function geometry(
  scenario: HashScenario,
  narrow: boolean,
  states: readonly HashState[],
): Geometry {
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const chains = scenario !== "treeify";
  const cols = chains && narrow ? 8 : 16;
  const pitch = !chains && narrow ? 23 : narrow ? 46 : 38;
  const cellW = pitch - 2;
  const x0 = 8 + (bw - (cols * pitch - 2)) / 2;
  const calcLines = narrow ? 4 : 2;
  const calc = { x: 8, y: 8, w: bw, h: 10 + calcLines * 18 };
  let y = calc.y + calc.h + 8;
  const regions: Region[] = [];
  for (const { id, cap } of REGIONS[scenario]) {
    const headingY = y;
    y += HEADING_H;
    const rows: Region["rows"] = [];
    for (let r = 0; r < cap / cols; r++) {
      let depth = 0;
      if (chains)
        for (const s of states) {
          const t = regionTable(id, s);
          if (!t) continue;
          for (const b of t.bins)
            if (Math.floor(b.index / cols) === r) depth = Math.max(depth, b.nodes.length);
        }
      rows.push({ y, depth });
      y += LABEL_H + CELL_H + (depth ? 4 + depth * NODE_PITCH : 0) + 6;
    }
    regions.push({ id, cap, headingY, rows });
    y += 4;
  }
  let bin: Box | null = null;
  if (!chains) {
    const h = HEADING_H + 6 + (TREE_LEVELS - 1) * TREE_PITCH + NODE_H + 8 + (narrow ? 18 : 0);
    bin = { x: 8, y, w: bw, h };
    y += h + 8;
  } else y += 4;
  return {
    narrow,
    scenario,
    w,
    h: y,
    px: narrow ? 11 : 12,
    calc,
    calcLines,
    cols,
    pitch,
    cellW,
    x0,
    chains,
    regions,
    bin,
  };
}

/** 칸 상자 안 노드 칩: 넓으면 11열(키 글자), 좁으면 사슬 6열(키 글자)과 트리 11열(넣은 차례 번호) */
export function binChip(g: Geometry, tree: boolean) {
  const c = g.narrow
    ? tree
      ? { w: 30, pitch: 34, cols: 11 }
      : { w: 54, pitch: 58, cols: 6 }
    : { w: 50, pitch: 54, cols: 11 };
  const box = g.bin!;
  return {
    ...c,
    sx: box.x + (box.w - (c.cols * c.pitch - (c.pitch - c.w))) / 2,
    y0: box.y + HEADING_H + 6,
  };
}

/** 칸 i 의 왼쪽 x 와 줄 */
export function cellPlace(g: Geometry, region: Region, index: number) {
  const r = Math.floor(index / g.cols);
  const c = index % g.cols;
  return { x: g.x0 + c * g.pitch, row: region.rows[r] };
}

export const HASH_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    label: {
      hashCode: string;
      hash: string;
      bucket: string;
      size: string;
      threshold: string;
      returns: string;
    };
    region: {
      none: string;
      table: (cap: number) => string;
      old: (cap: number) => string;
      fresh: (cap: number) => string;
      notYet: (cap: number) => string;
      dropped: (cap: number) => string;
    };
    bin: (index: number, tree: boolean, n: number) => string;
    legend: (value: string, key: string) => string;
    legendIdle: string;
  }
> = {
  ko: {
    heading:
      "해시 테이블: hashCode 와 칸 번호, 사슬, 32칸으로 늘리기, 트리가 되는 칸 (OpenJDK 21 HashMap)",
    label: {
      hashCode: "hashCode",
      hash: "hash",
      bucket: "칸 번호",
      size: "크기",
      threshold: "문턱",
      returns: "돌려준 값",
    },
    region: {
      none: "배열 없음 (table 이 null)",
      table: (c) => `배열 ${c}칸`,
      old: (c) => `옛 배열 ${c}칸`,
      fresh: (c) => `새 배열 ${c}칸`,
      notYet: (c) => `${c}칸 배열 (아직 없음)`,
      dropped: (c) => `${c}칸 배열 (버림)`,
    },
    bin: (i, tree, n) =>
      `${i}번 칸: ${tree ? "트리" : "사슬"}, 노드 ${n}개${tree ? ", 뿌리가 칸 맨 앞" : ""}`,
    legend: (v, k) => `번호는 넣은 차례. 지금 노드 ${v} = ${k}`,
    legendIdle: "번호는 넣은 차례",
  },
  en: {
    heading:
      "Hash table: hashCode and bucket index, chaining, growing to 32 buckets, a bin that becomes a tree (OpenJDK 21 HashMap)",
    label: {
      hashCode: "hashCode",
      hash: "hash",
      bucket: "bucket",
      size: "size",
      threshold: "threshold",
      returns: "returns",
    },
    region: {
      none: "no table yet (table is null)",
      table: (c) => `table, ${c} buckets`,
      old: (c) => `old table, ${c} buckets`,
      fresh: (c) => `new table, ${c} buckets`,
      notYet: (c) => `${c}-bucket table (not yet)`,
      dropped: (c) => `${c}-bucket table (dropped)`,
    },
    bin: (i, tree, n) =>
      `bucket ${i}: ${tree ? "tree" : "chain"}, ${n} nodes${tree ? ", root first in the bin" : ""}`,
    legend: (v, k) => `numbers are insertion order. now ${v} = ${k}`,
    legendIdle: "numbers are insertion order",
  },
};

/** 배열 자리 위의 이름 */
export function regionHeading(id: RegionId, cap: number, s: HashState, locale: Locale): string {
  const t = HASH_SCENE_TEXT[locale].region;
  const table = regionTable(id, s);
  if (id === "main") return table ? t.table(table.cap) : t.none;
  if (id === "top") return s.old ? t.old(cap) : table ? t.table(cap) : t.dropped(cap);
  return table ? (s.old ? t.fresh(cap) : t.table(cap)) : t.notYet(cap);
}

/** 연산 글자: put("kiwi", 1), put(26, "v26"), get("lemon") */
export function opText(s: HashState): string {
  if (!s.op) return "";
  // 늘리기 시나리오만 Integer 키, 나머지는 String 키
  const key = s.scenario === "resize" ? s.op.key : `"${s.op.key}"`;
  if (s.op.kind === "get") return `get(${key})`;
  const v = s.op.value ?? "null";
  return `put(${key}, ${/^-?\d+$/.test(v) ? v : `"${v}"`})`;
}

/** 칸 번호 셈 글자: & 15 = 2 (0010) */
export function bucketText(s: HashState): string {
  const c = s.calc;
  if (!c || c.stage < 3 || c.index === null || c.cap === 0) return "-";
  const bits = Math.log2(c.cap);
  return `& ${c.cap - 1} = ${c.index} (${c.index.toString(2).padStart(bits, "0")})`;
}

export interface CalcField {
  label: string;
  value: string;
  /** 칩으로 그리는 값 (돌려준 값) */
  chip?: "plain" | "found";
}

/** 셈 띠의 줄들: 넓으면 2줄, 좁으면 4줄 */
export function calcLines(
  s: HashState,
  locale: Locale,
  narrow: boolean,
): { op: string | null; fields: CalcField[] }[] {
  const t = HASH_SCENE_TEXT[locale].label;
  const c = s.calc;
  const hashCode: CalcField = { label: t.hashCode, value: c ? hex8(c.hashCode) : "-" };
  const hash: CalcField = { label: t.hash, value: c && c.stage >= 2 ? hex8(c.hash) : "-" };
  const bucket: CalcField = { label: t.bucket, value: bucketText(s) };
  const size: CalcField = { label: t.size, value: String(s.size) };
  const thr: CalcField = { label: t.threshold, value: String(s.threshold) };
  const eq: CalcField = { label: "equals", value: String(s.calls.equals) };
  const cmp: CalcField = { label: "compareTo", value: String(s.calls.compareTo) };
  const ret: CalcField[] =
    s.result === null
      ? []
      : [{ label: t.returns, value: s.result, chip: s.result === "null" ? "plain" : "found" }];
  const op = opText(s) || null;
  if (!narrow)
    return [
      { op, fields: [hashCode, hash, bucket] },
      { op: null, fields: [size, thr, eq, cmp, ...ret] },
    ];
  return [
    { op, fields: ret },
    { op: null, fields: [hashCode, hash] },
    { op: null, fields: [bucket, size, thr] },
    { op: null, fields: [eq, cmp] },
  ];
}

/** 셈 띠 한 줄의 x 자리: 연산 글자, 그 뒤 칸마다 이름과 값 */
export function calcPlaces(line: { op: string | null; fields: CalcField[] }, g: Geometry) {
  let x = g.calc.x + 12;
  let opEnd = x;
  if (line.op) {
    opEnd = x + textW(line.op, g.px);
    x = opEnd + 14;
  }
  const places = line.fields.map((f) => {
    const lx = x;
    const vx = lx + textW(f.label, 11) + 7;
    const vw = f.chip ? chipW(f.value) : textW(f.value, g.px);
    x = vx + vw + 14;
    return { lx, vx, vw, end: vx + vw };
  });
  return { opEnd, places };
}

/** 노드 칩 글자: 키, 늘리는 중 옛 배열이면 lo, hi 를 붙인다 */
export const nodeText = (n: BinView["nodes"][number]) => (n.tag ? `${n.key} ${n.tag}` : n.key);

/** 트리 시나리오에서 노드가 든 칸 (하나뿐) */
export const busyBin = (s: HashState): BinView | null =>
  s.table.bins.find((b) => b.nodes.length > 0) ?? null;

/** 바뀐 칸, 바뀐 노드: 바뀐 것 열쇠는 지금 보는 배열(focus) 기준, 없으면 새 배열 */
export function changedIn(s: HashState, table: TableView, key: string): boolean {
  const focusTable = s.focus?.table === "old" ? s.old : s.table;
  return focusTable === table && s.changed.includes(key);
}
