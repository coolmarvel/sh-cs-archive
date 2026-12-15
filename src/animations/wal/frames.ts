// WAL 과 장애 복구 장면의 엔진 (DB-007). PostgreSQL 17 이 행 하나를 커밋하고, 체크포인트를 하고, 죽었다가 다시 하는 과정을
// 한 단계씩 돌린다. LSN, 트랜잭션 번호, 기록 종류는 실험에서 pg_waldump, pg_control_checkpoint(), 서버 로그로 잡은 값이다
// (lab/README.md). 실험의 WAL 에는 장면이 생략한 RUNNING_XACTS 기록이 두 군데 더 있다(LSN 이 건너뛰는 곳).
// 자바로 치면 frames 는 상태 스냅숏의 List 이고, 단계마다 새 객체를 만들어 넣는다(불변 값).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["checkpoint", "crash", "async"] as const;
export type WalScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<WalScenario, string>> = {
  ko: { checkpoint: "커밋과 체크포인트", crash: "장애와 다시 하기", async: "기다리지 않는 커밋" },
  en: {
    checkpoint: "Commit and checkpoint",
    crash: "Crash and redo",
    async: "Commit without waiting",
  },
};

export type RecordKind =
  "CHECKPOINT_REDO" | "CHECKPOINT_ONLINE" | "CHECKPOINT_SHUTDOWN" | "INSERT" | "COMMIT";

export interface Row {
  id: number;
  balance: number;
}

export interface WalRecord {
  /** 기록이 시작하는 LSN (WAL 안의 바이트 위치) */
  lsn: number;
  /** 다음 기록이 시작하는 LSN (8바이트로 맞춘 끝) */
  end: number;
  kind: RecordKind;
  xid: number | null;
  /** INSERT 가 넣는 행 */
  row?: Row;
  /** INSERT+INIT: 페이지를 새로 초기화하고 넣는다(표의 첫 행) */
  init?: boolean;
  /** 체크포인트 기록이 가리키는 REDO 위치 */
  redo?: number;
}

export interface Page {
  rows: Row[];
  /** 페이지 LSN: 이 페이지를 마지막으로 바꾼 WAL 기록의 끝 위치 */
  lsn: number;
}

export type TxStatus = "running" | "waiting" | "committed" | "lost";

export interface Tx {
  xid: number;
  row: Row;
  /** synchronous_commit 이 off 인 커밋 */
  async: boolean;
  /** 클라이언트가 본 상태. lost 는 COMMIT 을 받았지만 복구 뒤 없는 것 */
  status: TxStatus;
}

export type Server = "running" | "crashed" | "recovering";
export type ClusterState = "in production" | "in crash recovery";

export interface Control {
  state: ClusterState;
  /** Latest checkpoint location */
  checkpoint: number;
  /** Latest checkpoint's REDO location */
  redo: number;
}

export interface WalState {
  scenario: WalScenario;
  server: Server;
  /** pg_current_wal_insert_lsn(): WAL 버퍼에 넣은 끝 */
  insertLsn: number;
  /** pg_current_wal_flush_lsn(): 디스크에 내렸다고 확인한 끝 */
  flushLsn: number;
  /** 지금 있는 WAL 기록. end 가 flushLsn 이하면 디스크에도 있고, 넘으면 WAL 버퍼(메모리)에만 있다 */
  wal: WalRecord[];
  /** 공유 버퍼에 올라온 accounts 0번 블록 (없으면 null) */
  buffer: Page | null;
  dirty: boolean;
  /** 데이터 파일의 0번 블록. null 은 블록이 아직 없음, rows 가 비고 lsn 0 이면 0 으로 채운 페이지 */
  disk: Page | null;
  control: Control;
  txs: Tx[];
  /** 복구 중 지금 다시 하는 기록의 LSN */
  replay: number | null;
  /** 이 단계에 서버 로그에 찍힌 줄 (실험의 글자, LOG: 뒤만. 긴 checkpoint complete 줄은 가운데를 ... 로 줄였다) */
  log: string | null;
  /** 이번 단계에 바뀐 것: "buffer", "disk", "control", "lsn", "server", "tx<xid>", "rec<lsn>" */
  changed: string[];
}

