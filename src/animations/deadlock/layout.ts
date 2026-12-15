// 교착 상태 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 왼쪽 T1 칸, 가운데 잠금 상자 A, B, 오른쪽 T2 칸, 아래 기다림 그래프 띠(노드 둘, 화살표, 오른쪽 칩 열).
// 좁은 배치(400): 위에서 아래로 T1 칸, 잠금 상자 A, B 한 줄, T2 칸, 기다림 그래프 띠.
// 높이는 시나리오마다 코드 줄 수로 정한다(같은 시나리오 안에서는 단계마다 같다).
// 장면 글자 표와 칩 폭도 여기 둔다(React 없이 배치 검사가 같은 값을 잰다).
import type { Locale } from "@/lib/i18n/config";
import {
  CODE,
  type DeadlockScenario,
  type DeadlockState,
  type LockName,
  type ThreadName,
  type ThreadView,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 흰 글자 칩(12px 고정폭, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const CHIP_ROW = 26;

export const CODE_PX = 12;
export const LINE = 18;
/** 칸 머리(이름, 상태 칩, 쥔 잠금) 높이 */
export const HEAD_H = 32;
/** tryLock 시나리오에서 T2 칸 아래에 시도 횟수와 시한을 쓰는 줄 */
export const FOOT_H = 18;
export const CODE_X = 12;
/** 쥔 잠금 칩 한 칸 */
export const HOLD = 20;
export const HOLD_GAP = 4;
export const LOCK_H = 58;
export const NODE_R = 16;
/** 화살표가 노드 사이에서 위아래로 휘는 정도 (조절점 높이) */
export const ARC = 36;
export const STRIP_H = 98;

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
  panels: Record<ThreadName, Box>;
  locks: Record<LockName, Box>;
  /** 기다림 그래프 띠 */
  strip: Box;
  nodes: Record<ThreadName, { x: number; y: number }>;
  /** 칩 열 왼쪽 끝과 폭 */
  chipsX: number;
  chipsW: number;
}

const lines = (scenario: DeadlockScenario, t: ThreadName) => CODE[scenario][t].length;
const hasFoot = (scenario: DeadlockScenario, t: ThreadName) => scenario === "trylock" && t === "T2";
const panelH = (n: number, foot: boolean) => HEAD_H + n * LINE + 8 + (foot ? FOOT_H : 0);

function strip(top: number, w: number, narrow: boolean) {
  const box = { x: 8, y: top, w: w - 16, h: STRIP_H };
  const ny = top + 56;
  const nodes = narrow
    ? { T1: { x: 48, y: ny }, T2: { x: 196, y: ny } }
    : { T1: { x: 120, y: ny }, T2: { x: 340, y: ny } };
  const chipsX = narrow ? 232 : 388;
  return { strip: box, nodes, chipsX, chipsW: w - 8 - chipsX };
}

/** 넓은 배치 (640) */
export function wide(scenario: DeadlockScenario): Geometry {
  const w = 640;
  const n = Math.max(lines(scenario, "T1"), lines(scenario, "T2"));
  const ph = panelH(n, scenario === "trylock");
  const panels = { T1: { x: 8, y: 8, w: 244, h: ph }, T2: { x: 388, y: 8, w: 244, h: ph } };
  const locks = {
    A: { x: 258, y: 8, w: 124, h: LOCK_H },
    B: { x: 258, y: 8 + LOCK_H + 12, w: 124, h: LOCK_H },
  };
  const top = Math.max(8 + ph, locks.B.y + LOCK_H) + 14;
  const s = strip(top, w, false);
  return { w, h: top + STRIP_H + 6, narrow: false, panels, locks, ...s };
}

/** 좁은 배치 (400) */
export function narrow(scenario: DeadlockScenario): Geometry {
  const w = 400;
  const h1 = panelH(lines(scenario, "T1"), hasFoot(scenario, "T1"));
  const h2 = panelH(lines(scenario, "T2"), hasFoot(scenario, "T2"));
  const T1 = { x: 8, y: 8, w: 384, h: h1 };
  const lockY = T1.y + h1 + 8;
  const locks = {
    A: { x: 8, y: lockY, w: 188, h: LOCK_H },
    B: { x: 204, y: lockY, w: 188, h: LOCK_H },
  };
  const T2 = { x: 8, y: lockY + LOCK_H + 8, w: 384, h: h2 };
  const top = T2.y + h2 + 14;
  const s = strip(top, w, true);
  return { w, h: top + STRIP_H + 6, narrow: true, panels: { T1, T2 }, locks, ...s };
}

/** 코드 줄 i(0부터)의 기준선 */
export const codeY = (p: Box, i: number) => p.y + HEAD_H + i * LINE + 13;

/** 화살표 한 개: from 노드에서 to 노드로, T1 에서 가면 위로, T2 에서 가면 아래로 휜다 */
export function arc(g: Geometry, from: ThreadName, to: ThreadName) {
  const a = g.nodes[from];
  const b = g.nodes[to];
  const up = from === "T1";
  const cx = (a.x + b.x) / 2;
  const cy = a.y + (up ? -ARC : ARC);
  const unit = (dx: number, dy: number) => {
    const d = Math.hypot(dx, dy);
    return [dx / d, dy / d] as const;
  };
  const [sx, sy] = unit(cx - a.x, cy - a.y);
  const [ex, ey] = unit(b.x - cx, b.y - cy);
  const start = { x: a.x + sx * NODE_R, y: a.y + sy * NODE_R };
  const end = { x: b.x - ex * (NODE_R + 1), y: b.y - ey * (NODE_R + 1) };
  // 화살촉: 끝점에서 진행 방향 뒤로 8, 옆으로 4
  const back = { x: end.x - ex * 8, y: end.y - ey * 8 };
  const head = [
    `${end.x},${end.y}`,
    `${back.x - ey * 4},${back.y + ex * 4}`,
    `${back.x + ey * 4},${back.y - ex * 4}`,
  ].join(" ");
  // 이름표는 곡선 꼭대기(조절점과 양 끝의 가운데) 바깥쪽
  const apexY = (a.y + cy) / 2;
  return {
    d: `M${start.x},${start.y} Q${cx},${cy} ${end.x},${end.y}`,
    head,
    labelX: cx,
    labelY: up ? apexY - 6 : apexY + 15,
  };
}

// ---------------------------------------------------------------- 장면 글자

export const DEADLOCK_SCENE_TEXT = {
  ko: {
    heading: "교착 상태: 두 잠금을 반대 순서로, 같은 순서로, tryLock 으로 (예시 시각)",
    owner: (t: ThreadName) => `주인 ${t}`,
    free: "비어 있음",
    waiters: "기다림",
    edge: (l: LockName) => `${l} 기다림`,
    cycle: (c: readonly ThreadName[]) => `고리 ${[...c, c[0]].join(" > ")}`,
    found: "교착 상태 발견",
    timedOut: "tryLock false",
    foot: (attempts: number, until: number | null) =>
      `시도 ${attempts}번${until !== null ? `, 시한 ${until}ms` : ""}`,
    graph: "기다림 그래프",
  },
  en: {
    heading:
      "Deadlock: two locks in opposite order, in the same order, with tryLock (example times)",
    owner: (t: ThreadName) => `owner ${t}`,
    free: "free",
    waiters: "waiting",
    edge: (l: LockName) => `waits for ${l}`,
    cycle: (c: readonly ThreadName[]) => `cycle ${[...c, c[0]].join(" > ")}`,
    found: "deadlock found",
    timedOut: "tryLock false",
    foot: (attempts: number, until: number | null) =>
      `attempt ${attempts}${until !== null ? `, until ${until}ms` : ""}`,
    graph: "wait-for graph",
  },
} as const;

/** 띠 오른쪽 칩 열의 칩들 (위에서부터): 고리, 검사기 보고, tryLock 실패 */
export function stripChips(s: DeadlockState, locale: Locale) {
  const t = DEADLOCK_SCENE_TEXT[locale];
  const out: { label: string; kind: "danger" | "warning" }[] = [];
  if (s.cycle) out.push({ label: t.cycle(s.cycle), kind: "danger" });
  if (s.detected) out.push({ label: t.found, kind: "danger" });
  if (s.timedOut) out.push({ label: t.timedOut, kind: "warning" });
  return out;
}

/** 칸 아래 줄 글자 (tryLock 의 T2 가 B 를 잡으러 간 뒤에만) */
export const footText = (th: ThreadView, scenario: DeadlockScenario, locale: Locale) =>
  hasFoot(scenario, th.name) && th.attempts > 0
    ? DEADLOCK_SCENE_TEXT[locale].foot(th.attempts, th.until)
    : null;

/** 칸 머리: 이름 뒤 상태 칩 x, 쥔 잠금 칩들의 x (오른쪽 끝에 붙임) */
export function headLayout(p: Box, th: ThreadView) {
  const nameX = p.x + 10;
  const stateX = nameX + Math.ceil(textW(th.name, 13)) + 8;
  const stateW = chipW(th.state);
  const holdsX = th.holds.map(
    (_, i) => p.x + p.w - 8 - (th.holds.length - i) * (HOLD + HOLD_GAP) + HOLD_GAP,
  );
  return { nameX, stateX, stateW, holdsX };
}
