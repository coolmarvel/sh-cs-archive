// 복제 장면 배치 (DB-008, ADR-0008). 맨 위 앱 띠(보낸 명령과 결과 칩, 읽은 값, 동기 시나리오의 단계 칩), 서버 칸 둘(넓으면 나란히,
// 좁으면 위아래), 두 서버 사이 메시지 띠(WALData w, 상태 보고 r, 끊김), 아래에 주 서버의 pg_stat_replication 한 줄, 복제 슬롯,
// 승격 시나리오의 타임라인 기록 파일. 서버 칸 안에는 위치 상자와 accounts 행 상자가 나란히, 그 아래 최근 WAL 기록 세 줄.
// 장면 부품은 이 파일이 만든 그리기 목록(사각형, 글자, 선)만 그린다. 배치 검사 테스트도 같은 목록으로 글자가 상자 안에 있고 겹치지 않는지 본다.
// 시나리오마다 높이가 정해져 있어 단계를 넘겨도 자리가 흔들리지 않는다. 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import {
  LEVELS,
  type RecState,
  type ReplScenario,
  type ReplState,
  type Role,
  type ServerView,
  type Tone,
} from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힣]/.test(ch) ? px : px * 0.6), 0);
/** 흰 글자 칩(12px, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const ROW = 16;
const GAP = 8;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Item =
  | { t: "rect"; box: Box; cls: string }
  | {
      t: "text";
      x: number;
      y: number;
      text: string;
      cls: string;
      px: number;
      anchor: "start" | "middle" | "end";
      /** 이 글자가 들어가야 하는 상자 (배치 검사용) */
      within: Box;
    }
  | { t: "line"; x1: number; y1: number; x2: number; y2: number; cls: string; head: string | null };

export interface PanelGeo {
  panel: Box;
  pos: Box;
  rows: Box;
  wal: Box;
}

export interface Geometry {
  w: number;
  h: number;
  narrow: boolean;
  /** 고정폭 본문 글자 크기 (넓으면 12, 좁으면 11) */
  px: number;
  scenario: ReplScenario;
  client: Box;
  /** 앱 띠의 줄 y (글자 기준선이 아니라 줄 위쪽) */
  lines: { op: number; read: number; levels: number | null };
  primary: PanelGeo;
  standby: PanelGeo;
  link: Box;
  repl: Box;
  slot: Box;
  history: Box | null;
}

const PANEL_HEAD = 28;
const INNER_H = 22 + 3 * ROW + 6;
const PANEL_H = PANEL_HEAD + INNER_H + GAP + INNER_H + GAP;
const LINK_H = 46;

function panel(x: number, y: number, w: number): PanelGeo {
  const inner = w - 16;
  const posW = Math.round((inner - GAP) * 0.56);
  const top = y + PANEL_HEAD;
  return {
    panel: { x, y, w, h: PANEL_H },
    pos: { x: x + 8, y: top, w: posW, h: INNER_H },
    rows: { x: x + 8 + posW + GAP, y: top, w: inner - posW - GAP, h: INNER_H },
    wal: { x: x + 8, y: top + INNER_H + GAP, w: inner, h: INNER_H },
  };
}