/** LSN 을 PostgreSQL 이 보이는 꼴로: 위 32비트 / 아래 32비트, 16진 대문자 */
export function formatLsn(lsn: number): string {
  const hi = Math.floor(lsn / 0x100000000);
  const lo = lsn % 0x100000000;
  return `${hi.toString(16).toUpperCase()}/${lo.toString(16).toUpperCase()}`;
}

/** 기록이 디스크에 있는가 */
export const onDisk = (s: Pick<WalState, "flushLsn">, r: WalRecord) => r.end <= s.flushLsn;

// 실험에서 잡은 위치 (lab/e2-waldump.txt, e3b, e4, e7)
export const LSN = {
  /** 미리 해 둔 체크포인트의 REDO 기록 */
  redo0: 0x15b44d8,
  /** 그 체크포인트 기록 (CHECKPOINT_ONLINE) */
  ckpt0: 0x15b4530,
  /** 체크포인트 뒤 insert = write = flush */
  start: 0x15b45a8,
  ins742: 0x15b45a8,
  com742: 0x15b45e8,
  ins743: 0x15b4610,
  com743: 0x15b4650,
  /** 두 커밋 뒤의 끝. 새 체크포인트의 REDO 기록, 복구 끝 체크포인트, 비동기 INSERT 가 모두 여기서 시작한다 */
  after743: 0x15b4678,
  /** CHECKPOINT 명령: REDO 기록의 끝, RUNNING_XACTS(생략), 체크포인트 기록, 그 끝 */
  redo1End: 0x15b4698,
  ckpt1: 0x15b46d0,
  ckpt1End: 0x15b4748,
  /** 복구 끝 체크포인트(CHECKPOINT_SHUTDOWN)의 끝 */
  eorEnd: 0x15b46f0,
  ins744: 0x15b4678,
  com744: 0x15b46b8,
  ins745: 0x15b46e0,
  com745: 0x15b4720,
  after745: 0x15b4748,
} as const;

/** 실험에서 비동기 커밋 뒤 서버를 죽이기까지 걸린 시간(ms, lab/e7) */
export const KILL_AFTER_MS = 20;
/** 비동기 실험의 wal_writer_delay (기본 200ms 를 10s 로 늘려 위험 구간을 보이게 함) */
export const WAL_WRITER_DELAY_S = 10;

type Captions = Record<Locale, string>;

const rec = (
  lsn: number,
  end: number,
  kind: RecordKind,
  xid: number | null = null,
  extra: Partial<WalRecord> = {},
): WalRecord => ({ lsn, end, kind, xid, ...extra });

const BASE_WAL: WalRecord[] = [
  rec(LSN.redo0, 0x15b44f8, "CHECKPOINT_REDO"),
  rec(LSN.ckpt0, LSN.start, "CHECKPOINT_ONLINE", null, { redo: LSN.redo0 }),
];

