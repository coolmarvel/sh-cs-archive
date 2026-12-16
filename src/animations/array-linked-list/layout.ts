// 배열과 연결 리스트 장면 배치 (DSA-010, ADR-0008). 위에서 아래로 연산 띠(부른 메서드와 돌려준 값), 구조마다 상자 하나, 범례.
// 상자 머리에는 이름과 센 수(옮김, 걸음, 링크, 크기)가 있고, 넓으면 이름과 한 줄, 좁으면 이름 아래 줄에 쓴다.
// 배열 칸은 한 줄로 붙어 있고 번호가 아래에, 연결 리스트 노드는 떨어져 있고 사이에 next(위 선)와 prev(아래 선)가 있다.
// 새로 넣은 노드는 두 노드 사이의 한 줄 아래에 놓여, 원래 있던 노드가 움직이지 않는다는 것이 보인다.
// 높이는 시나리오로만 정해져 단계를 넘겨도 장면이 흔들리지 않는다. 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import type { LinkedView, ListScenario, ListsState, NodeView } from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const LEGEND_BOX = 12;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 칸의 색: 채움, 빈 칸, 이번 단계, 옮긴 뒤 남은 값, 새로 넣은 원소 */
export type CellRole = "filled" | "empty" | "current" | "base" | "chosen";

type CountKey = "moves" | "copies" | "size" | "cap" | "per" | "hops" | "total" | "links" | "shift";

export const SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    returned: string;
    count: Record<CountKey, string>;
    old: string;
    none: string;
    adds: string;
    order: string;
    here: string;
    legend: Record<ListScenario, [CellRole, string][]>;
  }
> = {
  ko: {
    heading: "배열과 연결 리스트: 가운데 넣기와 빼기, 노드 걷기, 배열 늘리기, 원형 배열",
    returned: "돌려줌",
    count: {
      moves: "옮김",
      copies: "복사",
      size: "크기",
      cap: "용량",
      per: "추가당",
      hops: "걸음",
      total: "걸음 합",
      links: "링크",
      shift: "remove(0) 이면",
    },
    old: "옛 배열",
    none: "없음",
    adds: "add 마다 복사한 수",
    order: "꺼낼 순서",
    here: "지금",
    legend: {
      insert: [
        ["chosen", "새 원소"],
        ["current", "이번 단계"],
        ["base", "남은 옛 값"],
        ["empty", "빈 칸"],
      ],
      remove: [
        ["current", "이번 단계"],
        ["base", "남은 옛 값"],
        ["empty", "빈 칸, 떼어 낸 노드"],
      ],
      walk: [
        ["current", "지금 노드"],
        ["chosen", "새 노드"],
      ],
      grow: [
        ["current", "이번에 적음"],
        ["base", "버릴 배열"],
        ["empty", "빈 칸"],
      ],
      ring: [
        ["current", "이번 단계"],
        ["filled", "든 칸"],
        ["empty", "빈 칸"],
      ],
    },
  },
  en: {
    heading:
      "Arrays and linked lists: inserting and removing in the middle, walking nodes, growing, and a circular array",
    returned: "returns",
    count: {
      moves: "moves",
      copies: "copies",
      size: "size",
      cap: "capacity",
      per: "per add",
      hops: "hops",
      total: "total hops",
      links: "links",
      shift: "remove(0) shifts",
    },
    old: "old array",
    none: "none",
    adds: "copies made by each add",
    order: "order out",
    here: "here",
    legend: {
      insert: [
        ["chosen", "new"],
        ["current", "this step"],
        ["base", "leftover value"],
        ["empty", "empty"],
      ],
      remove: [
        ["current", "this step"],
        ["base", "leftover value"],
        ["empty", "empty or unlinked"],
      ],
      walk: [
        ["current", "current node"],
        ["chosen", "new node"],
      ],
      grow: [
        ["current", "just written"],
        ["base", "to be dropped"],
        ["empty", "empty"],
      ],
      ring: [
        ["current", "this step"],
        ["filled", "in use"],
        ["empty", "empty"],
      ],
    },
  },
};