function build(w: number, narrow: boolean, scenario: ReplScenario): Geometry {
  const full = w - 16;
  const hasLevels = scenario === "sync";
  // 좁으면 명령이 칩과 다른 줄에 선다
  const opLines = narrow ? 2 : 1;
  const nLines = opLines + 1 + (hasLevels ? 1 : 0);
  const client = { x: 8, y: 8, w: full, h: 6 + nLines * 24 };
  const lines = {
    op: client.y + 4,
    read: client.y + 4 + opLines * 24,
    levels: hasLevels ? client.y + 4 + (opLines + 1) * 24 : null,
  };
  let y = client.y + client.h + GAP;
  let primary: PanelGeo;
  let standby: PanelGeo;
  let link: Box;
  if (narrow) {
    primary = panel(8, y, full);
    y += PANEL_H + GAP;
    link = { x: 8, y, w: full, h: LINK_H };
    y += LINK_H + GAP;
    standby = panel(8, y, full);
    y += PANEL_H + GAP;
  } else {
    const pw = (full - GAP) / 2;
    primary = panel(8, y, pw);
    standby = panel(8 + pw + GAP, y, pw);
    y += PANEL_H + GAP;
    link = { x: 8, y, w: full, h: LINK_H };
    y += LINK_H + GAP;
  }
  const replH = narrow ? 22 + 2 * 34 + 2 : 22 + 34 + 2;
  const repl = { x: 8, y, w: full, h: replH };
  y += replH + GAP;
  const slot = { x: 8, y, w: full, h: 22 + 34 + 2 };
  y += slot.h + GAP;
  let history: Box | null = null;
  if (scenario === "failover") {
    history = { x: 8, y, w: full, h: 22 + ROW + 6 };
    y += history.h + GAP;
  }
  return {
    w,
    h: y,
    narrow,
    px: narrow ? 11 : 12,
    scenario,
    client,
    lines,
    primary,
    standby,
    link,
    repl,
    slot,
    history,
  };
}

export const wide = (scenario: ReplScenario) => build(640, false, scenario);
export const narrow = (scenario: ReplScenario) => build(400, true, scenario);

export const REPL_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    app: string;
    readWhere: Record<"standby" | "primary", string>;
    stale: string;
    fresh: string;
    levels: string;
    role: Record<Role, string>;
    pos: string;
    wal: string;
    noWal: string;
    rec: Record<RecState, string>;
    link: Record<"w" | "r" | "lost" | "cut", string>;
    repl: string;
    noRow: string;
    unreachable: string;
    slot: string;
    held: string;
    history: string;
    noHistory: string;
  }
> = {
  ko: {
    heading:
      "복제와 WAL 보내기: 비동기, 동기 커밋 단계, 멈춘 대기 서버와 슬롯, 승격과 타임라인 (PostgreSQL 19, 실험의 LSN)",
    app: "앱",
    readWhere: { standby: "대기 서버에서 읽기", primary: "주 서버의 다른 세션" },
    stale: "옛 값",
    fresh: "새 값",
    levels: "이 단계라면 돌아옴",
    role: { primary: "주 서버", standby: "대기 서버", down: "꺼짐", stopped: "멈춤" },
    pos: "위치",
    wal: "최근 WAL 기록",
    noWal: "새 기록 없음",
    rec: { inserted: "버퍼", written: "씀", flushed: "내림", replayed: "다시 함" },
    link: {
      w: "WALData (w)",
      r: "상태 보고 (r)",
      lost: "WALData (w), 받지 못함",
      cut: "네트워크 끊김",
    },
    repl: "pg_stat_replication (주 서버)",
    noRow: "줄 없음",
    unreachable: "주 서버에 닿을 수 없음",
    slot: "복제 슬롯 standby1 (주 서버)",
    held: "붙잡은 WAL",
    history: "00000002.history (standby1 의 pg_wal)",
    noHistory: "아직 없음: 타임라인 1",
  },
  en: {
    heading:
      "Replication and WAL shipping: async, synchronous commit levels, a stopped standby and its slot, promotion and timelines (PostgreSQL 19, LSNs from the lab)",
    app: "app",
    readWhere: { standby: "read on standby", primary: "other session on primary" },
    stale: "old value",
    fresh: "new value",
    levels: "would return under",
    role: { primary: "primary", standby: "standby", down: "down", stopped: "stopped" },
    pos: "positions",
    wal: "latest WAL records",
    noWal: "no new records",
    rec: { inserted: "buffer", written: "written", flushed: "flushed", replayed: "replayed" },
    link: {
      w: "WALData (w)",
      r: "standby status update (r)",
      lost: "WALData (w), never arrives",
      cut: "network cut",
    },
    repl: "pg_stat_replication (primary)",
    noRow: "no row",
    unreachable: "primary unreachable",
    slot: "replication slot standby1 (primary)",
    held: "WAL held",
    history: "00000002.history (pg_wal of standby1)",
    noHistory: "none yet: timeline 1",
  },
};

