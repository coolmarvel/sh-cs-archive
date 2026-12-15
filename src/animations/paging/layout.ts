// 페이징 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 맨 위 접근 줄(명령 칩, 가상 주소, 1단계 번호, 2단계 번호, 위치 칸, 물리 주소의 프레임, 위치 칸, 단계 칩).
// 넓은 배치는 그 아래 세 열(왼쪽 CPU 와 TLB, 가운데 1단계 표와 2단계 표, 오른쪽 영역 목록과 페이지 부재),
// 좁은 배치는 두 상자씩 세 줄(CPU | TLB, 1단계 | 2단계, 영역 | 부재)로 쌓는다. 맨 아래 누적 수 띠.
import type { Locale } from "@/lib/i18n/config";
import {
  faultCodeValue,
  hex,
  type FaultCode,
  type PageTable,
  type PagingState,
  type Pte,
  type Stage,
  type TlbEntry,
  type Vma,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
/** 흰 글자 칩(12px, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const ROW = 16;
/** 표 상자가 담는 칸 줄 수, TLB 줄 수 */
export const TABLE_ROWS = 4;
export const TLB_ROWS = 4;
export const VMA_ROWS = 3;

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
  /** 본문 고정폭 글자 크기 (넓으면 12, 좁으면 11) */
  px: number;
  access: Box;
  /** 접근 줄 칸의 윗변 y 와 칸 폭, 높이 */
  cellY: number;
  cellW: number;
  cellH: number;
  /** 단계 칩 자리 (넓으면 접근 줄 오른쪽, 좁으면 둘째 줄 왼쪽) */
  stageAt: { x: number; y: number; right: boolean };
  cpu: Box;
  tlb: Box;
  l1: Box;
  l2: Box;
  vma: Box;
  fault: Box;
  counts: Box;
  /** 누적 수 띠의 줄 수 */
  countLines: number;
}

const BOX_H = 22 + ROW + TABLE_ROWS * ROW + 8;

function build(narrow: boolean): Geometry {
  const w = narrow ? 400 : 640;
  const cellH = 24;
  const access = { x: 8, y: 8, w: w - 16, h: narrow ? 84 : 56 };
  const cellY = access.y + 22;
  const top = access.y + access.h + 8;
  let cpu: Box, tlb: Box, l1: Box, l2: Box, vma: Box, fault: Box;
  if (narrow) {
    const cw = (w - 24) / 2;
    const col = (i: number, row: number) => ({
      x: 8 + i * (cw + 8),
      y: top + row * (BOX_H + 8),
      w: cw,
      h: BOX_H,
    });
    [cpu, tlb, l1, l2, vma, fault] = [
      col(0, 0),
      col(1, 0),
      col(0, 1),
      col(1, 1),
      col(0, 2),
      col(1, 2),
    ];
  } else {
    const xs = [8, 192, 412];
    const ws = [176, 212, 220];
    const at = (c: number, row: number) => ({
      x: xs[c],
      y: top + row * (BOX_H + 8),
      w: ws[c],
      h: BOX_H,
    });
    [cpu, tlb, l1, l2, vma, fault] = [at(0, 0), at(0, 1), at(1, 0), at(1, 1), at(2, 0), at(2, 1)];
  }
  const countLines = narrow ? 2 : 1;
  const counts = {
    x: 8,
    y: top + 2 * (BOX_H + 8) + (narrow ? BOX_H + 8 : 0),
    w: w - 16,
    h: 10 + countLines * ROW,
  };
  return {
    w,
    h: counts.y + counts.h + 8,
    narrow,
    px: narrow ? 11 : 12,
    access,
    cellY,
    cellW: narrow ? 40 : 44,
    cellH,
    stageAt: narrow
      ? { x: access.x + 8, y: cellY + cellH + 6, right: false }
      : { x: access.x + access.w - 8, y: cellY + 2, right: true },
    cpu,
    tlb,
    l1,
    l2,
    vma,
    fault,
    counts,
    countLines,
  };
}

export const wide = () => build(false);
export const narrow = () => build(true);