class Machine {
  frames: Frame<WalState>[] = [];
  s: WalState;
  constructor(
    scenario: WalScenario,
    private locale: Locale,
  ) {
    this.s = {
      scenario,
      server: "running",
      insertLsn: LSN.start,
      flushLsn: LSN.start,
      wal: BASE_WAL.map((r) => ({ ...r })),
      buffer: null,
      dirty: false,
      disk: null,
      control: { state: "in production", checkpoint: LSN.ckpt0, redo: LSN.redo0 },
      txs: [],
      replay: null,
      log: null,
      changed: [],
    };
  }
  push(caption: Captions, changed: string[]) {
    const s = this.s;
    // 이번 단계에 메모리에서 디스크로 내려간 기록도 바뀐 것으로 친다(장면이 그 줄에 테두리를 그린다)
    const prev = this.frames.length ? this.frames[this.frames.length - 1].state : null;
    const flushed = prev
      ? s.wal
          .filter((r) => onDisk(s, r) && prev.wal.some((p) => p.lsn === r.lsn && !onDisk(prev, p)))
          .map((r) => `rec${r.lsn}`)
      : [];
    this.frames.push({
      caption: caption[this.locale],
      state: {
        ...s,
        wal: s.wal.map((r) => ({ ...r, row: r.row ? { ...r.row } : undefined })),
        buffer: s.buffer ? { rows: s.buffer.rows.map((r) => ({ ...r })), lsn: s.buffer.lsn } : null,
        disk: s.disk ? { rows: s.disk.rows.map((r) => ({ ...r })), lsn: s.disk.lsn } : null,
        control: { ...s.control },
        txs: s.txs.map((t) => ({ ...t, row: { ...t.row } })),
        changed: [...new Set([...changed, ...flushed])],
      },
    });
    // 로그 줄은 그 단계에만 보인다
    this.s = { ...this.s, log: null };
  }
  set(patch: Partial<WalState>) {
    this.s = { ...this.s, ...patch };
  }
  /** WAL 버퍼에 기록을 넣는다 (insert 위치만 나아간다) */
  insert(r: WalRecord) {
    this.set({ wal: [...this.s.wal, r], insertLsn: r.end });
  }
  /** 공유 버퍼의 페이지를 바꾸고 페이지 LSN 을 그 기록의 끝으로 */
  apply(r: WalRecord) {
    const base = r.init || !this.s.buffer ? [] : this.s.buffer.rows;
    this.set({ buffer: { rows: [...base, r.row!], lsn: r.end }, dirty: true });
  }
  tx(xid: number, patch: Partial<Tx>) {
    this.set({ txs: this.s.txs.map((t) => (t.xid === xid ? { ...t, ...patch } : t)) });
  }
  /** 서버가 죽는다: 메모리(공유 버퍼, WAL 버퍼)가 사라지고 디스크만 남는다 */
  crash() {
    this.set({
      server: "crashed",
      buffer: null,
      dirty: false,
      wal: this.s.wal.filter((r) => onDisk(this.s, r)),
      insertLsn: this.s.flushLsn,
    });
  }
}

// --- 단계 설명 ---

