// TCP 흐름 제어와 혼잡 제어 엔진 (NET-014). 보내는 쪽, 받는 쪽, 그 사이의 선을 사건 시각 순서대로 실제로 돌린다(이산 사건 모의).
// 단위는 조각(MSS 하나)이고 조각 번호는 1부터, ACK 번호는 "다음에 받을 조각 번호"다. 한쪽 지연 50 ms(RTT 100 ms), 보내는 쪽은
// 조각 하나를 선에 싣는 데 10 ms 가 걸린다. 받는 쪽은 조각마다 바로 ACK 한다(지연 ACK 는 모형에서 뺐다).
// 규칙: RFC 5681(느린 시작, 혼잡 회피의 바이트 세기, 한정 전송, 빠른 재전송과 빠른 회복, 타임아웃의 LW 와 ssthresh),
// RFC 6298(SRTT, RTTVAR, RTO 하한 1초, 두 배 물러서기, Karn), RFC 9293 과 RFC 1122(창 0 탐색과 두 배 간격, 받는 쪽 SWS 회피).
// 자바로 치면 Sender 와 Receiver 상태를 품은 시뮬레이터 하나와 시각 순 PriorityQueue 하나이고, Frame 은 사건 묶음마다 찍은 스냅숏이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type TcpScenario = "flow" | "slowstart" | "fastrecovery" | "timeout";
export const SCENARIOS: readonly TcpScenario[] = ["flow", "slowstart", "fastrecovery", "timeout"];

export const SCENARIO_LABELS: Record<Locale, Record<TcpScenario, string>> = {
  ko: {
    flow: "받는 창과 창 0",
    slowstart: "느린 시작과 혼잡 회피",
    fastrecovery: "중복 ACK 셋",
    timeout: "타임아웃",
  },
  en: {
    flow: "Receive window, zero window",
    slowstart: "Slow start, congestion avoidance",
    fastrecovery: "Three duplicate ACKs",
    timeout: "Timeout",
  },
};

/** 무대 맨 위에 칩으로 그리는 사건 */
export type Chip =
  | "slowStart"
  | "ssthreshReached"
  | "congAvoid"
  | "dupAck"
  | "limited"
  | "fastRetransmit"
  | "inflate"
  | "recovered"
  | "zeroWindow"
  | "probe"
  | "windowUpdate"
  | "timeout"
  | "rttSample";

/** 보내는 쪽에서 본 조각: 확인됨, 선 위, 선 위에서 사라질 조각, 다시 보냄, 다시 보냈지만 또 사라짐, 사라져 다시 보낼 차례, 창 안이라 보낼 수 있음, 창 밖 */
export type SegMark =
  "acked" | "flight" | "lost" | "rtx" | "rtxLost" | "resend" | "usable" | "blocked";
/** 받는 쪽에서 본 조각: 차례대로 받아 앱이 가져감, 버퍼에 있음, 차례를 건너 먼저 옴, 빠진 자리, 아직 없음 */
export type RecvMark = "read" | "held" | "ooo" | "hole" | "none";

export interface AckView {
  ack: number;
  win: number;
  /** 0 이면 새 데이터를 확인한 ACK, n 이면 n번째 중복 ACK, -1 이면 보낸 것이 없을 때의 창 알림(창 갱신, 탐색의 답) */
  dup: number;
  probeReply: boolean;
}

export interface SentView {
  n: number;
  rtx: boolean;
  /** 창 0 탐색 (1바이트) */
  probe: boolean;
  lost: boolean;
  /** 한정 전송(RFC 3042)으로 보낸 조각 */
  limited: boolean;
}

export interface TcpState {
  scenario: TcpScenario;
  /** 이 단계 마지막 사건의 시각 (ms) */
  t: number;
  una: number;
  nxt: number;
  cwnd: number;
  ssthresh: number;
  rwnd: number;
  /** 보낼 수 있는 창 = min(cwnd, rwnd) */
  window: number;
  /** 보냈지만 아직 누적 확인되지 않은 조각 수 = nxt - una */
  flight: number;
  dupAcks: number;
  recovering: boolean;
  rto: number;
  /** 창 0 탐색 타이머가 걸려 있으면 그 간격 (ms), 아니면 null */
  persist: number | null;
  acks: AckView[];
  sent: SentView[];
  chips: Chip[];
  /** 띠 첫 칸의 조각 번호 */
  base: number;
  segs: SegMark[];
  recv: RecvMark[];
  /** 받는 버퍼 칸 수 (흐름 제어 시나리오만) */
  bufCap: number | null;
  /** 받는 버퍼에 든 조각 번호 (흐름 제어 시나리오만) */
  buffer: number[];
  appRead: number;
  /** 0 단계부터 지금까지의 cwnd, ssthresh, rwnd (그래프) */
  history: { cwnd: number; ssthresh: number; rwnd: number }[];
  changed: string[];
}

export const COLS = 16;
export const ONE_WAY = 50;
export const TX = 10;
/** "아주 큰 값" 대신 쓰는 64 (그래프 밖) */
export const BIG = 64;

interface Setup {
  cwnd: number;
  ssthresh: number;
  rwnd: number;
  /** false 면 cwnd 를 고정한다 (흐름 제어 시나리오는 받는 창만 본다) */
  cc: boolean;
  bufCap: number | null;
  appReads: { t: number; n: number; silent: boolean }[];
  /** 조각 번호, 선에 싣는 시각, 몇 번째 전송인지(1부터) -> 선에서 사라지는가 */
  drop: (seg: number, t: number, tx: number) => boolean;
  group: "round" | "event";
  frames: number;
}