export const PAGING_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    noAccess: string;
    labels: [string, string, string, string, string];
    cpu: string;
    proc: (p: string) => string;
    tlb: string;
    tlbHead: [string, string, string, string];
    empty: string;
    table: (level: 1 | 2, frame: number) => string;
    noL2: string;
    unused: string;
    tableHead: [string, string, string];
    vma: string;
    rss: (n: number) => string;
    fault: string;
    noFault: string;
    code: (n: number) => string;
    bits: (f: FaultCode) => [string, string, string];
    rowChip: { missing: string; denied: string };
    stage: Record<Stage, string>;
    counts: (c: PagingState["counts"]) => string[];
  }
> = {
  ko: {
    heading:
      "페이징과 주소 변환: TLB, 두 단계 페이지 표, 페이지 부재, 문맥 교환 (16비트 장난감 기계)",
    noAccess: "접근 없음",
    labels: ["1단계", "2단계", "위치", "프레임", "위치"],
    cpu: "CPU",
    proc: (p) => `프로세스 ${p}`,
    tlb: "TLB (4칸)",
    tlbHead: ["PCID", "VPN", "프레임", "W D"],
    empty: "비어 있음",
    table: (level, frame) => `${level}단계 표, 프레임 0x${hex(frame, 2)}`,
    noL2: "2단계 표",
    unused: "이번 단계에 읽지 않음",
    tableHead: ["칸", "프레임", "비트"],
    vma: "메모리 영역",
    rss: (n) => `상주 페이지 ${n}`,
    fault: "페이지 부재",
    noFault: "부재 없음",
    code: (n) => `오류 코드 ${n}`,
    bits: (f) => [
      f.protection ? "0번 1: 보호 위반" : "0번 0: 페이지 없음",
      f.write ? "1번 1: 쓰기" : "1번 0: 읽기",
      f.user ? "2번 1: 사용자 모드" : "2번 0: 커널 모드",
    ],
    rowChip: { missing: "부재", denied: "위반" },
    stage: {
      idle: "대기",
      "tlb-hit": "TLB 적중",
      "tlb-miss": "TLB 부재",
      walk: "표 걷기",
      done: "번역 끝",
      fault: "페이지 부재",
      kernel: "커널 처리",
      segv: "SIGSEGV",
      switch: "프로세스 교환",
    },
    counts: (c) => [
      `TLB 적중 ${c.hits}`,
      `TLB 부재 ${c.misses}`,
      `표 읽기 ${c.tableReads}`,
      `페이지 부재 ${c.faults}`,
    ],
  },
  en: {
    heading:
      "Paging and address translation: TLB, two-level page tables, page faults, context switches (a 16-bit toy machine)",
    noAccess: "no access",
    labels: ["L1", "L2", "offset", "frame", "offset"],
    cpu: "CPU",
    proc: (p) => `process ${p}`,
    tlb: "TLB (4 entries)",
    tlbHead: ["PCID", "VPN", "frame", "W D"],
    empty: "empty",
    table: (level, frame) => `L${level} table, frame 0x${hex(frame, 2)}`,
    noL2: "L2 table",
    unused: "not read in this step",
    tableHead: ["idx", "frame", "bits"],
    vma: "Memory areas",
    rss: (n) => `resident pages ${n}`,
    fault: "Page fault",
    noFault: "no fault",
    code: (n) => `code ${n}`,
    bits: (f) => [
      f.protection ? "bit 0 = 1: protection" : "bit 0 = 0: not present",
      f.write ? "bit 1 = 1: write" : "bit 1 = 0: read",
      f.user ? "bit 2 = 1: user mode" : "bit 2 = 0: kernel mode",
    ],
    rowChip: { missing: "missing", denied: "denied" },
    stage: {
      idle: "idle",
      "tlb-hit": "TLB hit",
      "tlb-miss": "TLB miss",
      walk: "page walk",
      done: "translated",
      fault: "page fault",
      kernel: "kernel fixes",
      segv: "SIGSEGV",
      switch: "context switch",
    },
    counts: (c) => [
      `TLB hits ${c.hits}`,
      `TLB misses ${c.misses}`,
      `table reads ${c.tableReads}`,
      `page faults ${c.faults}`,
    ],
  },
};