export const toneClass = (t: Tone) =>
  t === "plain" ? "stage-ps-chip--plain" : `stage-iso-chip--${t}`;
const roleTone = (r: Role): Tone => (r === "primary" ? "active" : r === "down" ? "error" : "plain");

/** 칩 하나 (사각형 + 흰 글자). within 은 칩이 들어갈 상자 */
function chip(
  out: Item[],
  x: number,
  y: number,
  label: string,
  tone: Tone,
  within: Box,
  changed = false,
) {
  const w = chipW(label);
  out.push({
    t: "rect",
    box: { x, y, w, h: CHIP_H },
    cls: `stage-iso-chip ${toneClass(tone)}${changed ? " stage-dl-changed" : ""}`,
  });
  out.push({
    t: "text",
    x: x + w / 2,
    y: y + 14,
    text: label,
    cls: "stage-iso-chip-label",
    px: 12,
    anchor: "middle",
    within,
  });
  return w;
}

const small = (
  out: Item[],
  x: number,
  y: number,
  text: string,
  within: Box,
  anchor: "start" | "middle" | "end" = "start",
) => out.push({ t: "text", x, y, text, cls: "stage-dl-small", px: 11, anchor, within });

function mono(
  out: Item[],
  g: Geometry,
  x: number,
  y: number,
  text: string,
  within: Box,
  anchor: "start" | "middle" | "end" = "start",
  px = g.px,
) {
  out.push({
    t: "text",
    x,
    y,
    text,
    cls: px === 11 ? "stage-wal-mono stage-wal-mono--small" : "stage-wal-mono",
    px,
    anchor,
    within,
  });
}

function box(out: Item[], b: Box, title: string, changed: boolean, dashed = false) {
  out.push({
    t: "rect",
    box: b,
    cls: `stage-dl-lock${dashed ? " stage-wal-box--empty" : ""}${changed ? " stage-dl-lock--changed" : ""}`,
  });
  small(out, b.x + 8, b.y + 16, title, b);
}

export const rowText = ([id, b]: [number, number]) => `(${id}, ${b})`;

function serverPanel(
  out: Item[],
  g: Geometry,
  p: PanelGeo,
  v: ServerView,
  s: ReplState,
  locale: Locale,
) {
  const t = REPL_SCENE_TEXT[locale];
  const k = v.name === "primary" ? "p" : "s";
  const off = v.role === "down" || v.role === "stopped";
  out.push({
    t: "rect",
    box: p.panel,
    cls: `stage-dl-panel${off ? " stage-wal-box--empty" : ""}`,
  });
  out.push({
    t: "text",
    x: p.panel.x + 8,
    y: p.panel.y + 18,
    text: v.name,
    cls: "stage-dl-lock-name",
    px: 13,
    anchor: "start",
    within: p.panel,
  });
  // 오른쪽 끝에서부터 TL 칩, 역할 칩
  const tl = `TL ${v.tl}`;
  let x = p.panel.x + p.panel.w - 8 - chipW(tl);
  chip(out, x, p.panel.y + 4, tl, "plain", p.panel, s.changed.includes(`${k}:role`) && v.tl > 1);
  const role = t.role[v.role];
  x -= 6 + chipW(role);
  chip(out, x, p.panel.y + 4, role, roleTone(v.role), p.panel, s.changed.includes(`${k}:role`));

  // 위치 상자
  box(out, p.pos, t.pos, false);
  v.pos.forEach((pos, i) => {
    const y = p.pos.y + 22 + i * ROW;
    if (s.changed.includes(`${k}:${pos.label}`))
      out.push({
        t: "rect",
        box: { x: p.pos.x + 3, y, w: p.pos.w - 6, h: ROW },
        cls: "stage-dl-ran",
      });
    mono(out, g, p.pos.x + 8, y + 12, `${pos.label.padEnd(6)} ${pos.lsn}`, p.pos);
  });

  // accounts 행 상자
  box(out, p.rows, "accounts", s.changed.includes(`${k}:rows`));
  v.rows.forEach((r, i) =>
    mono(out, g, p.rows.x + 8, p.rows.y + 22 + i * ROW + 12, rowText(r), p.rows),
  );

  // 최근 WAL 기록
  box(out, p.wal, t.wal, false);
  if (v.wal.length === 0) small(out, p.wal.x + 8, p.wal.y + 22 + 12, t.noWal, p.wal);
  v.wal.forEach((w, i) => {
    const y = p.wal.y + 22 + i * ROW;
    if (s.changed.includes(`${k}w:${w.lsn}`))
      out.push({
        t: "rect",
        box: { x: p.wal.x + 3, y, w: p.wal.w - 6, h: ROW },
        cls: "stage-dl-ran",
      });
    out.push({
      t: "text",
      x: p.wal.x + 8,
      y: y + 12,
      text: w.lsn,
      cls: "stage-wal-dim",
      px: 11,
      anchor: "start",
      within: p.wal,
    });
    mono(out, g, p.wal.x + 8 + 72, y + 12, w.desc, p.wal, "start", 11);
    small(out, p.wal.x + p.wal.w - 8, y + 12, t.rec[w.state], p.wal, "end");
  });
}

