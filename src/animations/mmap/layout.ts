// 메모리 매핑 장면 배치 (OS-017, ADR-0008). 맨 위 호출 띠(C 코드 한 줄. 좁으면 ", " 뒤에서 접어 두 줄까지, 아랫줄에 프로세스와
// 사건 칩과 읽은 값), 그 아래 넓은 배치는 세 칸: 왼쪽 프로세스 상자(매핑과 페이지 표 칸), 가운데 물리 프레임 상자, 오른쪽 디스크의 파일.
// 표 칸에서 프레임으로 선을 긋는다. 좁은 배치는 프로세스, 프레임(두 열), 디스크를 위아래로 쌓고 선 없이 칸 글자(F0)로만 잇는다.
// 프레임 상자는 첫 줄에 이름과 종류, 둘째 줄에 매핑 수와 더러움 칩, 오른쪽 끝에 내용 한 글자. 맨 아래 누적 부재 띠. 높이는 시나리오(프로세스 수, 프레임 수, 파일 유무)로만 정해진다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import {
  PAGES,
  type Event,
  type FrameView,
  type MmapScenario,
  type MmapState,
  type Pte,
  type ProcView,
} from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const LINE = 18;
export const ROW_H = 28;
export const FRAME_H = 48;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  px: number;
  op: Box;
  codeLines: number;
  procs: Box[];
  frames: Box[];
  disk: Box | null;
  counts: Box;
  countLines: number;
}

const SETUP: Record<MmapScenario, { procs: number; frames: number; disk: boolean }> = {
  shared: { procs: 1, frames: 3, disk: true },
  private: { procs: 1, frames: 3, disk: true },
  fork: { procs: 2, frames: 4, disk: false },
};

export function geometry(scenario: MmapScenario, narrow: boolean): Geometry {
  const setup = SETUP[scenario];
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const codeLines = narrow ? 2 : 1;
  const op = { x: 8, y: 8, w: bw, h: 10 + (codeLines + 1) * LINE + 4 };
  const top = op.y + op.h + 8;
  const procH = 24 + PAGES * ROW_H + 6;
  const procs: Box[] = [];
  const frames: Box[] = [];
  let disk: Box | null = null;
  let bottom: number;
  if (!narrow) {
    for (let i = 0; i < setup.procs; i++)
      procs.push({ x: 8, y: top + i * (procH + 8), w: 292, h: procH });
    for (let i = 0; i < setup.frames; i++)
      frames.push({ x: 332, y: top + i * (FRAME_H + 6), w: 160, h: FRAME_H });
    if (setup.disk) disk = { x: 508, y: top, w: 124, h: 24 + PAGES * ROW_H + 6 };
    bottom = Math.max(
      procs[procs.length - 1].y + procH,
      frames[frames.length - 1].y + FRAME_H,
      disk ? disk.y + disk.h : 0,
    );
  } else {
    let y = top;
    for (let i = 0; i < setup.procs; i++) {
      procs.push({ x: 8, y, w: bw, h: procH });
      y += procH + 8;
    }
    const fw = (bw - 6) / 2;
    for (let i = 0; i < setup.frames; i++)
      frames.push({
        x: 8 + (i % 2) * (fw + 6),
        y: y + Math.floor(i / 2) * (FRAME_H + 6),
        w: fw,
        h: FRAME_H,
      });
    y += Math.ceil(setup.frames / 2) * (FRAME_H + 6) + 2;
    if (setup.disk) {
      disk = { x: 8, y, w: bw, h: 24 + ROW_H + 4 };
      y += disk.h + 8;
    }
    bottom = y - 8;
  }
  const countLines = narrow ? setup.procs : 1;
  const counts = { x: 8, y: bottom + 8, w: bw, h: 10 + countLines * LINE };
  return {
    narrow,
    w,
    h: counts.y + counts.h + 8,
    px: narrow ? 11 : 12,
    op,
    codeLines,
    procs,
    frames,
    disk,
    counts,
    countLines,
  };
}

export const MMAP_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    idle: string;
    unborn: string;
    role: Record<ProcView["role"], string>;
    noMapping: string;
    anon: string;
    page: (i: number) => string;
    perm: { read: string; write: string; none: string };
    kind: { free: string; zero: string; anon: string; cache: (page: number) => string };
    maps: (n: number) => string;
    dirty: string;
    disk: string;
    diskPage: (i: number) => string;
    event: Partial<Record<Event, { label: string; cls: string }[]>>;
    read: string;
    counts: (p: ProcView) => string;
  }
