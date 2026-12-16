// fork, exec, wait 장면 배치 (OS-019, ADR-0008). 맨 위 호출 띠(부른 호출 한 줄, 아랫줄에 부른 프로세스, 사건 칩, 반환값), 그 아래 프로세스 나무,
// 맨 아래 시나리오별 판(터미널과 out.txt, 상태 값 해석, 거둔 기록, out.txt 의 줄). 넓은 배치는 왼쪽에서 오른쪽으로 자라는 격자이고 선은
// 부모 오른쪽에서 칸 사이 골을 따라 꺾는다. 좁은 배치는 ps --forest 처럼 위에서 아래로 쌓고 깊이만큼 들여 쓴다. 상자 자리와 높이는 시나리오로만 정해진다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import {
  ROWS,
  hex,
  type Event,
  type ForkScenario,
  type ForkState,
  type RowKey,
  type SlotView,
} from "./frames";
import { TTY, decode, shellStatus, type RunState } from "./kernel";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const LINE = 18;
const HEAD = 26;
const PAD = 8;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 상자의 격자 자리: 넓은 배치의 [열, 줄], 좁은 배치의 들여쓰기 깊이 */
const PLACE: Record<
  ForkScenario,
  { cols: number; at: [number, number][]; depth: number[]; order: number[] }
> = {
  shell: {
    cols: 2,
    at: [
      [0, 0],
      [1, 0],
    ],
    depth: [0, 1],
    order: [0, 1],
  },
  wait: {
    cols: 2,
    at: [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    depth: [0, 1, 1],
    order: [0, 1, 2],
  },
  daemon: {
    cols: 3,
    at: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ],
    depth: [0, 1, 2, 3],
    order: [0, 1, 2, 3],
  },
  // 좁은 배치는 나무 차례: 500, 501, 503(501 의 자식), 502
  twice: {
    cols: 3,
    at: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    depth: [0, 1, 1, 2],
    order: [0, 1, 3, 2],
  },
};
const PANEL_LINES: Record<ForkScenario, number> = { shell: 2, wait: 2, daemon: 2, twice: 1 };

export interface Geometry {
  scenario: ForkScenario;
  narrow: boolean;
  w: number;
  h: number;
  px: number;
  op: Box;
  boxes: Box[];
  /** 상태 칩이 머리줄 오른쪽에 있는가 (아니면 둘째 줄) */
  chipInHead: boolean;
  rowCols: number;
  panels: Box[];
}

export function geometry(scenario: ForkScenario, narrow: boolean): Geometry {
  const { cols, at, depth, order } = PLACE[scenario];
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const op = { x: 8, y: 8, w: bw, h: 52 };
  const top = op.y + op.h + 10;
  const rows = ROWS[scenario](0).length;
  const rowCols = narrow ? 2 : 1;
  const gap = cols === 3 ? 30 : 48;
  const cw = Math.floor((bw - gap * (cols - 1)) / cols);
  const chipInHead = narrow || cw >= 260;
  const bh = HEAD + (chipInHead ? 0 : CHIP_H + 6) + Math.ceil(rows / rowCols) * LINE + 6;
  const boxes: Box[] = at.map(() => ({ x: 0, y: 0, w: 0, h: bh }));
  let bottom = top;
  order.forEach((slot, i) => {
    const b = boxes[slot];
    if (narrow) {
      b.x = 8 + depth[slot] * 20;
      b.y = top + i * (bh + 8);
      b.w = w - 8 - b.x;
    } else {
      b.x = 8 + at[slot][0] * (cw + gap);
      b.y = top + at[slot][1] * (bh + 14);
      b.w = cw;
    }
    bottom = Math.max(bottom, b.y + bh);
  });
  const ph =
    HEAD + PANEL_LINES[scenario] * (scenario === "wait" || scenario === "twice" ? 24 : LINE) + 6;
  const py = bottom + 10;
  const panels: Box[] =
    scenario === "shell"
      ? [0, 1].map((i) => ({ x: 8 + i * ((bw - 8) / 2 + 8), y: py, w: (bw - 8) / 2, h: ph }))
      : [{ x: 8, y: py, w: bw, h: ph }];
  return {
    scenario,
    narrow,
    w,
    h: py + ph + 8,
    px: narrow ? 11 : 12,
    op,
    boxes,
    chipInHead,
    rowCols,
    panels,
  };
}

