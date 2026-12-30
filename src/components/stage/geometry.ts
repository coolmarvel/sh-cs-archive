// 장면의 도형 계산. 그리지 않고 숫자만 다룬다 (순수 함수, stage-kit.test.ts 가 검사한다).
//   trim    선이 물건의 겉모양 앞에서 멈추는 자리
//   sway    비스듬히 놓인 두 물건을 잇는 S 자 선
//   follow  그 선을 따라 가는 상자의 길
import type { Point } from "./view";

/** 물건이 차지하는 네모 */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const n1 = (v: number) => String(Math.round(v * 10) / 10);
const at = (x: number, y: number) => `${n1(x)} ${n1(y)}`;

/** 가운데가 (x, y) 인 물건이 차지하는 자리 */
export interface Solid extends Rect {
  /** 그리는 차례 */
  order: number;
  /** 흰 테를 둘렀나 */
  ringed?: boolean;
}

/** 지금 보는 상자의 흰 테. 상자의 가장자리에 걸쳐 두르고 앞면을 들여 틈을 둔다. 옆 상자를 건드리지 않는다 */
export const RING = { line: 2.4 } as const;

/** 흰 테를 두를 때 앞면을 들이는 폭. 작은 칸에서는 글자가 테에 닿지 않게 줄인다 */
export const ringInset = (w: number, h: number) =>
  Math.min(3.4, Math.max(1.9, Math.min(w, h) * 0.085));

/** 점선 칸은 이만큼 안쪽에 그린다. 같은 크기의 상자가 앉으면 점선이 다 가려진다 */
export const SLOT_INSET = 1.6;

export function boxRadius(w: number, h: number): number {
  return Math.max(3.5, Math.min(10, Math.min(w, h) * 0.17));
}

type Edge = readonly [Point, Point];

/** 물건의 겉모양을 more 만큼 키운 네 변. 흰 테를 두른 상자는 테까지가 겉모양이다 */
function outline(s: Solid, more = 0): Edge[] {
  const { l, r, t, b } = sides(s, more);
  const p: Point[] = [
    { x: l, y: t },
    { x: r, y: t },
    { x: r, y: b },
    { x: l, y: b },
  ];
  return p.map((from, i) => [from, p[(i + 1) % p.length]] as const);
}

const sides = (s: Solid, more = 0) => {
  const grow = more + (s.ringed ? RING.line / 2 : 0);
  return {
    l: s.x - s.w / 2 - grow,
    r: s.x + s.w / 2 + grow,
    t: s.y - s.h / 2 - grow,
    b: s.y + s.h / 2 + grow,
  };
};

/** 점이 겉모양 안에 있나 */
export function inside(p: Point, s: Solid, grow = 0): boolean {
  return outline(s, grow).every(
    ([a, b]) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) >= -0.01,
  );
}

/** 선분 a -> b 가 p -> q 와 만나는 자리 (a 에서 0, b 에서 1). 만나지 않으면 null */
function meet(a: Point, b: Point, p: Point, q: Point): number | null {
  const rx = b.x - a.x;
  const ry = b.y - a.y;
  const sx = q.x - p.x;
  const sy = q.y - p.y;
  const cross = rx * sy - ry * sx;
  if (Math.abs(cross) < 1e-9) return null;
  const t = ((p.x - a.x) * sy - (p.y - a.y) * sx) / cross;
  const u = ((p.x - a.x) * ry - (p.y - a.y) * rx) / cross;
  return t < 0 || t > 1 || u < -1e-6 || u > 1 + 1e-6 ? null : t;
}

/** 선분 a -> b 에서 겉모양에 처음 닿는 자리 (0 ~ 1). 닿지 않으면 null */
export function entry(a: Point, b: Point, s: Solid): number | null {
  const hits = outline(s).flatMap(([p, q]) => meet(a, b, p, q) ?? []);
  return hits.length ? Math.min(...hits) : null;
}