const T = {
  start: {
    ko: "미리 CHECKPOINT 를 해 두어 REDO 위치는 0/15B44D8 이고, WAL 은 0/15B45A8 까지 디스크에 있습니다. accounts 표에는 아직 블록이 없습니다.",
    en: "A CHECKPOINT was taken beforehand, so the REDO location is 0/15B44D8 and WAL is on disk up to 0/15B45A8. The accounts table has no block yet.",
  },
  ins742: {
    ko: "T742 가 id 1, 잔액 100 인 행을 넣습니다. 행은 공유 버퍼의 페이지에, INSERT 기록은 WAL 버퍼에만 있습니다. 데이터 파일은 0 으로 채운 블록 하나로 늘었습니다.",
    en: "T742 inserts (1, 100). The row is in the page in shared buffers and the INSERT record only in the WAL buffers. The data file grew by one block filled with zeros.",
  },
  com742: {
    ko: "COMMIT 기록이 WAL 버퍼에 붙습니다. 클라이언트는 아직 답을 받지 못하고 이 기록이 디스크에 닿기를 기다립니다.",
    en: "The COMMIT record is appended to the WAL buffers. The client has no answer yet; it waits for this record to reach the disk.",
  },
  flush742: {
    ko: "WAL 을 0/15B4610 까지 쓰고 fdatasync 로 디스크에 내린 뒤에야 COMMIT 을 답합니다. 바뀐 페이지는 여전히 메모리에만 있습니다.",
    en: "Only after writing WAL up to 0/15B4610 and forcing it to disk with fdatasync does the server answer COMMIT. The changed page is still only in memory.",
  },
  ins743: {
    ko: "T743 이 id 2, 잔액 200 인 행을 넣습니다. 같은 페이지에 행이 하나 더 들어가고 페이지 LSN 은 0/15B4650 이 됩니다.",
    en: "T743 inserts (2, 200). The same page gets a second row and its page LSN becomes 0/15B4650.",
  },
  com743: {
    ko: "T743 도 COMMIT 기록을 0/15B4678 까지 디스크에 내리고 답을 받습니다. 두 행이 확정됐지만 데이터 파일의 블록은 아직 0 뿐입니다.",
    en: "T743's COMMIT record is also forced to disk up to 0/15B4678 before it gets its answer. Both rows are committed, yet the data file block is still all zeros.",
  },
  ckptRedo: {
    ko: "CHECKPOINT 를 시작합니다. 먼저 0/15B4678 에 REDO 기록을 넣습니다. 이 체크포인트가 끝나면 다시 하기는 이 위치부터입니다.",
    en: "CHECKPOINT starts. It first inserts a REDO record at 0/15B4678. Once this checkpoint completes, redo will start from this location.",
  },
  ckptWrite: {
    ko: "더러운 페이지를 데이터 파일에 씁니다. 페이지 LSN 0/15B4650 까지의 WAL 이 이미 디스크에 있으니 써도 됩니다.",
    en: "The dirty page is written to the data file. WAL up to its page LSN 0/15B4650 is already on disk, so the write is allowed.",
  },
  ckptDone: {
    ko: "체크포인트 기록을 0/15B46D0 에 쓰고 pg_control 에 적습니다. 이제 REDO 위치는 0/15B4678 이고, 그 앞의 WAL 은 장애 복구에 더 필요하지 않습니다.",
    en: "The checkpoint record is written at 0/15B46D0 and recorded in pg_control. The REDO location is now 0/15B4678; WAL before it is no longer needed for crash recovery.",
  },
  crash: {
    ko: "여기서 서버를 kill -9 로 죽입니다. 공유 버퍼가 사라지고 데이터 파일에는 0 으로 채운 블록만 남습니다. 두 행은 디스크의 WAL 에만 있습니다.",
    en: "Now the server is killed with kill -9. Shared buffers are gone and the data file holds only the zero-filled block. The two rows exist only in the WAL on disk.",
  },
  restart: {
    ko: "다시 켜면 pg_control 이 in production 이라 제대로 꺼지지 않았음을 압니다. 마지막 체크포인트의 REDO 위치 0/15B44D8 부터 읽기 시작합니다.",
    en: "On restart pg_control still says in production, so the server knows it was not shut down cleanly. It starts reading at the last checkpoint's REDO location, 0/15B44D8.",
  },
  replay742: {
    ko: "INSERT+INIT 기록을 다시 합니다. 페이지를 새로 초기화하고 id 1 행을 넣은 뒤 페이지 LSN 을 0/15B45E8 로 둡니다.",
    en: "The INSERT+INIT record is replayed: the page is initialized, (1, 100) goes in, and the page LSN becomes 0/15B45E8.",
  },
  replayCom742: {
    ko: "COMMIT 기록을 다시 해 T742 를 확정으로 적습니다.",
    en: "Replaying the COMMIT record marks T742 as committed.",
  },
  replay743: {
    ko: "페이지 LSN 0/15B45E8 이 이 기록의 끝 0/15B4650 보다 작으니 아직 반영되지 않은 변경입니다. id 2 행을 넣습니다.",
    en: "The page LSN 0/15B45E8 is below this record's end 0/15B4650, so the change is not on the page yet. (2, 200) goes in.",
  },
  redoDone: {
    ko: "T743 의 COMMIT 을 다시 하고, 0/15B4678 에서 길이 0 인 기록을 만나 WAL 의 끝으로 봅니다. 다시 하기는 0/15B4650 의 기록에서 끝났습니다.",
    en: "T743's COMMIT is replayed, then a record of length 0 at 0/15B4678 marks the end of WAL. Redo is done at the record at 0/15B4650.",
  },
  eor: {
    ko: "복구 끝 체크포인트가 페이지를 데이터 파일에 쓰고 REDO 위치를 0/15B4678 로 옮깁니다. 접속을 받기 시작하고 두 행이 모두 있습니다.",
    en: "The end-of-recovery checkpoint writes the page to the data file and moves the REDO location to 0/15B4678. Connections are accepted and both rows are there.",
  },
  asyncStart: {
    ko: "T742 와 T743 은 보통 커밋으로 확정됐고 WAL 은 0/15B4678 까지 디스크에 있습니다. 이 실험은 wal_writer_delay 를 10초로 늘렸습니다.",
    en: "T742 and T743 committed normally and WAL is on disk up to 0/15B4678. This experiment raised wal_writer_delay to 10 seconds.",
  },
  ins744: {
    ko: "SET synchronous_commit = off 뒤에 T744 가 id 3, 잔액 300 인 행을 넣습니다. INSERT 기록은 0/15B4678 에 들어갑니다.",
    en: "After SET synchronous_commit = off, T744 inserts (3, 300). Its INSERT record goes in at 0/15B4678.",
  },
  com744: {
    ko: "COMMIT 기록을 WAL 버퍼에 붙이자마자 COMMIT 을 답합니다. flush 위치는 0/15B4678 그대로이고 기록은 디스크에 없습니다.",
    en: "COMMIT is answered as soon as the COMMIT record is in the WAL buffers. The flush location stays at 0/15B4678; the record is not on disk.",
  },
  tx745: {
    ko: "T745 도 id 4 행을 넣고 곧바로 답을 받습니다. 페이지 LSN 0/15B4720 이 flush 위치보다 앞서, 이 페이지를 쓰려면 WAL 부터 거기까지 내려야 합니다.",
    en: "T745 inserts (4, 400) and gets its answer right away. The page LSN 0/15B4720 is ahead of the flush location, so WAL must be flushed up to it before this page can be written.",
  },
  asyncCrash: {
    ko: "20ms 뒤 서버를 kill -9 로 죽입니다. WAL 버퍼에만 있던 기록 넷이 공유 버퍼의 페이지와 함께 사라집니다.",
    en: "20 ms later the server is killed with kill -9. The four records that were only in the WAL buffers vanish together with the page in shared buffers.",
  },
  asyncRestart: {
    ko: "다시 켜면 REDO 위치 0/15B44D8 부터 디스크에 남은 WAL 을 읽습니다.",
    en: "On restart the server reads the WAL left on disk, starting at the REDO location 0/15B44D8.",
  },
  asyncReplay: {
    ko: "디스크에 있는 T742, T743 의 INSERT 와 COMMIT 을 차례로 다시 합니다.",
    en: "The INSERT and COMMIT records of T742 and T743 that are on disk are replayed in order.",
  },
  asyncEnd: {
    ko: "0/15B4678 이 WAL 의 끝입니다. T744 와 T745 의 기록은 디스크에 닿은 적이 없으므로 다시 할 것이 없습니다.",
    en: "0/15B4678 is the end of WAL. The records of T744 and T745 never reached the disk, so there is nothing to replay for them.",
  },
  asyncDone: {
    ko: "복구 끝 체크포인트 뒤 남은 행은 둘입니다. COMMIT 을 받은 T744, T745 가 통째로 사라졌지만 반쯤 남은 트랜잭션은 없습니다.",
    en: "After the end-of-recovery checkpoint two rows remain. T744 and T745, which were told COMMIT, are gone entirely, but no transaction is left half done.",
  },
} satisfies Record<string, Captions>;