/** 장면 하나의 그리기 목록 */
export function sceneItems(s: ReplState, g: Geometry, locale: Locale): Item[] {
  const t = REPL_SCENE_TEXT[locale];
  const out: Item[] = [];
  const c = g.client;

  // 앱 띠
  out.push({ t: "rect", box: c, cls: "stage-pg-strip" });
  small(out, c.x + 8, g.lines.op + 14, t.app, c);
  const appW = Math.ceil(textW(t.app, 11)) + 12;
  if (s.client.chip)
    chip(
      out,
      c.x + c.w - 8 - chipW(s.client.chip.label),
      g.lines.op,
      s.client.chip.label,
      s.client.chip.tone,
      c,
    );
  if (s.client.op) {
    if (g.narrow) mono(out, g, c.x + 8, g.lines.op + 24 + 14, s.client.op, c);
    else mono(out, g, c.x + 8 + appW, g.lines.op + 14, s.client.op, c);
  }
  if (s.read) {
    const label = t.readWhere[s.read.where];
    small(out, c.x + 8, g.lines.read + 14, label, c);
    mono(out, g, c.x + 8 + Math.ceil(textW(label, 11)) + 10, g.lines.read + 14, s.read.text, c);
    const ch = s.read.stale ? t.stale : t.fresh;
    chip(
      out,
      c.x + c.w - 8 - chipW(ch),
      g.lines.read,
      ch,
      s.read.stale ? "waiting" : "committed",
      c,
    );
  }
  if (g.lines.levels !== null && s.levels) {
    small(out, c.x + 8, g.lines.levels + 14, t.levels, c);
    let x = c.x + c.w - 8;
    for (const l of [...LEVELS].reverse()) {
      x -= chipW(l);
      chip(out, x, g.lines.levels, l, s.levels[l] ? "committed" : "waiting", c);
      x -= 6;
    }
  }

  // 서버 칸
  serverPanel(out, g, g.primary, s.primary, s, locale);
  serverPanel(out, g, g.standby, s.standby, s, locale);

  // 메시지 띠
  const L = g.link;
  out.push({ t: "rect", box: L, cls: "stage-pg-strip" });
  if (s.link) {
    const fromLeft = s.link.from === "primary";
    const title = t.link[s.link.kind];
    const dashed = s.link.kind === "lost" || s.link.kind === "cut";
    if (g.narrow) {
      // 위아래로 쌓인 칸: 왼쪽에 세로 화살표, 오른쪽에 두 줄 글자
      const ax = L.x + 20;
      const [y1, y2] = fromLeft ? [L.y + 6, L.y + L.h - 6] : [L.y + L.h - 6, L.y + 6];
      const yEnd = s.link.kind === "lost" ? (y1 + y2) / 2 : y2;
      out.push({
        t: "line",
        x1: ax,
        y1,
        x2: ax,
        y2: yEnd,
        cls: `stage-bt-link stage-repl-link${dashed ? " stage-repl-link--dashed" : ""}`,
        head: s.link.kind === "cut" || s.link.kind === "lost" ? null : "stage-bt-link-head",
      });
      small(out, L.x + 40, L.y + 18, title, L);
      if (s.link.detail) mono(out, g, L.x + 40, L.y + 36, s.link.detail, L);
    } else {
      const xl = g.primary.panel.x + g.primary.panel.w / 2;
      const xr = g.standby.panel.x + g.standby.panel.w / 2;
      const [x1, x2] = fromLeft ? [xl, xr] : [xr, xl];
      const xEnd = s.link.kind === "lost" ? (x1 + x2) / 2 : x2;
      out.push({
        t: "line",
        x1,
        y1: L.y + 22,
        x2: xEnd,
        y2: L.y + 22,
        cls: `stage-bt-link stage-repl-link${dashed ? " stage-repl-link--dashed" : ""}`,
        head: s.link.kind === "cut" || s.link.kind === "lost" ? null : "stage-bt-link-head",
      });
      small(out, L.x + L.w / 2, L.y + 14, title, L, "middle");
      if (s.link.detail) mono(out, g, L.x + L.w / 2, L.y + 40, s.link.detail, L, "middle");
    }
  }

  // pg_stat_replication
  box(out, g.repl, t.repl, s.changed.includes("repl"));
  if (!s.repl) {
    small(
      out,
      g.repl.x + 8,
      g.repl.y + 22 + 22,
      s.primary.role === "down" ? t.unreachable : t.noRow,
      g.repl,
    );
  } else {
    const r = s.repl;
    const cells: [string, string][] = [
      ["state", r.state],
      ["sync_state", r.sync],
      ["sent_lsn", r.sent],
      ["write_lsn", r.write],
      ["flush_lsn", r.flush],
      ["replay_lsn", r.replay],
    ];
    grid(out, g, g.repl, cells, g.narrow ? 3 : 6);
  }

  // 슬롯
  box(out, g.slot, t.slot, s.changed.includes("slot"));
  if (!s.slot) small(out, g.slot.x + 8, g.slot.y + 22 + 22, t.unreachable, g.slot);
  else
    grid(
      out,
      g,
      g.slot,
      [
        ["active", s.slot.active ? "t" : "f"],
        ["restart_lsn", s.slot.restart],
        [t.held, s.slot.retained],
      ],
      3,
    );

  // 타임라인 기록 파일
  if (g.history) {
    box(out, g.history, t.history, s.changed.includes("history"));
    if (s.history)
      mono(
        out,
        g,
        g.history.x + 8,
        g.history.y + 22 + 12,
        s.history.replace(/\t/g, "  "),
        g.history,
      );
    else small(out, g.history.x + 8, g.history.y + 22 + 12, t.noHistory, g.history);
  }
  return out;
}

/** 이름(11px)과 값(고정폭) 칸을 cols 칸씩 줄지어 놓는다 */
function grid(out: Item[], g: Geometry, b: Box, cells: [string, string][], cols: number) {
  const cw = (b.w - 16) / cols;
  cells.forEach(([name, value], i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = b.x + 8 + col * cw;
    const y = b.y + 22 + row * 34;
    small(out, x, y + 11, name, b);
    mono(out, g, x, y + 27, value, b);
  });
}

/** 글자 하나가 차지하는 상자 (기준선 y 에서 위로 0.8em, 아래로 0.2em) */
export function textBox(it: Extract<Item, { t: "text" }>): Box {
  const w = textW(it.text, it.px);
  const x = it.anchor === "start" ? it.x : it.anchor === "middle" ? it.x - w / 2 : it.x - w;
  return { x, y: it.y - it.px * 0.8, w, h: it.px };
}