/** 겉모양의 조금 안쪽을 한 바퀴 도는 길. 가장자리를 스치는 선은 물건을 넘어가는 것이 아니다 */
export const around = (s: Solid): Point[] => {
  const edges = outline(s, -4);
  return [...edges.map(([p]) => p), edges[0][0]];
};

/** 끝에서 이만큼 안쪽에서 만나는 것은 가로지르는 것이 아니라 닿은 것이다 (갈라지는 자리, 꽂힌 자리) */
const TOUCH = 12;

/** 두 길이 서로 가로지르나 */
export function crosses(one: readonly Point[], other: readonly Point[]): boolean {
  const tips = [one[0], one[one.length - 1], other[0], other[other.length - 1]];
  return one.slice(1).some((b, i) =>
    other.slice(1).some((q, j) => {
      const a = one[i];
      const t = meet(a, b, other[j], q);
      if (t === null) return false;
      const spot = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      return tips.every((tip) => gapOf(tip, spot) > TOUCH);
    }),
  );
}

/** 선의 끝이 가던 쪽으로 이만큼 안에 물건이 있으면 그 물건을 겨눈 것으로 보고 이어 붙인다 */
const REACH = 46;
/** 겨누는 폭의 반. 가까이 붙은 두 물건 사이를 가리켜도 그 앞에서 멈춘다 */
const WIDE = 6;
/** 비스듬히 온 끝은 이만큼 안에 있는 가장 가까운 물건에 붙인다. 가로나 세로로 곧은 선은 기울지 않게 두고 본다 */
const NEAR = 26;
/** 물건이 없을 때 이만큼 안에 있는 글자에 붙인다 */
const TEXT = 14;
/** 먼저 그린 상자의 이만큼 안쪽을 가리키면, 상자가 아니라 그 안의 무언가를 가리킨 것이다 */
const DEEP = 14;

/** 물건의 가장자리에서 p 와 가장 가까운 점 */
function nearest(p: Point, s: Solid): Point {
  const { l, r, t, b } = sides(s);
  return { x: Math.min(r, Math.max(l, p.x)), y: Math.min(b, Math.max(t, p.y)) };
}

export const gapOf = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** 무대에 놓인 것들. 선이 무엇에 닿고 무엇을 피하는지 정한다 */
export interface Ground {
  /** 물건의 몸. 장비는 그림과 이름이 같은 order 로 함께 들어 있다(그림이 먼저다) */
  solids: readonly Solid[];
  /** 구역의 네모. 테두리에 있는 끝은 구역에 꽂은 선이다 */
  frames?: readonly Rect[];
  /** 물건에 딸리지 않은 글자의 네모. 선은 글자를 넘어서 잇지 않는다 */
  words?: readonly Rect[];
}

interface Aim {
  solid: Solid;
  at: Point;
}

/**
 * 끝 점 to 가 겨눈 물건과, 선이 멈출 자리. prev 는 그 앞의 점이다. 겨눈 물건이 없으면 null.
 *   끝 점이 물건 안에 있으면  그 가운데 가장 작은 것을 겨눈 것이다. 선을 덮는(나중에 그리는) 물건도 함께 본다
 *   끝 점이 밖에 있으면      가던 쪽으로 뻗어 처음 닿는 물건까지 잇는다. 장면마다 다르던 틈이 하나로 맞는다
 *   그래도 없으면           가까이 있는 물건에, 물건도 없으면 바로 옆의 글자에 붙인다
 */
