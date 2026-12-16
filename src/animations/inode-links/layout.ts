// inode 와 링크 장면 배치 (OS-020, ADR-0008). 맨 위 명령 띠(친 명령, 사건 칩과 호출), 가운데 세 열(디렉터리 /work 의 표와 그 아래 프로세스,
// inode 칸, 데이터 블록), 맨 아래 결과 띠(터미널에 나온 글, 쓰는 inode 수, df 와 du 가 센 블록 수). 좁은 배치도 세 열이고 폭만 줄인다:
// 선이 왼쪽에서 오른쪽으로 가야 "이름 -> 번호 -> 내용" 이 보이기 때문이다. 상자 자리와 높이는 시나리오로만 정해진다.
// 선은 가로와 세로뿐이다. 위로 가는 선은 위 줄부터, 아래로 가는 선은 아래 줄부터 왼쪽 골을 써서 서로 가로지르지 않게 한다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import { PID, SLOTS, type Event, type LinkScenario, type LinkState } from "./frames";
import type { Inode } from "./fs";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const ROW_H = 24;
export const NODE_H = 80;
const NODE_GAP = 10;
const PAD = 8;
/** 제목 줄과 열 이름 줄 */
const DIR_HEAD = 38;
const PROC_H = 22 + ROW_H + 4;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  scenario: LinkScenario;
  narrow: boolean;
  w: number;
  h: number;
  px: number;
  op: Box;
  dir: Box;
  proc: Box | null;
  nodes: Box[];
  /** 블록 열. 블록 칸은 주인 inode 와 같은 높이에 놓는다 */
  blockX: number;
  blockW: number;
  strip: Box;
}

export function geometry(scenario: LinkScenario, narrow: boolean): Geometry {
  const slots = SLOTS[scenario];
  const w = narrow ? 400 : 640;
  const [lw, gap1, mw, gap2] = narrow ? [108, 36, 124, 14] : [172, 52, 184, 30];
  const op = { x: 8, y: 8, w: w - 16, h: 52 };
  const top = op.y + op.h + 10;
  const dir = { x: 8, y: top, w: lw, h: DIR_HEAD + slots.names * ROW_H + 6 };
  const proc = slots.proc ? { x: 8, y: dir.y + dir.h + 10, w: lw, h: PROC_H } : null;
  const nodes = Array.from({ length: slots.inodes }, (_, i) => ({
    x: 8 + lw + gap1,
    y: top + i * (NODE_H + NODE_GAP),
    w: mw,
    h: NODE_H,
  }));
  const left = proc ?? dir;
  const last = nodes[nodes.length - 1];
  const bottom = Math.max(left.y + left.h, last.y + last.h);
  const blockX = last.x + mw + gap2;
  const strip = { x: 8, y: bottom + 10, w: w - 16, h: 44 };
  return {
    scenario,
    narrow,
    w,
    h: strip.y + strip.h + 8,
    px: narrow ? 11 : 12,
    op,
    dir,
    proc,
    nodes,
    blockX,
    blockW: w - 8 - blockX,
    strip,
  };
}

const ACTIVE = "stage-iso-chip--active";
const WARN = "stage-iso-chip--waiting";
const GOOD = "stage-iso-chip--committed";
const BAD = "stage-iso-chip--error";
const PLAIN = "stage-ps-chip--plain";
export interface Chip {
  label: string;
  cls: string;
}

interface SceneText {
  heading: string;
  dir: string;
  name: string;
  inode: string;
  proc: string;
  gone: string;
  closed: string;
  kind: string;
  file: string;
  symlink: string;
  links: string;
  opens: string;
  size: string;
  bytes: (n: number) => string;
  target: string;
  free: string;
  blocks: string;
  noBlock: string;
  noCall: string;
  out: string;
  noOut: string;
  used: string;
  df: string;
  du: string;
  event: Record<Event, Chip>;
}