export const SETUPS: Record<TcpScenario, Setup> = {
  flow: {
    cwnd: 10,
    ssthresh: BIG,
    rwnd: 4,
    cc: false,
    bufCap: 4,
    appReads: [
      { t: 75, n: 1, silent: true },
      { t: 2000, n: 4, silent: false },
    ],
    drop: () => false,
    group: "round",
    frames: 8,
  },
  slowstart: {
    cwnd: 2,
    ssthresh: 8,
    rwnd: BIG,
    cc: true,
    bufCap: null,
    appReads: [],
    drop: () => false,
    group: "round",
    frames: 7,
  },
  fastrecovery: {
    cwnd: 8,
    ssthresh: 5,
    rwnd: BIG,
    cc: true,
    bufCap: null,
    appReads: [],
    drop: (seg, _t, tx) => seg === 3 && tx === 1,
    group: "event",
    frames: 14,
  },
  timeout: {
    cwnd: 4,
    ssthresh: BIG,
    rwnd: BIG,
    cc: true,
    bufCap: null,
    appReads: [],
    // 2.5초까지 선이 끊겨 그동안 실은 조각은 모두 사라진다
    drop: (_seg, t) => t < 2500,
    group: "round",
    frames: 7,
  },
};

/** 미리 재 둔 RTT: SRTT 100 ms, RTTVAR 25 ms */
const SRTT0 = 100;
const RTTVAR0 = 25;

type Ev =
  | { t: number; k: "data"; seg: number; probe: boolean }
  | {
      t: number;
      k: "ack";
      ack: number;
      win: number;
      probeReply: boolean;
      update: boolean;
      key: string;
    }
  | { t: number; k: "app"; n: number; silent: boolean };

/** 설명을 짓는 데 쓰는 사건 메모 */
export type Note =
  | {
      k: "ackNew";
      ack: number;
      win: number;
      phase: "ss" | "ca" | "fixed";
      cwnd0: number;
      cwnd1: number;
    }
  | { k: "dup"; ack: number; nth: number }
  | { k: "limited"; seg: number }
  | { k: "fastRetransmit"; seg: number; flight: number; lt: number; ssthresh: number; cwnd: number }
  | { k: "inflate"; cwnd: number; canSend: boolean; outstanding: number }
  | { k: "recovered"; ack: number; cwnd: number }
  | { k: "zero"; persist: number }
  | { k: "probe"; seg: number; next: number }
  | { k: "probeReply"; ack: number; win: number }
  | { k: "appRead"; n: number; free: number; update: boolean; silent: boolean }
  | { k: "update"; win: number }
  | { k: "timeout"; seg: number; first: boolean; ssthresh: number; rto: number; lost: boolean }
  | { k: "rtt"; seg: number; sample: number; rto: number }
  | { k: "karn"; seg: number }
  | { k: "filled"; seg: number; upTo: number };

interface Group {
  key: string;
  silent: boolean;
  acks: AckView[];
  sent: SentView[];
  chips: Chip[];
  notes: Note[];
  snap: TcpState | null;
}

export function rtoOf(srtt: number, rttvar: number) {
  // RFC 6298 (2.3), (2.4): RTO = SRTT + max(G, 4 * RTTVAR), 1초보다 작으면 1초로 올린다. 시계 단위 G 는 10 ms 로 둔다
  return Math.max(1000, Math.round(srtt + Math.max(10, 4 * rttvar)));
}

const emptyGroup = (key: string, silent = false, notes: Note[] = []): Group => ({
  key,
  silent,
  acks: [],
  sent: [],
  chips: [],
  notes,
  snap: null,
});