function aimAt(
  prev: Point,
  to: Point,
  order: number,
  solids: readonly Solid[],
  words: readonly Rect[],
): Aim | null {
  const held = solids.filter((s) => inside(to, s) && !inside(prev, s));
  if (held.length) {
    // 먼저 그린 상자의 깊은 안쪽이면 상자가 아니라 그 안의 무언가를 가리킨 것이다
    const aims = held.filter((s) => s.order > order || !inside(to, s, -DEEP));
    if (aims.length === 0) return null;
    const solid = aims.reduce((a, b) => (a.w * a.h <= b.w * b.h ? a : b));
    let t = 1;
    for (const s of solids) {
      const same = s.order === solid.order;
      if (!same && (s.order < order || !aims.includes(s))) continue;
      const hit = entry(prev, to, s);
      if (hit !== null && hit < t) t = hit;
    }
    return { solid, at: { x: prev.x + (to.x - prev.x) * t, y: prev.y + (to.y - prev.y) * t } };
  }
  const len = gapOf(prev, to) || 1;
  const ux = (to.x - prev.x) / len;
  const uy = (to.y - prev.y) / len;
  /** 가던 쪽으로 뻗은 선(옆으로 side 만큼 비켜서)이 물건에 닿는 자리 (REACH 의 몫) */
  const beam = (rect: Rect, side: number) => {
    const start = { x: to.x - uy * side, y: to.y + ux * side };
    const end = { x: start.x + ux * REACH, y: start.y + uy * REACH };
    return entry(start, end, { ...rect, order });
  };
  let ahead: Aim | null = null;
  let hits = 1;
  for (const solid of solids)
    for (const side of [0, -WIDE, WIDE]) {
      const hit = beam(solid, side);
      if (hit === null || hit >= hits) continue;
      hits = hit;
      ahead = { solid, at: { x: to.x + ux * REACH * hit, y: to.y + uy * REACH * hit } };
    }
  const wall = words.some((w) => {
    const hit = beam(w, 0);
    return hit !== null && hit < hits;
  });
  const beside = (things: readonly Solid[], most: number) => {
    let found: Aim | null = null;
    let near = most;
    for (const solid of things) {
      const at = nearest(to, solid);
      if (gapOf(to, at) >= near || inside(prev, solid)) continue;
      near = gapOf(to, at);
      found = { solid, at };
    }
    return found;
  };
  const level = Math.min(Math.abs(ux), Math.abs(uy)) < 0.02;
  // 비스듬히 온 선은 바로 앞의 물건 옆을 스쳐 그다음 물건에 닿기도 한다. 훨씬 가까운 것이 있으면 그쪽이다
  const most = level ? 0 : Math.min(NEAR, ahead && !wall ? hits * REACH * 0.6 : NEAR);
  return (
    beside(solids, most) ??
    (wall ? null : ahead) ??
    beside(
      words.map((w) => ({ ...w, w: w.w + 6, h: w.h + 6, order })),
      TEXT,
    )
  );
}

/** 점이 네모에서 옆으로, 위아래로 나와 있는 만큼. 안에 있으면 음수다 */
const offOf = (p: Point, f: Rect) => ({
  x: Math.abs(p.x - f.x) - f.w / 2,
  y: Math.abs(p.y - f.y) - f.h / 2,
});

/** 끝 점이 구역의 테두리에 있나. 그러면 구역에 꽂은 선이다 */
const onFrame = (p: Point, f: Rect) => {
  const { x, y } = offOf(p, f);
  return Math.abs(Math.max(x, y)) < 5;
};

/** 구역 앞에서 이만큼 못 미친 끝도 그 구역에 꽂는다 */
const DOCK = 16;

/** 끝 점이 겨눈 것: 구역의 테두리와 물건 가운데 먼저 닿는 쪽 */
function targetOf(
  prev: Point,
  p: Point,
  order: number,
  { solids, frames = [], words = [] }: Ground,
): Aim | null {
  const aim = aimAt(prev, p, order, solids, words);
  const on = frames.find((f) => onFrame(p, f));
  if (on) return { solid: { ...on, order: -1 }, at: p };
  if (solids.some((s) => inside(p, s))) return aim;
  let first = aim;
  for (const frame of frames) {
    const solid = { ...frame, order: -1 };
    const at = nearest(p, solid);
    // 구역의 밖에서 구역 쪽으로 가던 끝만 본다
    if (inside(p, solid) || gapOf(p, at) > DOCK || gapOf(prev, at) < gapOf(prev, p)) continue;
    if (!first || gapOf(p, at) < gapOf(p, first.at)) first = { solid, at };
  }
  return first;
}