export const LINK_SCENE_TEXT: Record<Locale, SceneText> = {
  ko: {
    heading: "이름, inode, 데이터 블록: 링크를 만들고 지울 때 바뀌는 것",
    dir: "/work 의 항목",
    name: "이름",
    inode: "inode",
    proc: `프로세스 ${PID}`,
    gone: "끝남",
    closed: "닫힘",
    kind: "종류",
    file: "일반 파일",
    symlink: "심볼릭 링크",
    links: "링크 수",
    opens: "열림",
    size: "크기",
    bytes: (n) => `${n}`,
    target: "내용",
    free: "비어 있음",
    blocks: "데이터 블록",
    noBlock: "블록 없음",
    noCall: "처음 상태",
    out: "출력",
    noOut: "없음",
    used: "쓰는 inode",
    df: "df 블록",
    du: "du 블록",
    event: {
      start: { label: "시작", cls: PLAIN },
      create: { label: "새 파일", cls: ACTIVE },
      link: { label: "새 이름", cls: ACTIVE },
      symlink: { label: "새 링크", cls: ACTIVE },
      write: { label: "쓰기", cls: PLAIN },
      read: { label: "읽기", cls: PLAIN },
      follow: { label: "따라가기", cls: PLAIN },
      unlink: { label: "이름 지움", cls: WARN },
      free: { label: "모두 풀림", cls: GOOD },
      rename: { label: "이름 바꿈", cls: ACTIVE },
      open: { label: "열기", cls: ACTIVE },
      reopen: { label: "다시 열기", cls: ACTIVE },
      close: { label: "닫기", cls: PLAIN },
      copy: { label: "살려 냄", cls: ACTIVE },
      enoent: { label: "ENOENT", cls: BAD },
    },
  },
  en: {
    heading: "Names, inodes and data blocks: what changes when links are made and removed",
    dir: "/work entries",
    name: "name",
    inode: "inode",
    proc: `process ${PID}`,
    gone: "exited",
    closed: "closed",
    kind: "type",
    file: "regular",
    symlink: "symlink",
    links: "links",
    opens: "open",
    size: "size",
    bytes: (n) => `${n}`,
    target: "text",
    free: "free",
    blocks: "data blocks",
    noBlock: "no block",
    noCall: "initial state",
    out: "output",
    noOut: "none",
    used: "inodes used",
    df: "df blocks",
    du: "du blocks",
    event: {
      start: { label: "start", cls: PLAIN },
      create: { label: "new file", cls: ACTIVE },
      link: { label: "new name", cls: ACTIVE },
      symlink: { label: "new link", cls: ACTIVE },
      write: { label: "write", cls: PLAIN },
      read: { label: "read", cls: PLAIN },
      follow: { label: "follow", cls: PLAIN },
      unlink: { label: "name gone", cls: WARN },
      free: { label: "freed", cls: GOOD },
      rename: { label: "rename", cls: ACTIVE },
      open: { label: "open", cls: ACTIVE },
      reopen: { label: "reopen", cls: ACTIVE },
      close: { label: "close", cls: PLAIN },
      copy: { label: "rescued", cls: ACTIVE },
      enoent: { label: "ENOENT", cls: BAD },
    },
  },
};

export interface Placed {
  text: string;
  x: number;
  y: number;
  end: number;
}
const place = (text: string, x: number, y: number, px: number): Placed => ({
  text,
  x,
  y,
  end: x + textW(text, px),
});
/** 바뀐 값을 두르는 테두리 칸 */
export const frameOf = (p: Placed): Box => ({ x: p.x - 4, y: p.y - 13, w: p.end - p.x + 8, h: 17 });

/** 명령 띠: 윗줄 명령, 아랫줄 사건 칩과 호출 */
export function opParts(s: LinkState, locale: Locale, g: Geometry) {
  const t = LINK_SCENE_TEXT[locale];
  const x = g.op.x + 12;
  const chip = t.event[s.event];
  const y = g.op.y + 40;
  const cmd = place(s.cmd, x, g.op.y + 18, g.px);
  const call = place(s.call || t.noCall, x + chipW(chip.label) + 10, y, g.px);
  return { cmd, chip, chipX: x, chipY: y - 14, call };
}

