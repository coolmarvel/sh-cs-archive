// WAL 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 맨 위 트랜잭션 칩(클라이언트가 본 상태), 그 아래 메모리 칸과 디스크 칸을 나란히(넓으면 308 씩, 좁으면 188 씩),
// 칸마다 위에서 아래로 페이지 상자(공유 버퍼 / 데이터 파일 0번 블록), WAL 상자(WAL 버퍼 / WAL 파일, 기록 한 줄씩),
// 아래 상자(WAL 위치 / pg_control). 맨 아래 서버 로그 띠. 좁은 배치는 기록 이름을 줄이고 글자를 11px 로, 로그를 두 줄까지.
import type { Locale } from "@/lib/i18n/config";
import {
  formatLsn,
  onDisk,
  type Page,
  type RecordKind,
  type Server,
  type Tx,
  type WalRecord,
  type WalState,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
/** 흰 글자 칩(12px, stage-iso-chip-label) 폭 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const CHIP_GAP = 6;
export const ROW = 16;
/** 페이지 상자가 담는 행 수, WAL 상자가 담는 기록 수 (세 시나리오의 최댓값) */
export const PAGE_ROWS = 4;
export const WAL_ROWS = 6;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PanelGeometry {
  panel: Box;
  page: Box;
  wal: Box;
  foot: Box;
}

export interface Geometry {
  w: number;
  h: number;
  narrow: boolean;
  /** 본문 고정폭 글자 크기 (넓으면 12, 좁으면 11) */
  px: number;
  txs: Box;
  memory: PanelGeometry;
  disk: PanelGeometry;
  log: Box;
  /** 로그 띠의 줄 수 */
  logLines: number;
}

const HEAD = 28;
const PAGE_H = 22 + ROW + PAGE_ROWS * ROW + 8;
const WAL_H = 22 + WAL_ROWS * ROW + 8;
const FOOT_H = 22 + 3 * ROW + 4;
const PANEL_H = HEAD + PAGE_H + 8 + WAL_H + 8 + FOOT_H + 8;

function panel(x: number, y: number, w: number): PanelGeometry {
  const inner = { x: x + 8, w: w - 16 };
  const page = { ...inner, y: y + HEAD, h: PAGE_H };
  const wal = { ...inner, y: page.y + PAGE_H + 8, h: WAL_H };
  const foot = { ...inner, y: wal.y + WAL_H + 8, h: FOOT_H };
  return { panel: { x, y, w, h: PANEL_H }, page, wal, foot };
}

function build(w: number, narrow: boolean, txRows: number): Geometry {
  const txs = { x: 8, y: 8, w: w - 16, h: txRows * CHIP_H + (txRows - 1) * CHIP_GAP };
  const py = txs.y + txs.h + 10;
  const pw = (w - 24) / 2;
  const memory = panel(8, py, pw);
  const disk = panel(16 + pw, py, pw);
  const logLines = narrow ? 2 : 1;
  const log = { x: 8, y: py + PANEL_H + 8, w: w - 16, h: 10 + logLines * ROW };
  return {
    w,
    h: log.y + log.h + 8,
    narrow,
    px: narrow ? 11 : 12,
    txs,
    memory,
    disk,
    log,
    logLines,
  };
}

export const wide = () => build(640, false, 1);
export const narrow = () => build(400, true, 2);

export const WAL_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    memory: string;
    disk: string;
    pageTitle: string;
    fileTitle: string;
    walBuffer: string;
    walFile: string;
    position: string;
    control: string;
    empty: string;
    noLog: string;
    noBlock: string;
    zeroPage: string;
    noTx: string;
    unknown: string;
    server: Record<Server, string>;
    tx: Record<Tx["status"], string>;
  }
> = {
  ko: {
    heading:
      "WAL 과 장애 복구: 커밋, 체크포인트, 장애 뒤 다시 하기, 기다리지 않는 커밋 (PostgreSQL 17, 실험의 LSN)",
    memory: "메모리",
    disk: "디스크",
    pageTitle: "공유 버퍼 0번 블록",
    fileTitle: "데이터 파일 0번 블록",
    walBuffer: "WAL 버퍼",
    walFile: "WAL 파일",
    position: "WAL 위치",
    control: "pg_control",
    empty: "비어 있음",
    noLog: "이 단계에 찍힌 서버 로그 없음",
    noBlock: "블록 없음",
    zeroPage: "0 으로 채운 페이지",
    noTx: "트랜잭션 없음",
    unknown: "-",
    server: { running: "서버 도는 중", crashed: "서버 죽음", recovering: "복구 중" },
    tx: { running: "실행 중", waiting: "기다림", committed: "커밋됨", lost: "사라짐" },
  },
  en: {
    heading:
      "WAL and crash recovery: commit, checkpoint, redo after a crash, commit without waiting (PostgreSQL 17, LSNs from the lab)",
    memory: "Memory",
    disk: "Disk",
    pageTitle: "Shared buffer block 0",
    fileTitle: "Data file block 0",
    walBuffer: "WAL buffer",
    walFile: "WAL file",
    position: "WAL position",
    control: "pg_control",
    empty: "empty",
    noLog: "no server log line at this step",
    noBlock: "no block",
    zeroPage: "zero-filled page",
    noTx: "no transactions",
    unknown: "-",
    server: { running: "server running", crashed: "server crashed", recovering: "recovering" },
    tx: { running: "running", waiting: "waiting", committed: "committed", lost: "lost" },
  },
};