const ROW1: Row = { id: 1, balance: 100 };
const ROW2: Row = { id: 2, balance: 200 };
const ROW3: Row = { id: 3, balance: 300 };
const ROW4: Row = { id: 4, balance: 400 };

/** 두 행을 보통 커밋으로 확정하는 단계 (세 시나리오가 함께 쓴다). push 하지 않고 상태만 만들 수도 있다 */
function commitTwo(m: Machine, show: boolean) {
  const p = (c: Captions, changed: string[]) => {
    if (show) m.push(c, changed);
  };
  if (show) m.push(T.start, []);
  // T742 INSERT+INIT: 페이지 초기화, 데이터 파일은 0 으로 채운 블록으로 늘어남
  const i742 = rec(LSN.ins742, LSN.com742, "INSERT", 742, { row: ROW1, init: true });
  m.insert(i742);
  m.apply(i742);
  m.set({
    disk: { rows: [], lsn: 0 },
    txs: [{ xid: 742, row: ROW1, async: false, status: "running" }],
  });
  p(T.ins742, ["buffer", "disk", "lsn", "tx742", `rec${i742.lsn}`]);
  const c742 = rec(LSN.com742, LSN.ins743, "COMMIT", 742);
  m.insert(c742);
  m.tx(742, { status: "waiting" });
  p(T.com742, ["lsn", "tx742", `rec${c742.lsn}`]);
  m.set({ flushLsn: LSN.ins743 });
  m.tx(742, { status: "committed" });
  p(T.flush742, ["lsn", "tx742"]);
  const i743 = rec(LSN.ins743, LSN.com743, "INSERT", 743, { row: ROW2 });
  m.insert(i743);
  m.apply(i743);
  m.set({ txs: [...m.s.txs, { xid: 743, row: ROW2, async: false, status: "running" }] });
  p(T.ins743, ["buffer", "lsn", "tx743", `rec${i743.lsn}`]);
  const c743 = rec(LSN.com743, LSN.after743, "COMMIT", 743);
  m.insert(c743);
  m.set({ flushLsn: LSN.after743 });
  m.tx(743, { status: "committed" });
  p(T.com743, ["lsn", "tx743", `rec${c743.lsn}`]);
}