/** 부모에서 자식으로 가는 꺾은선의 꼭짓점. 가로와 세로 선으로만 잇는다 */
export function edgePoints(g: Geometry, from: number, to: number): [number, number][] {
  const a = g.boxes[from];
  const b = g.boxes[to];
  const mid = b.y + HEAD / 2;
  if (g.narrow)
    return [
      [a.x + PAD, a.y + a.h],
      [a.x + PAD, mid],
      [b.x, mid],
    ];
  if (a.x === b.x)
    return [
      [a.x + a.w / 2, a.y + a.h],
      [a.x + a.w / 2, b.y],
    ];
  const y = a.y + HEAD / 2;
  if (y === mid)
    return [
      [a.x + a.w, y],
      [b.x, y],
    ];
  const bend = a.x + a.w + (g.boxes.length === 3 ? 24 : 15);
  return [
    [a.x + a.w, y],
    [bend, y],
    [bend, mid],
    [b.x, mid],
  ];
}

type Chip = { label: string; cls: string };
const ACTIVE = "stage-iso-chip--active";
const WARN = "stage-iso-chip--waiting";
const GOOD = "stage-iso-chip--committed";
const BAD = "stage-iso-chip--error";
const PLAIN = "stage-ps-chip--plain";

interface SceneText {
  heading: string;
  idle: string;
  by: (pid: number, prog: string) => string;
  ret: string;
  sleep: string;
  never: string;
  state: Record<RunState, string>;
  unborn: string;
  gone: (pid: number) => string;
  row: Record<RowKey, string>;
  tty: string;
  terminal: string;
  foreground: (g: number) => string;
  noFile: string;
  status: string;
  noStatus: string;
  high: string;
  low: string;
  reaped: string;
  nobody: string;
  reapedBy: (who: number, by: number) => string;
  lines: (n: number) => string;
  event: Partial<Record<Event, Chip>>;
}