export interface Row {
  x0: number;
  y: number;
  pitch: number;
  w: number;
  h: number;
}

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  strip: Box;
  /** 배열 상자와 칸. 연결 리스트만 있는 시나리오는 null */
  array: { box: Box; row: Row; indexY: number } | null;
  /** 배열 늘리기: 옛 배열 줄과 add 마다 복사한 수의 줄 */
  grow: { oldY: number; oldRow: Row; addsY: number; addsX: number; addsPitch: number } | null;
  linked: { box: Box; labelY: number; row: Row; lowY: number; d1: number; d2: number } | null;
  ring: {
    box: Box;
    headY: number;
    row: Row;
    indexY: number;
    tailY: number;
    loopY: number;
    orderY: number;
  } | null;
  legendY: number;
}

/** 상자 머리의 높이: 좁으면 이름 아래에 센 수를 한 줄 더 쓴다 */
export const headH = (narrow: boolean) => (narrow ? 46 : 30);

const CELLS: Record<ListScenario, number> = { insert: 10, remove: 10, walk: 0, grow: 13, ring: 14 };
export const NODE_COLS = 8;

export function geometry(scenario: ListScenario, narrow: boolean): Geometry {
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const inner = bw - 20;
  const strip = { x: 8, y: 8, w: bw, h: 32 };
  let y = strip.y + strip.h + 8;
  const g: Geometry = {
    narrow,
    w,
    h: 0,
    strip,
    array: null,
    grow: null,
    linked: null,
    ring: null,
    legendY: 0,
  };
  const cells = CELLS[scenario];
  if (scenario === "insert" || scenario === "remove" || scenario === "grow") {
    const pitch = Math.floor(inner / cells);
    const row = { x0: 18, y: y + headH(narrow), pitch, w: pitch - 2, h: 28 };
    const indexY = row.y + row.h + 14;
    let h = indexY + 10 - y;
    if (scenario === "grow") {
      const oldY = indexY + 24;
      const oldRow = { ...row, y: oldY + 8 };
      const addsY = oldRow.y + row.h + 24;
      g.grow = { oldY, oldRow, addsY, addsX: 18, addsPitch: pitch };
      h = addsY + 36 + 10 - y;
    }
    g.array = { box: { x: 8, y, w: bw, h }, row, indexY };
    y += h + 8;
  }
  if (scenario === "insert" || scenario === "remove" || scenario === "walk") {
    const pitch = Math.floor(inner / NODE_COLS);
    const nw = narrow ? 32 : 44;
    const labelY = y + headH(narrow) + 10;
    const row = { x0: 18 + (inner - pitch * NODE_COLS) / 2, y: labelY + 6, pitch, w: nw, h: 28 };
    const lowY = row.y + row.h + 26;
    const h = lowY + row.h + 10 - y;
    g.linked = {
      box: { x: 8, y, w: bw, h },
      labelY,
      row,
      lowY,
      d1: narrow ? 9 : 20,
      d2: narrow ? 4 : 8,
    };
    y += h + 8;
  }
  if (scenario === "ring") {
    const pitch = Math.floor((inner - 24) / cells);
    const headY = y + headH(narrow) + 10;
    const row = { x0: 18 + (inner - pitch * cells) / 2, y: headY + 6, pitch, w: pitch - 2, h: 28 };
    const indexY = row.y + row.h + 14;
    const tailY = indexY + 15;
    const loopY = tailY + 10;
    const orderY = loopY + 20;
    const h = orderY + 12 - y;
    g.ring = { box: { x: 8, y, w: bw, h }, headY, row, indexY, tailY, loopY, orderY };
    y += h + 8;
  }
  g.legendY = y + 10;
  g.h = g.legendY + 10;
  return g;
}

export const cellX = (r: Row, i: number) => r.x0 + i * r.pitch + (r.pitch - r.w) / 2;
export const cellMid = (r: Row, i: number) => r.x0 + i * r.pitch + r.pitch / 2;

export interface Count {
  key: CountKey;
  label: string;
  value: string;
  /** 이 시나리오에서 가장 넓은 값. 자리를 미리 잡아 뒤 칸이 움직이지 않게 한다 */
  slot: string;
}

export function arrayCounts(s: ListsState, locale: Locale): Count[] {
  const a = s.array;
  if (!a) return [];
  const t = SCENE_TEXT[locale].count;
  const size: Count = { key: "size", label: t.size, value: String(a.size), slot: "10" };
  const cap: Count = { key: "cap", label: t.cap, value: String(a.cells.length), slot: "10" };
  if (s.scenario !== "grow")
    return [{ key: "moves", label: t.moves, value: String(a.moves), slot: "0" }, size, cap];
  const per = a.adds.length ? (a.copies / a.adds.length).toFixed(1) : "-";
  return [
    { key: "copies", label: t.copies, value: String(a.copies), slot: "10" },
    { key: "per", label: t.per, value: per, slot: "1.9" },
    size,
    cap,
  ];
}