/** 두 끝이 모두 그 안에 있는 물건은 바탕이다 (담는 상자 안의 선) */
const outsideOf = (from: Point, to: Point, solids: readonly Solid[]) =>
  solids.filter((s) => !(inside(from, s) && inside(to, s)));

/** 선의 두 끝을 물건 앞에서 자른다. 구역의 테두리에 있는 끝은 그대로 둔다 */
export function trim(
  points: readonly Point[],
  order: number,
  ground: Ground,
  arrow: boolean,
): Point[] {
  const out = [...points];
  const from = out[0];
  const last = out.length - 1;
  const to = out[last];
  const near = { ...ground, solids: outsideOf(from, to, ground.solids) };
  const stop = (prev: Point, p: Point) => targetOf(prev, p, order, near)?.at ?? p;
  const end = stop(out[last - 1], to);
  const start = stop(out[1], from);
  const line = last === 1 ? gapOf(start, end) : Infinity;
  const pull = (p: Point, back: Point, by: number): Point => {
    const len = gapOf(p, back);
    if (len <= by || by <= 0) return p;
    return { x: p.x - ((p.x - back.x) / len) * by, y: p.y - ((p.y - back.y) / len) * by };
  };
  const room = Math.max(1, Math.min(6, (line - 18) / 2));
  out[0] =
    start === from ? from : pull(start, last === 1 ? end : out[1], arrow ? Math.min(3, room) : 0);
  out[last] = end === to ? to : pull(end, last === 1 ? start : out[last - 1], arrow ? room : 0);
  return out;
}

/** 비스듬한 선 하나: 시작, 끝, 시작에서 나가는 쪽, 끝으로 들어가는 쪽 */
export interface Sway {
  a: Point;
  b: Point;
  out: Point;
  into: Point;
}

const clampTo = (v: number, lo: number, hi: number) =>
  lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));

/** 마주 보는 두 변에서 선이 꽂히는 자리. 변의 두 끝(lo, hi)과 장면이 겨눈 자리(at) */
interface Port {
  lo: number;
  hi: number;
  at: number;
}

/** 이만큼 어긋난 두 자리는 곧은 선 하나로 잇는다. 이보다 짧게 굽히면 구불거려 보인다 */
const JOG = 30;

/**
 * 두 변에 꽂을 자리. 조금 어긋났으면 한 자리로 모은다. 장면이 일부러 가운데를 비켜 적은 쪽(표의 칸, 노드의 칸)을 지키고,
 * 둘 다 가운데면 좁은 물건 쪽을 지킨다.
 */
function plug(p: Port, q: Port, inset: number): [number, number] {
  // 변의 끝에서 떼는 폭. 작은 그림에서는 줄여, 서로 맞출 자리를 남긴다
  const [pin, qin] = [p, q].map((s) => Math.min(inset, (s.hi - s.lo) / 4));
  const a = clampTo(p.at, p.lo + pin, p.hi - pin);
  const b = clampTo(q.at, q.lo + qin, q.hi - qin);
  const lo = Math.max(p.lo + pin, q.lo + qin);
  const hi = Math.min(p.hi - pin, q.hi - qin);
  const off = Math.abs(a - b);
  // 맞출 자리가 모자라도 몇 픽셀만 기울 선이면 가운데로 모은다. 살짝 기운 선은 잘못 그은 것으로 보인다
  if (off > JOG || (lo > hi && off > 7)) return [a, b];
  const aside = (s: Port, at: number) => Math.abs(at - (s.lo + s.hi) / 2) > 2;
  const keep =
    aside(p, a) !== aside(q, b) ? (aside(p, a) ? a : b) : p.hi - p.lo < q.hi - q.lo ? a : b;
  const one = clampTo(keep, lo, hi);
  return [one, one];
}