/** 복구 끝 체크포인트: 페이지를 쓰고 REDO 를 그 기록 위치로 */
function endOfRecovery(m: Machine) {
  const r = rec(LSN.after743, LSN.eorEnd, "CHECKPOINT_SHUTDOWN", null, { redo: LSN.after743 });
  m.insert(r);
  m.set({
    flushLsn: r.end,
    disk: { rows: m.s.buffer!.rows.map((x) => ({ ...x })), lsn: m.s.buffer!.lsn },
    dirty: false,
    control: { state: "in production", checkpoint: r.lsn, redo: LSN.after743 },
    server: "running",
    replay: null,
    log: "database system is ready to accept connections",
  });
  return r;
}

function checkpointScenario(m: Machine) {
  commitTwo(m, true);
  const redo = rec(LSN.after743, LSN.redo1End, "CHECKPOINT_REDO");
  m.insert(redo);
  m.set({ log: "checkpoint starting: immediate force wait" });
  m.push(T.ckptRedo, ["lsn", `rec${redo.lsn}`]);
  m.set({
    disk: { rows: m.s.buffer!.rows.map((x) => ({ ...x })), lsn: m.s.buffer!.lsn },
    dirty: false,
  });
  m.push(T.ckptWrite, ["buffer", "disk"]);
  const ck = rec(LSN.ckpt1, LSN.ckpt1End, "CHECKPOINT_ONLINE", null, { redo: LSN.after743 });
  m.insert(ck);
  m.set({
    flushLsn: ck.end,
    control: { state: "in production", checkpoint: ck.lsn, redo: LSN.after743 },
    log: "checkpoint complete: wrote 2 buffers (0.0%); ... lsn=0/15B46D0, redo lsn=0/15B4678",
  });
  m.push(T.ckptDone, ["lsn", "control", `rec${ck.lsn}`]);
}

/** 디스크에 남은 기록을 REDO 위치부터 다시 한다. 한 기록마다 push 하거나(each) 한 단계로 묶는다 */
function replay(m: Machine, each: boolean) {
  const todo = m.s.wal.filter(
    (r) => r.lsn >= m.s.control.redo && (r.kind === "INSERT" || r.kind === "COMMIT"),
  );
  const caps: Record<number, Captions> = {
    [LSN.ins742]: T.replay742,
    [LSN.com742]: T.replayCom742,
    [LSN.ins743]: T.replay743,
  };
  for (const r of todo) {
    // 페이지 LSN 이 기록 위치 이상이면 이미 반영된 것이므로 건너뛴다(transam README).
    // 소스(xlogutils.c XLogReadBufferForRedoExtended)가 비교하는 것은 기록의 끝(EndRecPtr)이다.
    if (r.kind === "INSERT" && !(m.s.buffer && m.s.buffer.lsn >= r.end && !r.init)) m.apply(r);
    m.set({ replay: r.lsn });
    if (each && caps[r.lsn])
      m.push(caps[r.lsn], [...(r.kind === "INSERT" ? ["buffer"] : [`tx${r.xid}`]), `rec${r.lsn}`]);
  }
}

function crashScenario(m: Machine) {
  commitTwo(m, true);
  m.crash();
  m.push(T.crash, ["server", "buffer"]);
  m.set({
    server: "recovering",
    control: { ...m.s.control, state: "in crash recovery" },
    replay: m.s.control.redo,
    log: "database system was not properly shut down; automatic recovery in progress",
  });
  m.push(T.restart, ["server", "control"]);
  m.set({ log: "redo starts at 0/15B44D8" });
  replay(m, true);
  m.set({ log: "redo done at 0/15B4650" });
  m.push(T.redoDone, ["tx743", `rec${LSN.com743}`]);
  const r = endOfRecovery(m);
  m.push(T.eor, ["server", "disk", "buffer", "control", "lsn", `rec${r.lsn}`]);
}