/** 이름표의 i 번째 줄 */
export function nameRow(g: Geometry, i: number): Box {
  return { x: g.dir.x + 4, y: g.dir.y + DIR_HEAD + i * ROW_H, w: g.dir.w - 8, h: ROW_H - 2 };
}

/** 이름표의 머리: 제목과 열 이름 */
export function dirHead(locale: Locale, g: Geometry) {
  const t = LINK_SCENE_TEXT[locale];
  const x = g.dir.x + PAD;
  const right = g.dir.x + g.dir.w - PAD;
  return {
    title: place(t.dir, x, g.dir.y + 15, 11),
    name: place(t.name, x, g.dir.y + 32, 11),
    inode: place(t.inode, right - textW(t.inode, 11), g.dir.y + 32, 11),
  };
}

/** 이름표 한 줄과 fd 줄의 글자: 왼쪽 이름, 오른쪽 번호 */
export function rowText(b: Box, left: string, right: string, g: Geometry) {
  const y = b.y + 15;
  return {
    left: place(left, b.x + 4, y, g.px),
    right: place(right, b.x + b.w - 4 - textW(right, g.px), y, g.px),
  };
}

/** 프로세스 상자: 제목과 fd 줄 */
export function procParts(s: LinkState, locale: Locale, g: Geometry) {
  const p = g.proc;
  if (p === null) return null;
  const t = LINK_SCENE_TEXT[locale];
  const row = { x: p.x + 4, y: p.y + 22, w: p.w - 8, h: ROW_H - 2 };
  const value = !s.alive ? t.gone : s.fd === null ? t.closed : String(s.fd);
  return {
    title: place(t.proc, p.x + PAD, p.y + 15, 11),
    row,
    text: rowText(row, "fd 3", value, g),
  };
}

/** inode 칸의 글자: 머리(번호), 종류, 링크 수와 열림, 크기 또는 링크에 적힌 글자 */
export function nodeParts(node: Inode, i: number, locale: Locale, g: Geometry) {
  const t = LINK_SCENE_TEXT[locale];
  const b = g.nodes[i];
  const x = b.x + PAD;
  const pair = (label: string, value: string, at: number, y: number) => {
    const l = place(label, at, y, 11);
    return { label: l, value: place(value, l.end + 6, y, g.px) };
  };
  const links = pair(t.links, String(node.links), x, b.y + 52);
  const opensAt = x + textW(t.links, 11) + 6 + textW("0", g.px) + 16;
  return {
    head: place(`inode ${node.ino}`, x, b.y + 17, 13),
    kind: pair(t.kind, node.target === null ? t.file : t.symlink, x, b.y + 35),
    links,
    opens: pair(t.opens, String(node.opens), opensAt, b.y + 52),
    body:
      node.target === null
        ? pair(t.size, t.bytes(node.size), x, b.y + 69)
        : pair(t.target, node.target, x, b.y + 69),
  };
}

/** inode i 의 블록 칸 자리. 열린 채 지우기는 두 칸씩 두 줄, 나머지는 한 칸 */
export function blockCells(g: Geometry, i: number, count: number): Box[] {
  const b = g.nodes[i];
  const grid = g.scenario === "open";
  const h = grid ? (NODE_H - 6) / 2 : 40;
  const w = grid ? (g.blockW - 6) / 2 : g.blockW;
  return Array.from({ length: count }, (_, k) => ({
    x: g.blockX + (grid ? (k % 2) * (w + 6) : 0),
    y: grid ? b.y + Math.floor(k / 2) * (h + 6) : b.y + (NODE_H - h) / 2,
    w,
    h,
  }));
}

export interface Edge {
  key: string;
  points: [number, number][];
  /** 이 단계에 지나간 선 */
  hot: boolean;
  dashed: boolean;
}