export const stageClass = (s: Stage) =>
  s === "tlb-hit" || s === "done"
    ? "stage-iso-chip--committed"
    : s === "tlb-miss" || s === "kernel" || s === "switch"
      ? "stage-iso-chip--waiting"
      : s === "fault" || s === "segv"
        ? "stage-iso-chip--error"
        : s === "walk"
          ? "stage-iso-chip--active"
          : "";

/** 접근 줄의 칸 다섯: 1단계 번호, 2단계 번호, 위치, 물리 프레임, 위치 (모르면 -) */
export function accessCells(s: PagingState): [string, string, string, string, string] | null {
  if (!s.access) return null;
  const va = s.access.va;
  const pa = s.pa;
  return [
    hex(va >> 12, 1),
    hex((va >> 8) & 0xf, 1),
    hex(va & 0xff, 2),
    pa === null ? "-" : hex(pa >> 8, 2),
    pa === null ? "-" : hex(pa & 0xff, 2),
  ];
}

/** 접근 줄의 조각 자리: 명령 칩, 가상 주소 글자, 칸 다섯, 화살표 */
export function accessPlaces(g: Geometry, op: string) {
  const x0 = g.access.x + 8;
  const opW = chipW(op);
  const addrX = x0 + opW + 8;
  const addrW = Math.ceil(textW("0x0000", g.px));
  const c0 = addrX + addrW + 8;
  const step = g.cellW + 4;
  const cells = [c0, c0 + step, c0 + 2 * step];
  const arrowX = cells[2] + g.cellW + 6;
  const arrowW = Math.ceil(textW("->", g.px));
  const p0 = arrowX + arrowW + 6;
  cells.push(p0, p0 + step);
  return { opX: x0, opW, addrX, cells, arrowX, end: p0 + step + g.cellW };
}

export interface RowShown {
  index: number;
  entry: Pte | null;
  look: boolean;
}

/** 표 상자에 그리는 줄: 차 있는 칸과 지금 읽는 칸 */
export function tableRows(t: PageTable, s: PagingState): RowShown[] {
  return t.entries
    .map((entry, index) => ({
      index,
      entry,
      look: s.look !== null && s.look.table === t.frame && s.look.index === index,
    }))
    .filter((r) => r.entry !== null || r.look);
}

export const bitsText = (e: Pte | null) =>
  e
    ? ["P", "W", "U", "A", "D"]
        .filter((_, k) => [e.present, e.writable, e.user, e.accessed, e.dirty][k])
        .join("")
    : "-";

export const tlbCells = (t: TlbEntry): [string, string, string, string] => [
  String(t.pcid),
  hex(t.vpn, 2),
  hex(t.frame, 2),
  `${t.writable ? "W" : "-"} ${t.dirty ? "D" : "-"}`,
];

export const vmaText = (v: Vma) => `${hex(v.start, 4)}-${hex(v.end, 4)} ${v.perms} ${v.name}`;

/** 칸 줄의 열 x: 상자 왼쪽에서부터 */
export const tableXs = (box: Box, px: number): [number, number, number] => [
  box.x + 8,
  box.x + 8 + Math.ceil(4 * px * 0.6),
  box.x + 8 + Math.ceil(10 * px * 0.6),
];
export const tlbXs = (box: Box, px: number): [number, number, number, number] => [
  box.x + 8,
  box.x + 8 + Math.ceil(6 * px * 0.6),
  box.x + 8 + Math.ceil(11 * px * 0.6),
  box.x + 8 + Math.ceil(17 * px * 0.6),
];

/** 누적 수 띠의 줄. 넓으면 넷을 한 줄, 좁으면 둘씩 두 줄 */
export function countLines(s: PagingState, locale: Locale, g: Geometry): string[] {
  const parts = PAGING_SCENE_TEXT[locale].counts(s.counts);
  return g.countLines === 1
    ? [parts.join("   ")]
    : [parts.slice(0, 2).join("   "), parts.slice(2).join("   ")];
}

export const faultCode = (f: FaultCode) => faultCodeValue(f);