export const FORK_SCENE_TEXT: Record<Locale, SceneText> = {
  ko: {
    heading: "프로세스 만들기와 거두기: fork, exec, wait 로 바뀌는 프로세스 나무",
    idle: "아직 호출 전",
    by: (pid, prog) => `PID ${pid} ${prog}`,
    ret: "반환",
    sleep: "아직 없음(자는 중)",
    never: "돌아오지 않음",
    state: { R: "R 실행", S: "S 대기", Z: "Z 좀비" },
    unborn: "fork 가 만들 자리",
    gone: (pid) => `PID ${pid}: 거둬져 사라짐`,
    row: {
      ppid: "PPID",
      pgid: "PGID",
      sid: "SID",
      fd0: "서술자 0",
      fd1: "서술자 1",
      fd2: "서술자 2",
      a: "a",
      b: "b",
      buf: "버퍼",
      st: "변수 st",
      status: "상태 값",
    },
    tty: "터미널",
    terminal: "터미널 화면",
    foreground: (n) => `앞쪽 그룹 ${n}`,
    noFile: "아직 없는 파일",
    status: "st 읽는 법",
    noStatus: "아직 거둔 자식이 없음",
    high: "상위 8비트",
    low: "하위 7비트",
    reaped: "거둔 기록",
    nobody: "아직 없음",
    reapedBy: (who, by) => `PID ${who}: 거둔 쪽은 PID ${by}`,
    lines: (n) => `${n}줄`,
    event: {
      read: { label: "읽기", cls: PLAIN },
      fork: { label: "복사", cls: ACTIVE },
      group: { label: "그룹", cls: PLAIN },
      sleep: { label: "잠", cls: PLAIN },
      terminal: { label: "앞쪽 그룹", cls: PLAIN },
      redirect: { label: "리다이렉션", cls: PLAIN },
      exec: { label: "교체", cls: ACTIVE },
      write: { label: "쓰기", cls: PLAIN },
      buffer: { label: "버퍼에", cls: PLAIN },
      zombie: { label: "좀비", cls: WARN },
      signal: { label: "SIGTERM", cls: WARN },
      orphan: { label: "입양", cls: WARN },
      session: { label: "새 세션", cls: PLAIN },
      reap: { label: "거둠", cls: GOOD },
      none: { label: "아직", cls: PLAIN },
      echild: { label: "자식 없음", cls: BAD },
      prompt: { label: "프롬프트", cls: PLAIN },
    },
  },
  en: {
    heading: "Making and reaping processes: how fork, exec and wait change the process tree",
    idle: "no call yet",
    by: (pid, prog) => `PID ${pid} ${prog}`,
    ret: "returns",
    sleep: "not yet (sleeping)",
    never: "never",
    state: { R: "R running", S: "S waiting", Z: "Z zombie" },
    unborn: "a place for fork",
    gone: (pid) => `PID ${pid}: reaped, gone`,
    row: {
      ppid: "PPID",
      pgid: "PGID",
      sid: "SID",
      fd0: "fd 0",
      fd1: "fd 1",
      fd2: "fd 2",
      a: "a",
      b: "b",
      buf: "buffer",
      st: "variable st",
      status: "status",
    },
    tty: "terminal",
    terminal: "terminal",
    foreground: (n) => `foreground ${n}`,
    noFile: "no such file yet",
    status: "reading st",
    noStatus: "nothing reaped yet",
    high: "upper 8 bits",
    low: "lower 7 bits",
    reaped: "reaped",
    nobody: "none yet",
    reapedBy: (who, by) => `PID ${who}: reaped by PID ${by}`,
    lines: (n) => (n === 1 ? "1 line" : `${n} lines`),
    event: {
      read: { label: "read", cls: PLAIN },
      fork: { label: "copy", cls: ACTIVE },
      group: { label: "group", cls: PLAIN },
      sleep: { label: "sleep", cls: PLAIN },
      terminal: { label: "foreground", cls: PLAIN },
      redirect: { label: "redirect", cls: PLAIN },
      exec: { label: "replace", cls: ACTIVE },
      write: { label: "write", cls: PLAIN },
      buffer: { label: "buffered", cls: PLAIN },
      zombie: { label: "zombie", cls: WARN },
      signal: { label: "SIGTERM", cls: WARN },
      orphan: { label: "adopted", cls: WARN },
      session: { label: "new session", cls: PLAIN },
      reap: { label: "reaped", cls: GOOD },
      none: { label: "not yet", cls: PLAIN },
      echild: { label: "no children", cls: BAD },
      prompt: { label: "prompt", cls: PLAIN },
    },
  },
};

export const STATE_CLASS: Record<RunState, string> = { R: ACTIVE, S: PLAIN, Z: WARN };

export interface Placed {
  text: string;
  x: number;
  y: number;
  end: number;
}

/** 호출 띠 아랫줄: 부른 프로세스, 사건 칩, 반환값 */
export function opFooter(s: ForkState, locale: Locale, g: Geometry) {
  const t = FORK_SCENE_TEXT[locale];
  const y = g.op.y + 40;
  const by = t.by(s.actor, s.actorProg);
  let x = g.op.x + 12;
  const who: Placed = { text: by, x, y, end: x + textW(by, g.px) };
  x = who.end + 10;
  const chip = t.event[s.event];
  const chipX = x;
  if (chip) x += chipW(chip.label) + 10;
  let ret: { label: Placed; value: Placed } | null = null;
  if (s.ret) {
    const v = s.ret === "sleep" ? t.sleep : s.ret === "never" ? t.never : s.ret;
    const label = { text: t.ret, x, y, end: x + textW(t.ret, 11) };
    const vx = label.end + 6;
    ret = { label, value: { text: v, x: vx, y, end: vx + textW(v, g.px) } };
  }
  return { who, chip, chipX, chipY: y - 14, ret, end: ret ? ret.value.end : x };
}