/** 시나리오를 처음부터 돌려 단계마다의 상태와 메모를 낸다 */
export function simulate(scenario: TcpScenario): { state: TcpState; notes: Note[] }[] {
  const S = SETUPS[scenario];
  // ---- 보내는 쪽 ----
  let una = 1;
  let nxt = 1;
  let cwnd = S.cwnd;
  let ssthresh = S.ssthresh;
  let rwnd = S.rwnd;
  let dupAcks = 0;
  let recovering = false;
  let caAcked = 0;
  let ltCount = 0;
  let srtt = SRTT0;
  let rttvar = RTTVAR0;
  let rto = rtoOf(srtt, rttvar);
  let rtoAt: number | null = null;
  let persistAt: number | null = null;
  let persistBackoff = 0;
  let resendUpTo = 0; // 타임아웃 뒤 이 번호까지는 다시 보낼 조각
  let linkFree = 0;
  let round = 1;
  const txCount = new Map<number, number>();
  const sendTime = new Map<number, number>();
  const roundOf = new Map<number, number>();
  const timerRetx = new Set<number>();
  const retransmitted = new Set<number>();
  const lostOnWire = new Set<number>();
  // ---- 받는 쪽 ----
  let rcvNxt = 1;
  const ooo = new Set<number>();
  const buffer: number[] = []; // 차례대로 받았지만 앱이 아직 가져가지 않은 조각
  let appRead = 0;
  let lastAdv = S.rwnd;
  let recvNotes: Note[] = []; // 받는 쪽 사건 메모: 그 상태를 처음 담는 스냅숏의 단계로 넘긴다
  const recvWin = () =>
    S.bufCap === null ? S.rwnd : Math.max(0, S.bufCap - buffer.length - ooo.size);

  const q: Ev[] = [];
  let seq = 0;
  const order = new Map<Ev, number>();
  const push = (e: Ev) => {
    order.set(e, seq++);
    q.push(e);
    q.sort((a, b) => a.t - b.t || order.get(a)! - order.get(b)!);
  };
  for (const r of S.appReads) push({ t: r.t, k: "app", n: r.n, silent: r.silent });

  let g: Group = emptyGroup("start");
  const chip = (c: Chip) => {
    if (!g.chips.includes(c)) g.chips.push(c);
  };
  const note = (n: Note) => g.notes.push(n);

  const transmit = (t: number, seg: number, opts: { probe?: boolean; limited?: boolean } = {}) => {
    const at = Math.max(t, linkFree);
    linkFree = at + TX;
    const probe = opts.probe ?? false;
    let rtx = false;
    let lost: boolean;
    if (probe) lost = S.drop(seg, at, 1);
    else {
      const tx = (txCount.get(seg) ?? 0) + 1;
      txCount.set(seg, tx);
      sendTime.set(seg, at);
      roundOf.set(seg, round);
      rtx = tx > 1;
      if (rtx) retransmitted.add(seg);
      lost = S.drop(seg, at, tx);
      if (lost) lostOnWire.add(seg);
      else lostOnWire.delete(seg);
      if (rtoAt === null) rtoAt = at + rto;
    }
    g.sent.push({ n: seg, rtx, probe, lost, limited: opts.limited ?? false });
    if (!lost) push({ t: at + ONE_WAY, k: "data", seg, probe });
  };

  /** 창 안에서 보낼 수 있는 만큼 보낸다: nxt < una + min(cwnd, rwnd) (RFC 5681 2절) */
  const trySend = (t: number) => {
    let sent = 0;
    while (nxt < una + Math.min(cwnd, rwnd)) {
      transmit(t, nxt);
      nxt++;
      sent++;
    }
    // 보낼 것은 있는데 받는 창이 0 이고 선 위에 아무것도 없으면 창 탐색 타이머를 건다 (RFC 1122 4.2.2.17)
    if (rwnd === 0 && nxt === una && persistAt === null) {
      persistAt = t + rto * 2 ** persistBackoff;
      rtoAt = null;
      chip("zeroWindow");
      note({ k: "zero", persist: rto * 2 ** persistBackoff });
    }
    return sent;
  };

  const sample = (seg: number, t: number) => {
    const r = t - sendTime.get(seg)!;
    rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - r); // RFC 6298 (2.3): RTTVAR 를 먼저, 옛 SRTT 로
    srtt = 0.875 * srtt + 0.125 * r;
    rto = rtoOf(srtt, rttvar);
    return r;
  };

  const onAck = (e: Extract<Ev, { k: "ack" }>) => {
    const t = e.t;
    if (e.ack > una) {
      const n = e.ack - una;
      const top = e.ack - 1;
      const cwnd0 = cwnd;
      if (recovering) {
        cwnd = ssthresh; // RFC 5681 3.2 단계 6: 창을 줄인다 (deflating)
        recovering = false;
        caAcked = 0;
        chip("recovered");
        note({ k: "recovered", ack: e.ack, cwnd });
      } else {
        let phase: "ss" | "ca" | "fixed" = "fixed";
        if (S.cc && cwnd < ssthresh) {
          cwnd += Math.min(n, 1); // 식 (2): ACK 하나마다 SMSS 하나까지
          phase = "ss";
          chip(cwnd >= ssthresh ? "ssthreshReached" : "slowStart");
        } else if (S.cc) {
          caAcked += n; // 확인된 양이 cwnd 에 이르면 1 늘린다 (바이트 세기)
          phase = "ca";
          chip("congAvoid");
          if (caAcked >= cwnd) {
            caAcked -= cwnd;
            cwnd += 1;
          }
        }
        note({ k: "ackNew", ack: e.ack, win: e.win, phase, cwnd0, cwnd1: cwnd });
      }
      // Karn: 다시 보낸 조각의 ACK 로는 RTT 를 재지 않는다 (RFC 6298 3절)
      if (retransmitted.has(top)) note({ k: "karn", seg: top });
      else {
        const before = rto;
        const r = sample(top, t);
        if (rto !== before) {
          chip("rttSample");
          note({ k: "rtt", seg: top, sample: r, rto });
        }
      }
      una = e.ack;
      dupAcks = 0;
      ltCount = 0;
      rwnd = e.win;
      if (persistAt !== null && rwnd > 0) {
        persistAt = null;
        persistBackoff = 0;
      }
      round = roundOf.get(top)! + 1;
      if (una > resendUpTo) resendUpTo = 0;
      g.acks.push({ ack: e.ack, win: e.win, dup: 0, probeReply: false });
      rtoAt = null; // RFC 6298 (5.3): 새 데이터가 확인되면 타이머를 다시 건다
      trySend(t);
      if (nxt > una && rtoAt === null) rtoAt = t + rto;
      return;
    }
    if (e.ack === una && nxt > una && !e.update && !e.probeReply) {
      dupAcks++;
      rwnd = e.win;
      g.acks.push({ ack: e.ack, win: e.win, dup: dupAcks, probeReply: false });
      chip("dupAck");
      note({ k: "dup", ack: e.ack, nth: dupAcks });
      if (dupAcks < 3) {
        // RFC 5681 3.2 단계 1: 한정 전송 (RFC 3042). FlightSize 가 cwnd + 2 를 넘지 않는 동안 새 조각 하나
        if (nxt - una + 1 <= cwnd + 2 && nxt < una + rwnd) {
          transmit(t, nxt, { limited: true });
          chip("limited");
          note({ k: "limited", seg: nxt });
          nxt++;
          ltCount++;
        }
      } else if (dupAcks === 3) {
        // 단계 2, 3: 한정 전송분을 뺀 FlightSize 의 반, 잃은 조각을 다시 보내고 cwnd = ssthresh + 3
        const flight = nxt - una - ltCount;
        ssthresh = Math.max(Math.floor(flight / 2), 2);
        recovering = true;
        transmit(t, una);
        cwnd = ssthresh + 3;
        chip("fastRetransmit");
        note({ k: "fastRetransmit", seg: una, flight, lt: ltCount, ssthresh, cwnd });
      } else {
        // 단계 4, 5: 중복 ACK 하나마다 cwnd 를 1 늘리고 창이 허락하면 새 조각
        cwnd += 1;
        chip("inflate");
        const outstanding = nxt - una;
        const sent = trySend(t);
        note({ k: "inflate", cwnd, canSend: sent > 0, outstanding });
      }
      return;
    }
    // 보낸 것이 없을 때 오는 같은 번호의 ACK: 창 갱신이나 탐색의 답
    rwnd = e.win;
    g.acks.push({ ack: e.ack, win: e.win, dup: -1, probeReply: e.probeReply });
    if (e.probeReply) note({ k: "probeReply", ack: e.ack, win: e.win });
    if (rwnd > 0) {
      if (!e.probeReply) {
        chip("windowUpdate");
        note({ k: "update", win: rwnd });
      }
      persistAt = null;
      persistBackoff = 0;
      trySend(t);
    }
  };

  const onData = (e: Extract<Ev, { k: "data" }>) => {
    const t = e.t;
    if (e.probe) {
      // 창이 0 이면 탐색 바이트를 받지 않고 다음 번호와 지금 창을 알린다 (RFC 9293 3.8.6.1)
      lastAdv = recvWin();
      push({
        t: t + ONE_WAY,
        k: "ack",
        ack: rcvNxt,
        win: lastAdv,
        probeReply: true,
        update: false,
        key: `probe@${t}`,
      });
      return;
    }
    if (e.seg === rcvNxt) {
      const hadHole = ooo.size > 0;
      buffer.push(rcvNxt++);
      while (ooo.has(rcvNxt)) {
        ooo.delete(rcvNxt);
        buffer.push(rcvNxt++);
      }
      if (S.bufCap === null) buffer.length = 0; // 앱이 바로 가져간다고 둔다
      if (hadHole) recvNotes.push({ k: "filled", seg: e.seg, upTo: rcvNxt - 1 });
    } else if (e.seg > rcvNxt) ooo.add(e.seg);
    lastAdv = recvWin();
    const key = S.group === "round" ? `round${roundOf.get(e.seg)}` : `ack@${t + ONE_WAY}`;
    push({
      t: t + ONE_WAY,
      k: "ack",
      ack: rcvNxt,
      win: lastAdv,
      probeReply: false,
      update: false,
      key,
    });
  };

  const onApp = (e: Extract<Ev, { k: "app" }>) => {
    const n = Math.min(e.n, buffer.length);
    buffer.splice(0, n);
    appRead += n;
    const w = recvWin();
    // 받는 쪽 SWS 회피 (RFC 1122 4.2.3.3): 닫혀 있던 창이 min(버퍼의 반, MSS 하나) 이상 열려야 알린다
    const update = lastAdv === 0 && w >= Math.min((S.bufCap ?? BIG) / 2, 1);
    note({ k: "appRead", n, free: w, update, silent: e.silent });
    if (update) {
      lastAdv = w;
      push({
        t: e.t + ONE_WAY,
        k: "ack",
        ack: rcvNxt,
        win: w,
        probeReply: false,
        update: true,
        key: `update@${e.t}`,
      });
    }
  };

  const onRto = (t: number) => {
    rtoAt = null;
    const seg = una;
    const first = !timerRetx.has(seg);
    const flight = nxt - una;
    if (first) ssthresh = Math.max(Math.floor(flight / 2), 2); // 식 (4). 같은 조각을 타이머로 또 보낼 때는 그대로 둔다
    cwnd = 1; // LW = 조각 하나
    caAcked = 0;
    recovering = false;
    dupAcks = 0;
    timerRetx.add(seg);
    resendUpTo = Math.max(resendUpTo, nxt - 1);
    nxt = una; // 확인되지 않은 맨 앞 조각부터 다시 보낸다 (RFC 6298 (5.4))
    rto = Math.min(rto * 2, 60_000); // RFC 6298 (5.5)
    round++;
    chip("timeout");
    const before = g.sent.length;
    trySend(t);
    note({ k: "timeout", seg, first, ssthresh, rto, lost: g.sent[before]?.lost ?? false });
    rtoAt = t + rto;
  };

  const onPersist = (t: number) => {
    persistBackoff++;
    const next = rto * 2 ** persistBackoff;
    persistAt = t + next;
    chip("probe");
    transmit(t, nxt, { probe: true });
    note({ k: "probe", seg: nxt, next });
  };

  const history: TcpState["history"] = [];
  const snapshot = (t: number): TcpState => {
    const w = Math.min(cwnd, rwnd);
    const base = Math.max(1, Math.min(una - 2, nxt - COLS + 3));
    const segs: SegMark[] = [];
    const recv: RecvMark[] = [];
    const top = Math.max(rcvNxt - 1, ...ooo);
    for (let i = 0; i < COLS; i++) {
      const n = base + i;
      if (n < una) segs.push("acked");
      else if (n < nxt) {
        const lost = lostOnWire.has(n);
        segs.push(retransmitted.has(n) ? (lost ? "rtxLost" : "rtx") : lost ? "lost" : "flight");
      } else if (n <= resendUpTo) segs.push("resend");
      else if (n < una + w) segs.push("usable");
      else segs.push("blocked");
      if (n < rcvNxt) recv.push(buffer.includes(n) ? "held" : "read");
      else if (ooo.has(n)) recv.push("ooo");
      else if (n < top) recv.push("hole");
      else recv.push("none");
    }
    return {
      scenario,
      t,
      una,
      nxt,
      cwnd,
      ssthresh,
      rwnd,
      window: w,
      flight: nxt - una,
      dupAcks,
      recovering,
      rto,
      persist: persistAt === null ? null : rto * 2 ** persistBackoff,
      acks: [...g.acks],
      sent: [...g.sent],
      chips: [...g.chips],
      base,
      segs,
      recv,
      bufCap: S.bufCap,
      buffer: [...buffer],
      appRead,
      history: [{ cwnd, ssthresh, rwnd }],
      changed: [],
    };
  };

  const frames: { state: TcpState; notes: Note[] }[] = [];
  const emit = (grp: Group) => {
    const st = grp.snap!;
    history.push(st.history[0]);
    st.history = [...history];
    frames.push({ state: st, notes: grp.notes });
  };

  // 0 단계: 시작 상태, 1 단계: 처음 보내기
  g.snap = snapshot(0);
  emit(g);
  g = emptyGroup("start");
  trySend(0);
  g.snap = snapshot(0);
  emit(g);
  g = emptyGroup("");

  let guard = 0;
  while (frames.length < S.frames && guard++ < 10_000) {
    const tq = q.length ? q[0].t : Infinity;
    const tr = rtoAt ?? Infinity;
    const tp = persistAt ?? Infinity;
    const t = Math.min(tq, tr, tp);
    if (t === Infinity) break;
    let ev: Ev | null = null;
    let key: string;
    let silent = false;
    if (tr === t && tr < tq) key = `rto@${t}`;
    else if (tp === t && tp < tq) key = `persist@${t}`;
    else {
      ev = q.shift()!;
      if (ev.k === "data") {
        // 받는 쪽 사건은 단계로 세지 않는다. 받는 쪽 그림은 다음 보내는 쪽 사건의 스냅숏에 담긴다
        onData(ev);
        continue;
      }
      if (ev.k === "app") {
        key = `app@${t}`;
        silent = ev.silent;
      } else key = ev.key;
    }
    if (g.key !== key) {
      // 묶음이 바뀌면 앞 묶음을 단계로 낸다. 조용한 묶음(눈에 띄지 않는 앱 읽기)은 다음 묶음에 메모를 넘긴다
      const carry = g.silent ? g.notes : [];
      if (g.snap && !g.silent) {
        emit(g);
        if (frames.length >= S.frames) break;
      }
      g = emptyGroup(key, silent, [...carry]);
    }
    if (ev === null) {
      if (key.startsWith("rto")) onRto(t);
      else onPersist(t);
    } else if (ev.k === "app") onApp(ev);
    else onAck(ev);
    g.notes.push(...recvNotes);
    recvNotes = [];
    g.snap = snapshot(t);
  }
  if (g.snap && !g.silent && frames.length < S.frames) emit(g);

  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1].state;
    const b = frames[i].state;
    const ch: string[] = [];
    for (const k of [
      "cwnd",
      "ssthresh",
      "rwnd",
      "window",
      "flight",
      "dupAcks",
      "rto",
      "persist",
    ] as const)
      if (a[k] !== b[k]) ch.push(k);
    b.changed = ch;
  }
  return frames;
}