/**
 * 비스듬히 놓인 두 물건을 잇는 S 자 선. 물건의 옆이나 위아래에서 곧게 나와 곧게 들어간다. 마주 보는 물건 사이는 곧은
 * 선이 된다. 겨눈 물건이 없으면 null 이다.
 */
export function sway(
  from: Point,
  to: Point,
  order: number,
  ground: Ground,
  arrow: boolean,
): Sway | null {
  const near = outsideOf(from, to, ground.solids);
  const target = (prev: Point, p: Point) =>
    targetOf(prev, p, order, { ...ground, solids: near })?.solid;
  const A = target(to, from);
  const B = target(from, to);
  if (!A || !B || A === B) return null;
  // 장비에서 위아래로 나가는 선은 이름까지 지나서 나가고, 옆으로 나가는 선은 그림의 옆에서 나간다
  const whole = (s: Solid) => {
    const parts = near.filter((x) => x.order === s.order && s.order >= 0).map((x) => sides(x));
    const body = parts[0] ?? sides(s);
    return {
      ...body,
      t: Math.min(body.t, ...parts.map((x) => x.t)),
      b: Math.max(body.b, ...parts.map((x) => x.b)),
      body,
    };
  };
  const p = whole(A);
  const q = whole(B);
  const down = q.t - p.b;
  const upward = p.t - q.b;
  const right = q.l - p.r;
  const left = p.l - q.r;
  const gapY = Math.max(down, upward);
  const gapX = Math.max(right, left);
  // 장면이 옆이나 위아래의 가장자리를 가리켰으면 그쪽으로 나간다. 모서리 근처면 더 나와 있는 쪽이다
  const edge = (point: Point, { l, r, t, b }: { l: number; r: number; t: number; b: number }) => {
    const off = offOf(point, { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t });
    if (Math.max(off.x, off.y) < -5) return null;
    return off.x > off.y ? "x" : "y";
  };
  const want = edge(from, p) ?? edge(to, q);
  const axis =
    gapY < 14 && gapX < 14
      ? null
      : gapY < 14
        ? "x"
        : gapX < 14
          ? "y"
          : (want ?? (gapY >= gapX * 0.55 ? "y" : "x"));
  if (!axis) return null;
  const pull = arrow ? 6 : 0;
  const push = arrow ? 3 : 0;
  if (axis === "y") {
    const s = down > 0 ? 1 : -1;
    const [ax, bx] = plug({ lo: p.l, hi: p.r, at: from.x }, { lo: q.l, hi: q.r, at: to.x }, 12);
    return {
      a: { x: ax, y: (s > 0 ? p.b : p.t) + s * push },
      b: { x: bx, y: (s > 0 ? q.t : q.b) - s * Math.min(pull, gapY * 0.1) },
      out: { x: 0, y: s },
      into: { x: 0, y: s },
    };
  }
  const s = right > 0 ? 1 : -1;
  const [ay, by] = plug(
    { lo: p.body.t, hi: p.body.b, at: from.y },
    { lo: q.body.t, hi: q.body.b, at: to.y },
    10,
  );
  return {
    a: { x: (s > 0 ? p.r : p.l) + s * push, y: ay },
    b: { x: (s > 0 ? q.l : q.r) - s * pull, y: by },
    out: { x: s, y: 0 },
    into: { x: s, y: 0 },
  };
}

/** 곧은 선도 같은 꼴로: 나가는 쪽과 들어가는 쪽이 선의 방향이다. 곧은 선과 굽은 선 사이가 이어진다 */
export function straight(a: Point, b: Point): Sway {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  return { a, b, out: u, into: u };
}