export function linkedCounts(s: ListsState, locale: Locale): Count[] {
  const l = s.linked;
  if (!l) return [];
  const t = SCENE_TEXT[locale].count;
  const out: Count[] = [{ key: "hops", label: t.hops, value: String(l.hops), slot: "0" }];
  if (s.scenario === "walk")
    out.push({ key: "total", label: t.total, value: String(l.totalHops), slot: "0" });
  out.push({ key: "links", label: t.links, value: String(l.links), slot: "0" });
  out.push({
    key: "size",
    label: t.size,
    value: String(l.size),
    slot: s.scenario === "walk" ? "10" : "0",
  });
  return out;
}

export function ringCounts(s: ListsState, locale: Locale): Count[] {
  const d = s.deque;
  if (!d) return [];
  const t = SCENE_TEXT[locale].count;
  return [
    { key: "copies", label: t.copies, value: String(d.copies), slot: "0" },
    { key: "shift", label: t.shift, value: String(d.shifted), slot: "21" },
    { key: "size", label: t.size, value: String(d.size), slot: "0" },
    { key: "cap", label: t.cap, value: String(d.cells.length), slot: "14" },
  ];
}

/** 센 수의 자리. 넓으면 상자 오른쪽 끝에 맞추고, 좁으면 이름 아래 줄 왼쪽에서 시작한다 */
export function countPlaces(counts: Count[], box: Box, narrow: boolean) {
  const widths = counts.map((c) => textW(c.label, 11) + 6 + textW(c.slot, 12));
  const gap = narrow ? 12 : 16;
  const all = widths.reduce((a, b) => a + b, 0) + gap * (counts.length - 1);
  let x = narrow ? box.x + 10 : box.x + box.w - 10 - all;
  const y = box.y + (narrow ? 36 : 19);
  return counts.map((c, i) => {
    const lx = x;
    const vx = lx + textW(c.label, 11) + 6;
    x += widths[i] + gap;
    return { ...c, lx, vx, vw: textW(c.value, 12), end: vx + textW(c.slot, 12), y };
  });
}

/** 배열 칸의 역할 */
export function arrayRole(s: ListsState, i: number): CellRole {
  const a = s.array!;
  if (s.scenario === "insert" && s.target !== null && a.cells[i] === s.target) return "chosen";
  if (a.hot.includes(i)) return "current";
  if (a.stale === i) return "base";
  return a.cells[i] === null ? "empty" : "filled";
}

export function nodeRole(s: ListsState, n: NodeView): CellRole {
  if (n.out) return "empty";
  if (n.low) return "chosen";
  return s.linked!.at === n.id ? "current" : "filled";
}

export const ringRole = (s: ListsState, i: number): CellRole =>
  s.deque!.hot.includes(i) ? "current" : s.deque!.cells[i] === null ? "empty" : "filled";

/** 노드 위 글자: first, last, 반복자의 next, 걷는 자리 */
export function nodeLabels(s: ListsState, g: Geometry, locale: Locale) {
  const { row, labelY } = g.linked!;
  const l = s.linked!;
  return l.nodes
    .filter((n) => !n.low && !n.out)
    .flatMap((n) => {
      const text =
        n.id === l.first
          ? "first"
          : n.id === l.last
            ? "last"
            : n.id === l.cursor
              ? "next"
              : n.id === l.at
                ? SCENE_TEXT[locale].here
                : null;
      return text ? [{ text, x: cellMid(row, n.col), y: labelY }] : [];
    });
}

export interface Link {
  key: string;
  d: string;
  /** 화살촉 꼭짓점과 들어오는 방향(단위 벡터) */
  tip: [number, number];
  dir: [number, number];
  fresh: boolean;
}