function asyncScenario(m: Machine) {
  commitTwo(m, false);
  m.push(T.asyncStart, []);
  const i744 = rec(LSN.ins744, LSN.com744, "INSERT", 744, { row: ROW3 });
  m.insert(i744);
  m.apply(i744);
  m.set({ txs: [...m.s.txs, { xid: 744, row: ROW3, async: true, status: "running" }] });
  m.push(T.ins744, ["buffer", "lsn", "tx744", `rec${i744.lsn}`]);
  const c744 = rec(LSN.com744, LSN.ins745, "COMMIT", 744);
  m.insert(c744);
  m.tx(744, { status: "committed" });
  m.push(T.com744, ["lsn", "tx744", `rec${c744.lsn}`]);
  const i745 = rec(LSN.ins745, LSN.com745, "INSERT", 745, { row: ROW4 });
  const c745 = rec(LSN.com745, LSN.after745, "COMMIT", 745);
  m.insert(i745);
  m.apply(i745);
  m.insert(c745);
  m.set({ txs: [...m.s.txs, { xid: 745, row: ROW4, async: true, status: "committed" }] });
  m.push(T.tx745, ["buffer", "lsn", "tx745", `rec${i745.lsn}`, `rec${c745.lsn}`]);
  m.crash();
  m.push(T.asyncCrash, ["server", "buffer", "lsn"]);
  m.set({
    server: "recovering",
    control: { ...m.s.control, state: "in crash recovery" },
    replay: m.s.control.redo,
    log: "redo starts at 0/15B44D8",
  });
  m.push(T.asyncRestart, ["server", "control"]);
  replay(m, false);
  m.push(T.asyncReplay, ["buffer", "tx742", "tx743"]);
  m.set({ log: "redo done at 0/15B4650" });
  m.push(T.asyncEnd, []);
  const r = endOfRecovery(m);
  m.tx(744, { status: "lost" });
  m.tx(745, { status: "lost" });
  m.push(T.asyncDone, [
    "server",
    "disk",
    "buffer",
    "control",
    "lsn",
    "tx744",
    "tx745",
    `rec${r.lsn}`,
  ]);
}

export function walFrames(scenario: WalScenario, locale: Locale): Frame<WalState>[] {
  const m = new Machine(scenario, locale);
  if (scenario === "checkpoint") checkpointScenario(m);
  else if (scenario === "crash") crashScenario(m);
  else asyncScenario(m);
  return m.frames;
}

// --- 무대 글자 (stateLine 은 장면의 aria-label 이자 e2e 가 보는 요약) ---

const KIND_SHORT: Record<RecordKind, string> = {
  CHECKPOINT_REDO: "REDO",
  CHECKPOINT_ONLINE: "CKPT",
  CHECKPOINT_SHUTDOWN: "CKPT_SHUTDOWN",
  INSERT: "INSERT",
  COMMIT: "COMMIT",
};

/** 기록 하나: 종류, 트랜잭션, 위치. 메모리에만 있으면 끝에 * */
export function recordToken(s: Pick<WalState, "flushLsn">, r: WalRecord): string {
  const who = r.xid !== null ? ` ${r.xid}` : "";
  return `${KIND_SHORT[r.kind]}${who}@${formatLsn(r.lsn)}${onDisk(s, r) ? "" : "*"}`;
}

const pageToken = (p: Page | null) =>
  p === null ? "none" : `[${p.rows.map((r) => r.id).join(",")}] lsn ${formatLsn(p.lsn)}`;

export function stateLine(s: WalState): string {
  const shown = s.wal.filter((r) => r.lsn >= s.control.redo || r.end > s.flushLsn);
  const wal = shown.map((r) => recordToken(s, r)).join(" ");
  const buffer = s.buffer ? `${pageToken(s.buffer)} ${s.dirty ? "dirty" : "clean"}` : "none";
  const replay = s.replay !== null ? `; replay ${formatLsn(s.replay)}` : "";
  const txs = s.txs.length ? s.txs.map((t) => `${t.xid} ${t.status}`).join(", ") : "none";
  return (
    `server ${s.server}; insert ${formatLsn(s.insertLsn)} flush ${formatLsn(s.flushLsn)}; wal ${wal}; ` +
    `buffer ${buffer}; disk ${pageToken(s.disk)}; control ${s.control.state} ckpt ${formatLsn(s.control.checkpoint)} redo ${formatLsn(s.control.redo)}${replay}; tx ${txs}`
  );
}