> = {
  ko: {
    heading: "메모리 매핑: MAP_SHARED 와 MAP_PRIVATE 파일 매핑, 익명 매핑과 fork 의 쓰기 시 복사",
    idle: "아직 호출 전",
    unborn: "fork 뒤에 생길 자식 자리",
    role: { proc: "프로세스", parent: "부모", child: "자식" },
    noMapping: "매핑 없음",
    anon: "익명",
    page: (i) => `p + ${i * 4096}`,
    perm: { read: "읽기 전용", write: "쓰기 가능", none: "비어 있음" },
    kind: {
      free: "빈 프레임",
      zero: "0 페이지",
      anon: "익명 페이지",
      cache: (n) => `캐시: 파일 ${n}번`,
    },
    maps: (n) => `매핑 ${n}`,
    dirty: "더러움",
    disk: "디스크",
    diskPage: (i) => `${i}번`,
    event: {
      major: [{ label: "큰 부재", cls: "stage-iso-chip--error" }],
      minor: [{ label: "작은 부재", cls: "stage-iso-chip--waiting" }],
      alloc: [
        { label: "작은 부재", cls: "stage-iso-chip--waiting" },
        { label: "새 페이지", cls: "stage-iso-chip--active" },
      ],
      hit: [{ label: "부재 없음", cls: "stage-ps-chip--plain" }],
      notify: [
        { label: "작은 부재", cls: "stage-iso-chip--waiting" },
        { label: "쓰기 허용", cls: "stage-iso-chip--active" },
      ],
      cow: [
        { label: "작은 부재", cls: "stage-iso-chip--waiting" },
        { label: "복사", cls: "stage-iso-chip--active" },
      ],
      reuse: [
        { label: "작은 부재", cls: "stage-iso-chip--waiting" },
        { label: "복사 없음", cls: "stage-ps-chip--plain" },
      ],
      msync: [{ label: "디스크에 씀", cls: "stage-iso-chip--committed" }],
    },
    read: "값",
    counts: (p) => `${p.pid}: 작은 부재 ${p.minor}, 큰 부재 ${p.major}`,
  },
  en: {
    heading:
      "Memory mapping: MAP_SHARED and MAP_PRIVATE file mappings, anonymous memory and copy-on-write after fork",
    idle: "before any call",
    unborn: "slot for the child created by fork",
    role: { proc: "process", parent: "parent", child: "child" },
    noMapping: "no mapping",
    anon: "anon",
    page: (i) => `p + ${i * 4096}`,
    perm: { read: "read-only", write: "writable", none: "empty" },
    kind: {
      free: "free frame",
      zero: "zero page",
      anon: "anon page",
      cache: (n) => `page cache p${n}`,
    },
    maps: (n) => `maps ${n}`,
    dirty: "dirty",
    disk: "disk",
    diskPage: (i) => `p${i}`,
    event: {
      major: [{ label: "major fault", cls: "stage-iso-chip--error" }],
      minor: [{ label: "minor fault", cls: "stage-iso-chip--waiting" }],
      alloc: [
        { label: "minor fault", cls: "stage-iso-chip--waiting" },
        { label: "new page", cls: "stage-iso-chip--active" },
      ],
      hit: [{ label: "no fault", cls: "stage-ps-chip--plain" }],
      notify: [
        { label: "minor fault", cls: "stage-iso-chip--waiting" },
        { label: "now writable", cls: "stage-iso-chip--active" },
      ],
      cow: [
        { label: "minor fault", cls: "stage-iso-chip--waiting" },
        { label: "copy", cls: "stage-iso-chip--active" },
      ],
      reuse: [
        { label: "minor fault", cls: "stage-iso-chip--waiting" },
        { label: "no copy", cls: "stage-ps-chip--plain" },
      ],
      msync: [{ label: "written to disk", cls: "stage-iso-chip--committed" }],
    },
    read: "value",
    counts: (p) => `${p.pid}: minor ${p.minor}, major ${p.major}`,
  },
};

/** C 코드 한 줄을 ", " 와 " | " 뒤에서 접어 폭 안에 넣는다 */
export function wrapCode(code: string, width: number, px: number): string[] {
  const parts = code.split(/(?<=, )|(?<= \| )/);
  const out: string[] = [];
  let line = "";
  for (const part of parts) {
    if (line && textW((line + part).trimEnd(), px) > width) {
      out.push(line.trimEnd());
      line = "    " + part;
    } else line += part;
  }
  if (line) out.push(line.trimEnd());
  return out;
}

/** 호출 띠의 아랫줄: 프로세스 이름, 사건 칩, 읽은 값 */
export function opFooter(s: MmapState, locale: Locale) {
  const t = MMAP_SCENE_TEXT[locale];
  const who = s.op ? `pid ${s.procs[s.op.proc].pid}` : "";
  const chips = t.event[s.event] ?? [];
  const value = s.result !== null ? `${t.read} '${s.result}'` : null;
  return { who, chips, value };
}

/** 아랫줄의 x 자리 */
export function footerPlaces(s: MmapState, locale: Locale, g: Geometry) {
  const f = opFooter(s, locale);
  let x = g.op.x + 12;
  const whoX = x;
  if (f.who) x += textW(f.who, 11) + 12;
  const chipXs = f.chips.map((c) => {
    const cx = x;
    x += chipW(c.label) + 6;
    return cx;
  });
  if (f.chips.length) x += 6;
  const valueX = x;
  const end = f.value ? valueX + textW(f.value, g.px) : x;
  return { ...f, whoX, chipXs, valueX, end };
}