/** 곡선을 점 넷으로 적는다: 두 끝과, 두 끝에서 선 쪽으로 한 걸음 들어간 점. 꺾인 선의 점들처럼 이어 움직이고 뒤집을 수 있다 */
export const jointsOf = ({ a, b, out, into }: Sway): Point[] => [
  a,
  { x: a.x + out.x, y: a.y + out.y },
  { x: b.x - into.x, y: b.y - into.y },
  b,
];

/** 점 넷을 다시 곡선으로. 꺾인 선에서 넘어오는 동안에는 가운데 두 점이 한 걸음보다 멀리 있다 */
export function swayOf([a, p, q, b]: readonly Point[]): Sway {
  const step = (from: Point, to: Point) => {
    const n = Math.max(1, gapOf(from, to));
    return { x: (to.x - from.x) / n, y: (to.y - from.y) / n };
  };
  return { a, b, out: step(a, p), into: step(q, b) };
}

/** S 자 선의 베지에 점 넷 */
function bezier({ a, out, into }: Sway, end: Point): [Point, Point, Point, Point] {
  const run = Math.abs((end.x - a.x) * out.x + (end.y - a.y) * out.y);
  // 나가는 쪽으로 온 길보다 길게 뻗으면 되돌아오는 혹이 생긴다
  const k = Math.min(run, Math.max(run * 0.55, Math.min(26, gapOf(a, end) * 0.33)));
  const n = Math.hypot(into.x, into.y) || 1;
  return [
    a,
    { x: a.x + out.x * k, y: a.y + out.y * k },
    { x: end.x - (into.x / n) * k, y: end.y - (into.y / n) * k },
    end,
  ];
}

/** S 자 선의 길과 촉 */
export function swayPath(curve: Sway, head: number): { line: string; head: string } {
  const { a, b, out, into } = curve;
  // 물건 사이가 좁으면 촉을 줄여, 선이 굽어 들어갈 자리를 남긴다
  const deep = Math.abs((b.x - a.x) * out.x + (b.y - a.y) * out.y);
  const s = Math.min(head, Math.max(9, deep * 0.4));
  const n = Math.hypot(into.x, into.y) || 1;
  const ux = into.x / n;
  const uy = into.y / n;
  const end = head ? { x: b.x - ux * s * 0.8, y: b.y - uy * s * 0.8 } : b;
  const [p, q, r, z] = bezier(curve, end);
  const line = `M${at(p.x, p.y)} C${at(q.x, q.y)} ${at(r.x, r.y)} ${at(z.x, z.y)}`;
  if (!head) return { line, head: "" };
  const bx = b.x - ux * s;
  const by = b.y - uy * s;
  const half = s * 0.46;
  return {
    line,
    head: `M${at(b.x, b.y)} L${at(bx - uy * half, by + ux * half)} L${at(bx + uy * half, by - ux * half)} Z`,
  };
}

/** 굽은 선 하나를 점으로 늘어놓은 길. 두 끝에는 장면이 적은 자리(물건의 가운데)를 더한다 */
export function trackOf(from: Point, to: Point, curve: Sway, n = 20): Point[] {
  const [p, q, r, z] = bezier(curve, curve.b);
  const mix = (t: number, k: "x" | "y") => {
    const u = 1 - t;
    return u * u * u * p[k] + 3 * u * u * t * q[k] + 3 * u * t * t * r[k] + t * t * t * z[k];
  };
  const on = Array.from({ length: n + 1 }, (_, i) => ({ x: mix(i / n, "x"), y: mix(i / n, "y") }));
  return [from, ...on, to];
}

/** 길 위에서 p 와 가장 가까운 점의 차례와 거리 */
function spotOn(track: readonly Point[], p: Point) {
  let index = 0;
  for (let i = 1; i < track.length; i++) if (gapOf(track[i], p) < gapOf(track[index], p)) index = i;
  return { index, gap: gapOf(track[index], p) };
}