/** 프로세스 상자의 머리줄: PID, 프로그램, 상태 칩 */
export function headParts(slot: SlotView, locale: Locale, g: Geometry, i: number) {
  const b = g.boxes[i];
  const pid = `PID ${slot.pid}`;
  const y = b.y + 17;
  const x = b.x + PAD;
  const progX = x + textW(pid, 12) + 8;
  const label = FORK_SCENE_TEXT[locale].state[slot.state];
  const cw = chipW(label);
  return {
    pid,
    x,
    y,
    progX,
    progEnd: progX + textW(slot.prog, 13),
    chip: g.chipInHead
      ? { x: b.x + b.w - 5 - cw, y: b.y + 4, w: cw, label }
      : { x, y: b.y + HEAD, w: cw, label },
  };
}

export const valueText = (v: string, locale: Locale) =>
  v === TTY ? FORK_SCENE_TEXT[locale].tty : v;

/** 프로세스 상자의 줄들: 이름과 값, 바뀐 줄을 두를 칸 */
export function rowParts(slot: SlotView, locale: Locale, g: Geometry, i: number) {
  const b = g.boxes[i];
  const top = b.y + HEAD + (g.chipInHead ? 0 : CHIP_H + 6);
  const colW = (b.w - PAD * 2) / g.rowCols;
  return slot.rows.map(([key, raw], n) => {
    const label = FORK_SCENE_TEXT[locale].row[key];
    const x = b.x + PAD + (n % g.rowCols) * colW;
    const y = top + Math.floor(n / g.rowCols) * LINE + 13;
    const value = valueText(raw, locale);
    const valueX = x + textW(label, 11) + 6;
    return {
      key,
      label,
      value,
      x,
      y,
      valueX,
      end: valueX + textW(value, g.px),
      limit: x + colW - (g.rowCols === 2 && n % 2 === 0 ? 4 : 0),
      box: { x: x - 4, y: y - 13, w: valueX + textW(value, g.px) - x + 8, h: 17 },
    };
  });
}

/** 상태 값 해석 판: 두 칸의 값과 매크로 */
export function statusParts(s: ForkState, locale: Locale, g: Geometry) {
  const t = FORK_SCENE_TEXT[locale];
  const p = g.panels[0];
  const y1 = p.y + HEAD + 2;
  const y2 = y1 + 24;
  const cell = (x: number, label: string, value: string) => {
    const cx = x + textW(label, 11) + 6;
    return { label, value, x, cell: { x: cx, y: y1, w: 40, h: 20 } };
  };
  const st = s.st;
  const high = cell(p.x + 12, t.high, st === null ? "-" : `${(st >> 8) & 0xff}`);
  const low = cell(high.cell.x + high.cell.w + 20, t.low, st === null ? "-" : `${st & 0x7f}`);
  const d = st === null ? null : decode(st);
  const chip =
    d === null || st === null
      ? null
      : d.kind === "exited"
        ? { label: "WIFEXITED", cls: GOOD, text: `WEXITSTATUS ${d.value}, $? ${shellStatus(st)}` }
        : {
            label: "WIFSIGNALED",
            cls: WARN,
            text: `WTERMSIG ${d.kind === "continued" ? 0 : d.value}, $? ${shellStatus(st)}`,
          };
  return {
    title: st === null ? t.status : `${t.status}: ${hex(st)}`,
    y1,
    y2,
    high,
    low,
    chip,
    x: p.x + 12,
  };
}

/** out.txt 의 줄 칸 (fork 두 번) */
export function lineCells(g: Geometry): Box[] {
  const p = g.panels[0];
  return [0, 1, 2, 3].map((i) => ({ x: p.x + 12 + i * 52, y: p.y + HEAD + 1, w: 44, h: 22 }));
}