/** 이름 -> inode, fd -> inode, inode -> 블록은 실선, 심볼릭 링크 안의 글자 -> 이름은 점선 */
export function edges(s: LinkState, g: Geometry): Edge[] {
  const out: Edge[] = [];
  const slotOf = (ino: number) => s.inodes.findIndex((n) => n?.ino === ino);
  const right = g.dir.x + g.dir.w;
  const boxX = g.nodes[0].x;
  const step = g.narrow ? 7 : 10;
  const first = right + (g.narrow ? 6 : 10);
  const bendAt = (k: number) => first + k * step;
  const links = s.names.flatMap((n, i) => {
    if (!n) return [];
    const row = nameRow(g, i);
    const from = row.y + 8;
    const to = g.nodes[slotOf(n.ino)].y + 12 + i * 10;
    return [{ i, name: n.name, ino: n.ino, from, to }];
  });
  // 위로 가는 선은 위 줄부터, 아래로 가는 선은 아래 줄부터 왼쪽 골을 쓴다
  const order = [
    ...links.filter((l) => l.to <= l.from),
    ...links.filter((l) => l.to > l.from).reverse(),
  ];
  order.forEach((l, k) => {
    const x = bendAt(k);
    out.push({
      key: `name:${l.name}`,
      points: [
        [right, l.from],
        [x, l.from],
        [x, l.to],
        [boxX, l.to],
      ],
      hot: s.trail.includes(`name:${l.name}`),
      dashed: false,
    });
  });
  if (g.proc && s.fd !== null) {
    const y = g.proc.y + 22 + 11;
    const to = g.nodes[slotOf(s.fd)].y + NODE_H - 12;
    const x = bendAt(3) - (g.narrow ? 0 : 2);
    out.push({
      key: "fd",
      points: [
        [right, y],
        [x, y],
        [x, to],
        [boxX, to],
      ],
      hot: s.trail.includes("fd"),
      dashed: false,
    });
  }
  s.inodes.forEach((n, i) => {
    if (!n) return;
    const b = g.nodes[i];
    if (n.target !== null) {
      const row = s.names.findIndex((e) => e?.name === n.target);
      if (row >= 0) {
        const r = nameRow(g, row);
        const y = b.y + 65;
        const x = bendAt(3) - (g.narrow ? 0 : 2);
        out.push({
          key: "target",
          points: [
            [boxX, y],
            [x, y],
            [x, r.y + 17],
            [right, r.y + 17],
          ],
          hot: s.trail.includes("target"),
          dashed: true,
        });
      }
    } else if (n.blocks.length > 0) {
      const y = g.scenario === "open" ? b.y + (NODE_H - 6) / 4 : b.y + NODE_H / 2;
      out.push({
        key: `data:${n.ino}`,
        points: [
          [b.x + b.w, y],
          [g.blockX, y],
        ],
        hot: s.trail.includes(`ino:${n.ino}`),
        dashed: false,
      });
    }
  });
  return out;
}

/** 화살촉: 마지막 토막의 방향으로 */
export function head(points: [number, number][]): string {
  const [x, y] = points[points.length - 1];
  const d = points[points.length - 2][0] < x ? -1 : 1;
  return `${x},${y} ${x + d * 6},${y - 3.5} ${x + d * 6},${y + 3.5}`;
}

/** 결과 띠: 윗줄 출력, 아랫줄 세 수 */
export function stripParts(s: LinkState, locale: Locale, g: Geometry) {
  const t = LINK_SCENE_TEXT[locale];
  const x = g.strip.x + 12;
  const y1 = g.strip.y + 17;
  const y2 = g.strip.y + 35;
  const label = place(t.out, x, y1, 11);
  const out = { label, value: place(s.out || t.noOut, label.end + 8, y1, g.px) };
  const used = s.inodes.filter((n) => n !== null).length;
  let at = x;
  const counts = (
    [
      ["used", t.used, used],
      ["df", t.df, s.df],
      ["du", t.du, s.du],
    ] as const
  ).map(([key, name, value]) => {
    const l = place(name, at, y2, 11);
    const v = place(String(value), l.end + 6, y2, g.px);
    at = v.end + 20;
    return { key, label: l, value: v };
  });
  return { out, counts };
}