/** 곧은 선을 보고 적은 자리가 굽은 선에서 이만큼까지 벗어나 있으면 그 선 위의 자리로 본다 */
const DRIFT = 34;

/** 점과 선분 a - b 사이의 거리 */
function offLine(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const k = Math.min(1, Math.max(0, t));
  return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y);
}

/** 두 끝을 곧게 이은 선 위에 적은 자리면, 그 선이 굽은 길 위의 자리로 옮긴다. 아니면 null */
export function snap(p: Point, tracks: readonly (readonly Point[])[]): Point | null {
  for (const track of tracks)
    if (offLine(p, track[0], track[track.length - 1]) < 5) {
      const { index, gap } = spotOn(track, p);
      if (gap < DRIFT * 2) return track[index];
    }
  return null;
}

/** 상자가 지나갈 자리들(via) 가운데 굽은 선을 따라가는 토막을 그 선 위의 점들로 바꾼다. 두 끝은 그대로다 */
export function follow(via: readonly Point[], tracks: readonly (readonly Point[])[]): Point[] {
  return via.flatMap((q, i) => {
    if (i === 0) return [q];
    const p = via[i - 1];
    for (const track of tracks) {
      const a = spotOn(track, p);
      const b = spotOn(track, q);
      if (a.gap > DRIFT || b.gap > DRIFT || Math.abs(a.index - b.index) < 3) continue;
      const part =
        a.index < b.index
          ? track.slice(a.index, b.index + 1)
          : track.slice(b.index, a.index + 1).reverse();
      // 시작과 끝이 장면이 적은 자리에 맞도록, 어긋난 만큼을 길을 따라 나눠 더한다
      const start = { x: p.x - part[0].x, y: p.y - part[0].y };
      const end = { x: q.x - part[part.length - 1].x, y: q.y - part[part.length - 1].y };
      return part.slice(1).map((on, k) => {
        const t = (k + 1) / (part.length - 1);
        return {
          x: on.x + start.x * (1 - t) + end.x * t,
          y: on.y + start.y * (1 - t) + end.y * t,
        };
      });
    }
    return [q];
  });
}

/** 꺾인 자리를 둥글린 선 */
export function pathOf(points: readonly Point[], radius = 14): string {
  let d = `M${at(points[0].x, points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (i === points.length - 1) return `${d} L${at(p.x, p.y)}`;
    const a = points[i - 1];
    const b = points[i + 1];
    const la = Math.hypot(p.x - a.x, p.y - a.y) || 1;
    const lb = Math.hypot(b.x - p.x, b.y - p.y) || 1;
    const k = Math.min(radius, la / 2, lb / 2);
    d += ` L${at(p.x - ((p.x - a.x) / la) * k, p.y - ((p.y - a.y) / la) * k)}`;
    d += ` Q${at(p.x, p.y)} ${at(p.x + ((b.x - p.x) / lb) * k, p.y + ((b.y - p.y) / lb) * k)}`;
  }
  return d;
}

/** 선의 끝에 놓는 화살촉과, 촉 밑에서 끝나는 선 */
export function arrowhead(points: readonly Point[], size: number) {
  const last = points.length - 1;
  const tip = points[last];
  const prev = points[last - 1];
  const len = Math.hypot(tip.x - prev.x, tip.y - prev.y) || 1;
  const s = Math.min(size, len * 0.85);
  const ux = (tip.x - prev.x) / len;
  const uy = (tip.y - prev.y) / len;
  const bx = tip.x - ux * s;
  const by = tip.y - uy * s;
  const half = s * 0.46;
  return {
    head: `M${at(tip.x, tip.y)} L${at(bx - uy * half, by + ux * half)} L${at(bx + uy * half, by - ux * half)} Z`,
    line: [...points.slice(0, last), { x: tip.x - ux * s * 0.8, y: tip.y - uy * s * 0.8 }],
  };
}