const LONG: Record<RecordKind, string> = {
  CHECKPOINT_REDO: "CHECKPOINT_REDO",
  CHECKPOINT_ONLINE: "CHECKPOINT_ONLINE",
  CHECKPOINT_SHUTDOWN: "CHECKPOINT_SHUTDOWN",
  INSERT: "INSERT",
  COMMIT: "COMMIT",
};
const SHORT: Record<RecordKind, string> = {
  CHECKPOINT_REDO: "REDO",
  CHECKPOINT_ONLINE: "CKPT",
  CHECKPOINT_SHUTDOWN: "CKPT_SHUT",
  INSERT: "INSERT",
  COMMIT: "COMMIT",
};

/** 기록 한 줄의 세 칸: 위치, 종류(INSERT+INIT 은 페이지를 새로 만든 첫 행), 트랜잭션 */
export function recordCells(r: WalRecord, narrow: boolean): [string, string, string] {
  const kind = (narrow ? SHORT : LONG)[r.kind] + (r.init ? (narrow ? "+I" : "+INIT") : "");
  return [formatLsn(r.lsn), kind, r.xid !== null ? String(r.xid) : ""];
}

/** WAL 버퍼(메모리에만 있는 기록)와 WAL 파일(디스크, 마지막 체크포인트의 REDO 앞은 그리지 않음) */
export function walRows(s: WalState): { memory: WalRecord[]; disk: WalRecord[] } {
  return {
    memory: s.wal.filter((r) => !onDisk(s, r)),
    disk: s.wal.filter((r) => onDisk(s, r) && r.lsn >= s.control.redo),
  };
}

export const txLabel = (t: Tx, locale: Locale) =>
  `${t.xid} ${WAL_SCENE_TEXT[locale].tx[t.status]}${t.async ? " off" : ""}`;

export const txClass = (t: Tx) =>
  t.status === "running"
    ? "stage-iso-chip--active"
    : t.status === "waiting"
      ? "stage-iso-chip--waiting"
      : t.status === "committed"
        ? "stage-iso-chip--committed"
        : "stage-iso-chip--error";

export const serverClass = (s: Server) =>
  s === "running"
    ? "stage-iso-chip--active"
    : s === "crashed"
      ? "stage-iso-chip--error"
      : "stage-iso-chip--waiting";

/** 트랜잭션 칩 자리: 줄 폭을 넘으면 다음 줄로 */
export function txPlaces(
  txs: Tx[],
  locale: Locale,
  area: Box,
): { x: number; y: number; w: number }[] {
  let x = area.x;
  let y = area.y;
  return txs.map((t) => {
    const w = chipW(txLabel(t, locale));
    if (x > area.x && x + w > area.x + area.w) {
      x = area.x;
      y += CHIP_H + CHIP_GAP;
    }
    const at = { x, y, w };
    x += w + CHIP_GAP;
    return at;
  });
}

export const rowText = (r: { id: number; balance: number }) => `(${r.id}, ${r.balance})`;
export const pageLsn = (p: Page) => `LSN ${formatLsn(p.lsn)}`;

/** 위치 상자 두 줄. 서버가 돌지 않으면 메모리 값이 없다 */
export function positionLines(s: WalState, locale: Locale): [string, string] {
  if (s.server !== "running")
    return [`insert ${WAL_SCENE_TEXT[locale].unknown}`, `flush ${WAL_SCENE_TEXT[locale].unknown}`];
  return [`insert ${formatLsn(s.insertLsn)}`, `flush ${formatLsn(s.flushLsn)}`];
}

export const controlLines = (s: WalState): [string, string, string] => [
  `state ${s.control.state}`,
  `checkpoint ${formatLsn(s.control.checkpoint)}`,
  `REDO ${formatLsn(s.control.redo)}`,
];

/** 로그 띠의 줄. 넓으면 한 줄, 좁으면 ; 나 , 뒤 또는 공백에서 나눠 두 줄까지 (글자를 줄이지 않는다) */
export function logLines(log: string | null, g: Geometry): string[] {
  if (!log) return [];
  const full = `LOG:  ${log}`;
  if (g.logLines === 1) return [full];
  const max = Math.floor((g.log.w - 20) / (g.px * 0.6));
  if (full.length <= max) return [full];
  let cut = -1;
  for (let i = Math.min(max, full.length - 1); i > 0; i--) {
    if (full[i] === " " && (full[i - 1] === ";" || full[i - 1] === ",")) {
      cut = i;
      break;
    }
  }
  if (cut < 0) cut = full.lastIndexOf(" ", max);
  return [full.slice(0, cut), full.slice(cut + 1)];
}

/** 기록 줄의 칸 x: 위치는 왼쪽, 종류는 위치 칸 다음, 트랜잭션은 오른쪽 끝에 맞춘다 */
export function recordXs(box: Box, px: number): [number, number, number] {
  return [box.x + 8, box.x + 8 + Math.ceil(10 * px * 0.6), box.x + box.w - 8];
}