// ---------- 설명 ----------

/** 끝소리: 숫자는 0, 1, 3, 6, 7, 8 과 10 의 배수가 받침이 있고(영 일 삼 육 칠 팔 십), 1, 7, 8 은 ㄹ 받침이다 */
function batchim(word: string): "none" | "rieul" | "other" {
  const last = word.trim().slice(-1);
  if (/[0-9]/.test(last)) {
    if ("2459".includes(last)) return "none";
    return "178".includes(last) ? "rieul" : "other";
  }
  const code = last.charCodeAt(0) - 0xac00;
  if (code >= 0 && code < 11172) {
    const jong = code % 28;
    return jong === 0 ? "none" : jong === 8 ? "rieul" : "other";
  }
  return "none"; // ms, cwnd 같은 영문은 모음으로 읽는다(밀리초, 씨윈드)
}

type Pair = "을/를" | "이/가" | "은/는" | "으로/로" | "과/와";
/** 숫자와 영문 뒤에는 띄어서, 한글 뒤에는 붙여서 조사를 단다 */
export function josa(word: string | number, pair: Pair): string {
  const w = String(word);
  const b = batchim(w);
  const [withB, without] = pair.split("/");
  const p = pair === "으로/로" ? (b === "other" ? withB : without) : b === "none" ? without : withB;
  return /[가-힣]$/.test(w) ? `${w}${p}` : `${w} ${p}`;
}