export const pteText = (pte: Pte) => (pte.present ? pte.frame! : "-");
export function permText(pte: Pte, locale: Locale): string {
  const t = MMAP_SCENE_TEXT[locale].perm;
  return !pte.present ? t.none : pte.write ? t.write : t.read;
}

export function vmaText(p: ProcView, locale: Locale): string {
  const t = MMAP_SCENE_TEXT[locale];
  if (!p.vma) return t.noMapping;
  return `${p.vma.perms} ${p.vma.file ?? t.anon}`;
}

export const procTitle = (p: ProcView, locale: Locale) =>
  `${MMAP_SCENE_TEXT[locale].role[p.role]} ${p.pid}`;

export function frameKind(f: FrameView, locale: Locale): string {
  const t = MMAP_SCENE_TEXT[locale].kind;
  return f.kind === "cache" ? t.cache(f.filePage!) : t[f.kind];
}

/** 프레임 상자의 내용 칸 (오른쪽 끝 24 x 24) */
export const dataCell = (b: Box): Box => ({ x: b.x + b.w - 32, y: b.y + 12, w: 24, h: 24 });

/** 프로세스 상자 머리: 이름 13px, 매핑(권한과 파일, 12px 고정폭. 없으면 11px 안내) */
export function procHeader(p: ProcView, locale: Locale, box: Box) {
  const title = procTitle(p, locale);
  const vma = vmaText(p, locale);
  const titleX = box.x + 10;
  const titleEnd = titleX + textW(title, 13);
  const vmaX = titleEnd + 12;
  const vmaEnd = vmaX + textW(vma, p.vma ? 12 : 11);
  return { title, vma, titleX, titleEnd, vmaX, vmaEnd, baseline: box.y + 17 };
}

export const CELL_W = 64;
export const CELL_H = 22;

/** 표 칸 한 줄: 왼쪽 주소, 가운데 권한 글자, 오른쪽 끝 칸 (칸 오른쪽에서 프레임으로 선을 긋는다) */
export function pteRow(box: Box, i: number) {
  const y = box.y + 24 + i * ROW_H;
  return {
    y,
    baseline: y + 15,
    labelX: box.x + 10,
    permX: box.x + 76,
    cell: { x: box.x + box.w - CELL_W - 10, y, w: CELL_W, h: CELL_H },
  };
}

/** 디스크 칸: 넓으면 페이지마다 한 줄, 좁으면 머리 아랫줄에 왼쪽부터 나란히 */
export function diskCell(g: Geometry, i: number) {
  const d = g.disk!;
  const y = g.narrow ? d.y + 24 : d.y + 24 + i * ROW_H;
  const dx = g.narrow ? 96 * i : 0;
  return { labelX: d.x + 10 + dx, baseline: y + 16, cell: { x: d.x + 56 + dx, y, w: 24, h: 24 } };
}

/** 디스크 상자 머리: "디스크" (11px) 와 파일 이름 (12px 고정폭) */
export function diskHeader(g: Geometry, locale: Locale) {
  const d = g.disk!;
  const label = MMAP_SCENE_TEXT[locale].disk;
  const x = d.x + 10;
  const fileX = x + textW(label, 11) + 8;
  return { label, x, fileX, fileEnd: fileX + textW("data.bin", 12), baseline: d.y + 16 };
}

/** 프레임 상자: 첫 줄 이름 13px 고정폭과 종류 11px, 둘째 줄 매핑 수 11px 와 더러움 칩 */
export function frameParts(f: FrameView, locale: Locale, b: Box) {
  const kind = frameKind(f, locale);
  const idX = b.x + 8;
  const kindX = idX + textW(f.id, 13) + 8;
  const kindEnd = kindX + textW(kind, 11);
  const maps = f.kind === "free" ? "" : MMAP_SCENE_TEXT[locale].maps(f.maps);
  const mapsEnd = idX + textW(maps, 11);
  const dirty = f.dirty ? MMAP_SCENE_TEXT[locale].dirty : null;
  const chipX = mapsEnd + 8;
  const chipEnd = dirty ? chipX + chipW(dirty) : mapsEnd;
  return {
    kind,
    idX,
    kindX,
    kindEnd,
    maps,
    mapsEnd,
    dirty,
    chipX,
    chipEnd,
    top: b.y + 17,
    bottom: b.y + 38,
    chipY: b.y + 24,
  };
}

/** 누적 부재 띠의 줄: 넓으면 한 줄, 좁으면 프로세스마다 한 줄. 줄마다 [프로세스 번호, 글자, x] */
export function countParts(s: MmapState, locale: Locale, g: Geometry) {
  const t = MMAP_SCENE_TEXT[locale];
  const out: { proc: number; text: string; x: number; end: number; line: number }[] = [];
  let x = g.counts.x + 12;
  s.procs.forEach((p, i) => {
    const line = g.narrow ? i : 0;
    if (g.narrow) x = g.counts.x + 12;
    const text = t.counts(p);
    const end = x + textW(text, g.px);
    out.push({ proc: i, text, x, end, line });
    x = end + 24;
  });
  return out;
}