/** 노드 사이의 next 와 prev. 이웃이면 곧은 선 둘, 새 노드와는 비스듬한 선, 떼어 낸 노드를 건너뛰면 아래로 도는 선 */
export function linkPaths(l: LinkedView, g: Geometry): Link[] {
  const { row, lowY, d1, d2 } = g.linked!;
  const by = new Map(l.nodes.map((n) => [n.id, n]));
  const out: Link[] = [];
  const bottom = row.y + row.h;
  const line = (key: string, a: [number, number], b: [number, number]) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    out.push({
      key,
      d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,
      tip: b,
      dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
      fresh: l.fresh.includes(key),
    });
  };
  const arc = (key: string, from: number, to: number, deep: number) =>
    out.push({
      key,
      d: `M${from} ${bottom}C${from} ${bottom + deep} ${to} ${bottom + deep} ${to} ${bottom}`,
      tip: [to, bottom],
      dir: [0, -1],
      fresh: l.fresh.includes(key),
    });
  const shift = g.narrow ? 8 : 9;
  for (const n of l.nodes)
    for (const way of ["next", "prev"] as const) {
      const id = n[way];
      const m = id === null ? undefined : by.get(id);
      if (!m) continue;
      const key = `${n.id}.${way}`;
      const sign = way === "next" ? 1 : -1;
      if (!n.low && !m.low) {
        if (Math.abs(n.col - m.col) === 1) {
          const y = row.y + row.h * (way === "next" ? 0.32 : 0.68);
          line(
            key,
            [cellMid(row, n.col) + (sign * row.w) / 2, y],
            [cellMid(row, m.col) - (sign * row.w) / 2, y],
          );
        } else if (way === "next") arc(key, cellMid(row, n.col) + 8, cellMid(row, m.col) - 8, 24);
        else arc(key, cellMid(row, n.col), cellMid(row, m.col), 38);
        continue;
      }
      // 한쪽이 아래 줄의 새 노드: 가운데 x 에서 위 노드 쪽은 d1, 새 노드 쪽은 d2 만큼 떨어지고 prev 는 바깥으로 shift 더
      const low = n.low ? n : m;
      const top = n.low ? m : n;
      const side = top.col < low.col ? -1 : 1;
      const mid = cellMid(row, low.col);
      // 왼쪽에서는 next 가 안쪽, 오른쪽에서도 next 가 안쪽
      const off = way === "next" ? 0 : shift;
      const pTop: [number, number] = [mid + side * (d1 + off), bottom];
      const pLow: [number, number] = [mid + side * (d2 + off), lowY];
      if (n.low) line(key, pLow, pTop);
      else line(key, pTop, pLow);
    }
  return out;
}

/** 화살촉 세 점 */
export function arrowPoints({ tip, dir }: Link, size: number): string {
  const [x, y] = tip;
  const [dx, dy] = dir;
  const bx = x - dx * size;
  const by = y - dy * size;
  const h = size * 0.55;
  return [
    [x, y],
    [bx - dy * h, by + dx * h],
    [bx + dy * h, by - dx * h],
  ]
    .map((p) => p.map((v) => v.toFixed(1)).join(","))
    .join(" ");
}

/** 원형 배열: 마지막 칸에서 첫 칸으로 돌아오는 선 */
export function loopPath(g: Geometry, cells: number): Link {
  const { row, loopY } = g.ring!;
  const y = row.y + row.h / 2;
  const left = cellX(row, 0);
  const right = cellX(row, cells - 1) + row.w;
  return {
    key: "loop",
    d: `M${right} ${y}H${right + 9}V${loopY}H${left - 9}V${y}H${left}`,
    tip: [left, y],
    dir: [1, 0],
    fresh: false,
  };
}

/** 덱을 head 부터 읽은 순서 */
export function dequeOrder(s: ListsState): string {
  const d = s.deque!;
  const n = d.cells.length;
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const c = d.cells[(d.head + k) % n];
    if (c !== null) out.push(c);
  }
  return out.join(" ");
}

/** 이름표(11px) 다음 값이 시작하는 x */
export const afterLabel = (x: number, label: string) => x + Math.ceil(textW(label, 11)) + 8;

export function legendPlaces(locale: Locale, scenario: ListScenario) {
  let x = 18;
  return SCENE_TEXT[locale].legend[scenario].map(([role, text]) => {
    const at = x;
    x += LEGEND_BOX + 6 + textW(text, 11) + 14;
    return { role, text, x: at, end: x - 14 };
  });
}

/** 돌려준 값 칩의 자리: 띠의 오른쪽 끝 */
export function resultPlace(s: ListsState, g: Geometry, locale: Locale) {
  if (s.result === null) return null;
  const label = `${SCENE_TEXT[locale].returned} ${s.result}`;
  const w = chipW(label);
  return { label, w, x: g.strip.x + g.strip.w - 8 - w, y: g.strip.y + 6 };
}