function list(xs: number[], locale: Locale): string {
  if (xs.length > 2 && xs.every((x, i) => i === 0 || x === xs[i - 1] + 1))
    return locale === "ko" ? `${xs[0]} ~ ${xs[xs.length - 1]}` : `${xs[0]} to ${xs[xs.length - 1]}`;
  if (locale === "ko" || xs.length === 1) return xs.join(", ");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

export const dur = (ms: number, locale: Locale) =>
  ms >= 1000 ? `${ms / 1000}${locale === "ko" ? "초" : " s"}` : `${ms} ms`;
/** 한글로 끝나면 붙이고(2초입니다), 숫자와 영문 뒤에는 띄운다(4 입니다) */
const ida = (w: string | number) =>
  /[\uac00-\ud7a3]$/.test(String(w)) ? `${w}입니다` : `${w} 입니다`;
const KO_ORD = [
  "",
  "첫째",
  "둘째",
  "셋째",
  "넷째",
  "다섯째",
  "여섯째",
  "일곱째",
  "여덟째",
  "아홉째",
  "열째",
];
const ord = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
const plural = (n: number, word: string) => (n === 1 ? word : `${word}s`);

const INTRO: Record<TcpScenario, Record<Locale, string>> = {
  flow: {
    ko: "받는 쪽 버퍼는 조각 4개 크기이고, 받는 앱은 처음에 조각 하나만 읽은 뒤 한동안 읽지 않습니다. cwnd 는 10 으로 묶어 두어 이 장면에서는 받는 창만 보내는 양을 정합니다. 연결을 맺을 때 받는 쪽이 알린 창은 4 입니다.",
    en: "The receive buffer holds 4 segments, and the receiving app reads one segment and then stops reading for a while. cwnd is pinned at 10, so in this scene only the receive window limits the sender. The receiver advertised a window of 4 during the handshake.",
  },
  slowstart: {
    ko: "cwnd 는 2 에서 시작하고 받는 창은 64 로 넉넉합니다. ssthresh 는 처음에 아주 크게 두라고 권하지만, 이 장면은 앞선 손실로 ssthresh 가 8 로 내려가 있다고 둡니다. 단계 하나가 RTT 하나입니다.",
    en: "cwnd starts at 2 and the receive window is a generous 64. ssthresh is normally set arbitrarily high at first, but this scene assumes an earlier loss left it at 8. Each step is one RTT.",
  },
  fastrecovery: {
    ko: "cwnd 8, ssthresh 5 로 혼잡 회피 중인 연결입니다. 조각 1 ~ 8 을 보내는데 3 이 가는 길에 사라집니다. 받는 쪽은 차례를 건너 온 조각마다 바로 중복 ACK 를 보냅니다. 규칙은 RFC 5681 의 빠른 재전송과 빠른 회복, 곧 Reno 방식이고, 손실이 하나뿐이라 RFC 6582 의 NewReno 도 똑같이 움직입니다.",
    en: "This connection is in congestion avoidance with cwnd 8 and ssthresh 5. It sends segments 1 to 8, and segment 3 is lost on the way. The receiver sends an immediate duplicate ACK for every out-of-order segment. The rules are RFC 5681's fast retransmit and fast recovery (Reno); with a single loss NewReno (RFC 6582) behaves the same.",
  },
  timeout: {
    ko: "cwnd 4, ssthresh 는 아주 큰 값 64 입니다. RTT 100 ms 를 이미 재 두어 SRTT 100 ms, RTTVAR 25 ms 이고, RTO 는 100 + 4 x 25 = 200 ms 를 1초로 올린 값입니다. 2.5초 동안 선이 끊겨 그동안 보낸 조각은 모두 사라집니다.",
    en: "cwnd is 4 and ssthresh is a very large 64. An RTT of 100 ms has already been measured, so SRTT is 100 ms and RTTVAR 25 ms, and the RTO is 100 + 4 x 25 = 200 ms rounded up to 1 second. The link is down for 2.5 seconds, and everything sent in that time is lost.",
  },
};

function ackSummary(acks: Extract<Note, { k: "ackNew" }>[], locale: Locale): string[] {
  if (acks.length === 0) return [];
  const ko = locale === "ko";
  const nums = list(
    acks.map((a) => a.ack),
    locale,
  );
  const out = [
    ko
      ? `${josa(`ACK ${nums}`, "이/가")} 돌아옵니다.`
      : `${plural(acks.length, "ACK")} ${nums} ${acks.length === 1 ? "comes" : "come"} back.`,
  ];
  if (acks[0].phase === "fixed") {
    const wins = acks.map((a) => a.win).join(", ");
    out.push(
      ko
        ? `받는 쪽이 알린 창은 ${acks.length > 1 ? "차례로 " : ""}${wins} 입니다.`
        : `The receiver advertises ${acks.length > 1 ? `windows of ${wins} in turn` : `a window of ${wins}`}.`,
    );
    return out;
  }
  const ss = acks.filter((a) => a.phase === "ss");
  const ca = acks.filter((a) => a.phase === "ca");
  if (ss.length) {
    const c0 = ss[0].cwnd0;
    const c1 = ss[ss.length - 1].cwnd1;
    out.push(
      ko
        ? `느린 시작이라 ACK 하나마다 cwnd 가 1 늘어 ${c0} 에서 ${josa(c1, "이/가")} 됩니다.`
        : `In slow start each ACK adds 1 to cwnd, taking it from ${c0} to ${c1}.`,
    );
  }
  if (ca.length) {
    const c0 = ca[0].cwnd0;
    const c1 = ca[ca.length - 1].cwnd1;
    out.push(
      ko
        ? `혼잡 회피에서는 확인된 조각이 cwnd 만큼 쌓여야 1 늘어${c1 > c0 ? `, 이번 RTT 에 ${c0} 에서 ${josa(c1, "이/가")} 됩니다.` : ` cwnd 는 아직 ${c1} 입니다.`}`
        : `In congestion avoidance cwnd grows by 1 only after a full cwnd of segments is acknowledged, ${c1 > c0 ? `so this RTT takes it from ${c0} to ${c1}.` : `so it is still ${c1}.`}`,
    );
  }
  return out;
}

function sentence(n: Note, locale: Locale, st: TcpState): string {
  const ko = locale === "ko";
  switch (n.k) {
    case "ackNew":
    case "karn":
      return "";
    case "filled":
      return ko
        ? `그 사이 받는 쪽에는 다시 보낸 조각 ${josa(n.seg, "이/가")} 도착해 빈자리가 메워지고 ${n.upTo} 까지 차례가 맞았습니다. 그 ACK 는 아직 오는 중입니다.`
        : `Meanwhile the retransmitted segment ${n.seg} has reached the receiver and filled the hole, so everything up to ${n.upTo} is in order. Its ACK is still on the way.`;
    case "dup":
      return ko
        ? `다시 ${josa(`ACK ${n.ack}`, "이/가")} 옵니다. ${KO_ORD[n.nth]} 중복 ACK 입니다.`
        : `ACK ${n.ack} arrives again: the ${ord(n.nth)} duplicate ACK.`;
    case "limited":
      return ko
        ? `첫째와 둘째 중복 ACK 에는 cwnd 를 그대로 두고 새 조각을 하나씩 보낼 수 있어(한정 전송, RFC 3042) ${josa(n.seg, "을/를")} 보냅니다.`
        : `On the first and second duplicate ACKs the sender may send one new segment each without touching cwnd (limited transmit, RFC 3042), so it sends ${n.seg}.`;
    case "fastRetransmit":
      return ko
        ? `중복 ACK 가 셋이 되자 타이머를 기다리지 않고 조각 ${josa(n.seg, "을/를")} 다시 보냅니다(빠른 재전송). ssthresh 는 ${n.lt ? `한정 전송분 ${n.lt}개를 뺀 ` : ""}날아가던 양 ${n.flight} 의 반인 ${n.ssthresh}, cwnd 는 ssthresh + 3 = ${n.cwnd} 입니다. 3 은 받는 쪽 버퍼에 들어가 선을 떠난 조각 셋만큼 창을 부풀린 몫입니다.`
        : `With three duplicate ACKs the sender retransmits segment ${n.seg} without waiting for the timer (fast retransmit). ssthresh becomes half of the ${n.flight} segments in flight${n.lt ? ` (not counting the ${n.lt} limited-transmit segments)` : ""}, ${n.ssthresh}, and cwnd becomes ssthresh + 3 = ${n.cwnd}: the window is inflated by the three segments that have left the network into the receiver's buffer.`;
    case "inflate":
      return ko
        ? `중복 ACK 가 하나 올 때마다 cwnd 를 1 늘려 ${josa(n.cwnd, "이/가")} 됩니다. ${n.canSend ? `확인 안 된 조각 ${n.outstanding}개보다 커져 새 조각을 보낼 수 있습니다.` : `확인 안 된 조각이 ${n.outstanding}개라 아직 새 조각은 보내지 못합니다.`}`
        : `Each further duplicate ACK adds 1 to cwnd, now ${n.cwnd}. ${n.canSend ? `That is more than the ${n.outstanding} unacknowledged segments, so a new segment can go out.` : `With ${n.outstanding} segments still unacknowledged, nothing new can be sent yet.`}`;
    case "recovered":
      return ko
        ? `다시 보낸 조각이 도착해 ${josa(`ACK ${n.ack}`, "이/가")} 그 사이 조각까지 한꺼번에 확인합니다. 빠른 회복을 끝내며 cwnd 를 ssthresh 인 ${josa(n.cwnd, "으로/로")} 줄입니다.`
        : `The retransmission has arrived, and ACK ${n.ack} covers everything in between at once. Fast recovery ends and cwnd is deflated to ssthresh, ${n.cwnd}.`;
    case "zero":
      return ko
        ? `받는 창이 0 이라 더 보낼 수 없습니다. 보내는 쪽은 창 탐색 타이머를 RTO 와 같은 ${josa(dur(n.persist, locale), "으로/로")} 겁니다.`
        : `The receive window is 0, so nothing more can be sent. The sender arms the persist timer for one RTO, ${dur(n.persist, locale)}.`;
    case "probe":
      return ko
        ? `창 탐색 타이머가 끝나 조각 ${n.seg} 의 1바이트로 창을 두드립니다. 다음 탐색 간격은 두 배인 ${ida(dur(n.next, locale))}.`
        : `The persist timer fires and the sender probes the window with 1 byte of segment ${n.seg}. The next probe interval doubles to ${dur(n.next, locale)}.`;
    case "probeReply":
      return ko
        ? `받는 쪽 버퍼가 아직 차 있어 그 바이트는 받지 않고, 다음 번호 ${josa(n.ack, "과/와")} 창 ${josa(n.win, "을/를")} 다시 알립니다.`
        : `The receive buffer is still full, so the receiver drops that byte and again advertises next number ${n.ack} with a window of ${n.win}.`;
    case "appRead":
      if (n.silent)
        return ko
          ? `그 사이 받는 앱이 조각 ${n.n}개를 가져가 마지막 창은 ${st.acks[st.acks.length - 1]?.win ?? n.free} 에 머뭅니다.`
          : `Meanwhile the receiving app took ${n.n} ${plural(n.n, "segment")}, so the last window stays at ${st.acks[st.acks.length - 1]?.win ?? n.free}.`;
      return n.update
        ? ko
          ? `받는 앱이 조각 ${n.n}개를 읽어 버퍼에 ${n.free}칸이 비었습니다. 닫혀 있던 창이 충분히 열렸으므로 받는 쪽이 먼저 창 갱신 ACK 를 보냅니다.`
          : `The receiving app reads ${n.n} segments, freeing ${n.free} slots. The closed window has opened far enough, so the receiver sends a window update on its own.`
        : ko
          ? `받는 앱이 조각 ${n.n}개를 읽습니다.`
          : `The receiving app reads ${n.n} ${plural(n.n, "segment")}.`;
    case "update":
      return ko
        ? `창 갱신이 도착해 받는 창이 ${josa(n.win, "이/가")} 되고 창 탐색 타이머가 멈춥니다.`
        : `The window update arrives: the receive window is ${n.win} and the persist timer stops.`;
    case "timeout":
      return ko
        ? `RTO 가 끝나도 ACK 가 없어 타임아웃입니다. ${n.first ? `ssthresh 를 날아가던 양의 반인 ${josa(n.ssthresh, "으로/로")} 줄이고, ` : `이 조각은 이미 타이머로 다시 보낸 적이 있어 ssthresh 는 ${n.ssthresh} 그대로 두고, `}cwnd 는 1 로 내린 뒤 조각 ${josa(n.seg, "을/를")} 다시 보냅니다. RTO 는 두 배인 ${ida(dur(n.rto, locale))}.${n.lost ? " 선이 아직 끊겨 있어 이 조각도 사라집니다." : ""}`
        : `The RTO expires with no ACK: a timeout. ${n.first ? `ssthresh drops to half of what was in flight, ${n.ssthresh}, ` : `This segment was already retransmitted by the timer, so ssthresh stays at ${n.ssthresh}, `}cwnd falls to 1 and segment ${n.seg} is retransmitted. The RTO doubles to ${dur(n.rto, locale)}.${n.lost ? " The link is still down, so this copy is lost too." : ""}`;
    case "rtt":
      return ko
        ? `${josa(`ACK ${n.seg + 1}`, "은/는")} 다시 보낸 적 없는 조각 ${n.seg} 의 ACK 라 RTT ${josa(`${n.sample} ms`, "을/를")} 잽니다. RTO 를 다시 셈해 ${josa(dur(n.rto, locale), "으로/로")} 돌아옵니다.`
        : `ACK ${n.seg + 1} is for segment ${n.seg}, which was never retransmitted, so it yields an RTT sample of ${n.sample} ms. The RTO is recomputed and collapses back to ${dur(n.rto, locale)}.`;
  }
}

const EXTRA: Record<Locale, Partial<Record<TcpScenario, string>>> = {
  ko: {
    flow: "cwnd 는 10 이지만 받는 창이 4 라 넷만 보냅니다.",
    fastrecovery: "조각 3 은 가는 길에 사라집니다.",
    timeout: "선이 끊겨 넷 모두 사라집니다.",
  },
  en: {
    flow: "cwnd is 10, but the receive window is 4, so only four go out.",
    fastrecovery: "Segment 3 is lost on the way.",
    timeout: "The link is down, so all four are lost.",
  },
};

function caption(scenario: TcpScenario, i: number, st: TcpState, notes: Note[], locale: Locale) {
  if (i === 0) return INTRO[scenario][locale];
  const ko = locale === "ko";
  const parts: string[] = [];
  const acks = notes.filter((n): n is Extract<Note, { k: "ackNew" }> => n.k === "ackNew");
  parts.push(...ackSummary(acks, locale));
  if (st.chips.includes("ssthreshReached"))
    parts.push(
      ko
        ? `cwnd 가 ssthresh ${st.ssthresh} 에 닿았으므로 다음부터는 혼잡 회피로 RTT 마다 1 씩만 늘립니다.`
        : `cwnd has reached ssthresh ${st.ssthresh}, so from now on congestion avoidance adds only 1 per RTT.`,
    );
  const karn = notes
    .filter((n): n is Extract<Note, { k: "karn" }> => n.k === "karn")
    .map((n) => n.seg);
  const sampled = notes.some((n) => n.k === "rtt");
  if (karn.length)
    parts.push(
      ko
        ? `다시 보낸 조각 ${list(karn, locale)} 의 ACK 로는 RTT 를 재지 않습니다(Karn).${sampled ? "" : ` RTO 는 늘어난 ${dur(st.rto, locale)} 그대로입니다.`}`
        : `No RTT sample is taken from the ACK of retransmitted ${plural(karn.length, "segment")} ${list(karn, locale)} (Karn's algorithm)${sampled ? "." : `, so the backed-off RTO of ${dur(st.rto, locale)} stays.`}`,
    );
  for (const n of notes) if (n.k !== "zero") parts.push(sentence(n, locale, st));
  // 보낸 조각: 빠른 재전송과 타임아웃이 이미 말한 조각, 탐색, 한정 전송은 빼고 한 문장으로
  const said = new Set(
    notes.flatMap((n) => (n.k === "fastRetransmit" || n.k === "timeout" ? [n.seg] : [])),
  );
  const fresh = st.sent.filter((s) => !s.probe && !s.limited && !s.rtx).map((s) => s.n);
  const again = st.sent.filter((s) => s.rtx && !said.has(s.n)).map((s) => s.n);
  if (again.length)
    parts.push(
      ko
        ? `잃었던 조각 ${josa(list(again, locale), "을/를")} ${again.length > 1 ? "차례로 " : ""}다시 보냅니다.`
        : `It resends the lost ${plural(again.length, "segment")} ${list(again, locale)}${again.length > 1 ? " in order" : ""}.`,
    );
  if (fresh.length)
    parts.push(
      ko
        ? `${again.length ? "이어서 새 " : ""}조각 ${josa(list(fresh, locale), "을/를")} 보냅니다.`
        : `${again.length ? "Then it" : "It"} sends ${again.length ? "new " : ""}${plural(fresh.length, "segment")} ${list(fresh, locale)}.`,
    );
  for (const n of notes) if (n.k === "zero") parts.push(sentence(n, locale, st));
  if (i === 1 && EXTRA[locale][scenario]) parts.push(EXTRA[locale][scenario]!);
  return parts.filter(Boolean).join(" ");
}

export function tcpFrames(scenario: TcpScenario, locale: Locale): Frame<TcpState>[] {
  return simulate(scenario).map(({ state, notes }, i) => ({
    state,
    caption: caption(scenario, i, state, notes, locale),
  }));
}

const segToken: Record<SegMark, string> = {
  acked: "a",
  flight: "f",
  lost: "x",
  rtx: "r",
  rtxLost: "R",
  resend: "s",
  usable: "u",
  blocked: ".",
};
const recvToken: Record<RecvMark, string> = {
  read: "r",
  held: "h",
  ooo: "o",
  hole: "_",
  none: ".",
};

/** SVG aria-label 과 테스트가 쓰는 한 줄 상태 */
export function stateLine(s: TcpState): string {
  const acks = s.acks
    .map(
      (a) =>
        `${a.ack}w${a.win}${a.dup > 0 ? `d${a.dup}` : a.dup < 0 ? (a.probeReply ? "p" : "u") : ""}`,
    )
    .join(" ");
  const sent = s.sent
    .map(
      (x) => `${x.n}${x.probe ? "p" : x.rtx ? "r" : ""}${x.limited ? "l" : ""}${x.lost ? "x" : ""}`,
    )
    .join(" ");
  const timer = s.persist !== null ? ` persist ${s.persist}` : "";
  const buf = s.bufCap !== null ? ` buf [${s.buffer.join(" ")}]/${s.bufCap}` : "";
  return (
    `${s.scenario} t${s.t} ${s.chips.join("+") || "-"}; una ${s.una} nxt ${s.nxt}; ` +
    `cwnd ${s.cwnd} ssthresh ${s.ssthresh} rwnd ${s.rwnd} flight ${s.flight} dup ${s.dupAcks} rto ${s.rto}${timer}; ` +
    `acks [${acks}] sent [${sent}]; send ${s.base}:${s.segs.map((m) => segToken[m]).join("")} recv ${s.recv.map((m) => recvToken[m]).join("")}${buf}`
  );
}
