// TCP 흐름 제어와 혼잡 제어 장면 배치 (NET-014, ADR-0008). 위에서 아래로 사건 줄(시각, 칩), 보내는 쪽 상자(조각 띠, 보낼 수 있는 창 괄호와
// 식, 범례), 선 상자(이번 단계에 보낸 조각, 돌아온 ACK), 받는 쪽 상자(같은 열의 받은 조각 띠, 흐름 제어면 받는 버퍼 줄, 범례),
// 그래프 상자(단계마다 cwnd, ssthresh, rwnd), 값 띠. 높이는 시나리오와 배치로만 정해져 단계를 넘겨도 장면이 흔들리지 않는다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import {
  BIG,
  COLS,
  SETUPS,
  dur,
  simulate,
  type Chip,
  type SegMark,
  type SentView,
  type AckView,
  type TcpScenario,
  type TcpState,
} from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const pktW = (label: string) => Math.ceil(textW(label, 12)) + 10;
export const CHIP_H = 20;
export const PKT_H = 20;
export const CELL_H = 28;
export const LEGEND_BOX = 10;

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
  /** 사건 줄의 글자 기준선, 칩 위쪽 y, 칩 시작 x */
  timeY: number;
  chipY: number;
  chipX: number;
  sender: Box;
  senderTitle: { x: number; y: number };
  cellX: (col: number) => number;
  cellW: number;
  sendY: number;
  bracketY: number;
  windowY: number;
  senderLegendY: number;
  wire: Box;
  wireLabelX: number;
  pktX: number;
  dataY: number;
  ackY: number;
  receiver: Box;
  receiverTitle: { x: number; y: number };
  recvY: number;
  /** 흐름 제어 시나리오의 받는 버퍼 줄 (아니면 null) */
  bufY: number | null;
  slotX: (k: number) => number;
  bufTextX: number;
  receiverLegendY: number;
  chart: Box;
  plot: Box;
  yMax: number;
  frameCount: number;
  values: Box;
  valueRows: number;
}

export const TF_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    sender: string;
    receiver: string;
    sent: string;
    acks: string;
    none: string;
    buffer: string;
    appRead: string;
    free: string;
    window: (s: Pick<TcpState, "window" | "cwnd" | "rwnd">) => string;
    perStep: string;
    chip: Record<Chip, string>;
    sendLegend: { cls: string; label: string }[];
    recvLegend: { cls: string; label: string }[];
    value: {
      cwnd: string;
      ssthresh: string;
      rwnd: string;
      flight: string;
      dup: string;
      rto: string;
      persist: string;
    };
  }
> = {
  ko: {
    heading:
      "TCP 흐름 제어와 혼잡 제어: 받는 창, 느린 시작, 빠른 회복, 타임아웃에서 cwnd, ssthresh, rwnd 가 바뀌는 모습",
    sender: "보내는 쪽",
    receiver: "받는 쪽",
    sent: "보냄",
    acks: "ACK",
    none: "없음",
    buffer: "버퍼",
    appRead: "앱이 가져감",
    free: "빈칸",
    window: (s) => `창 ${s.window} = min(cwnd ${s.cwnd}, rwnd ${s.rwnd})`,
    perStep: "단계마다",
    chip: {
      slowStart: "느린 시작",
      ssthreshReached: "ssthresh 도달",
      congAvoid: "혼잡 회피",
      dupAck: "중복 ACK",
      limited: "한정 전송",
      fastRetransmit: "빠른 재전송",
      inflate: "창 부풀리기",
      recovered: "빠른 회복 끝",
      zeroWindow: "창 0",
      probe: "창 탐색",
      windowUpdate: "창 갱신",
      timeout: "타임아웃",
      rttSample: "RTT 표본",
    },
    sendLegend: [
      { cls: "stage-byte stage-byte--acked", label: "확인됨" },
      { cls: "stage-byte stage-byte--sent", label: "보냄" },
      { cls: "stage-pkt stage-pkt--lost", label: "잃음" },
      { cls: "stage-pkt stage-pkt--retransmit", label: "다시 보냄" },
      { cls: "stage-byte stage-byte--empty", label: "보낼 수 있음" },
    ],
    recvLegend: [
      { cls: "stage-byte stage-byte--delivered", label: "앱에 넘김" },
      { cls: "stage-byte stage-byte--held", label: "버퍼에 있음" },
      { cls: "stage-byte stage-byte--empty", label: "빈자리" },
    ],
    value: {
      cwnd: "cwnd",
      ssthresh: "ssthresh",
      rwnd: "rwnd",
      flight: "날아가는 양",
      dup: "중복 ACK",
      rto: "RTO",
      persist: "탐색 간격",
    },
  },
  en: {
    heading:
      "TCP flow and congestion control: cwnd, ssthresh and rwnd through the receive window, slow start, fast recovery and a timeout",
    sender: "sender",
    receiver: "receiver",
    sent: "sent",
    acks: "ACKs",
    none: "none",
    buffer: "buffer",
    appRead: "app read",
    free: "free",
    window: (s) => `window ${s.window} = min(cwnd ${s.cwnd}, rwnd ${s.rwnd})`,
    perStep: "per step",
    chip: {
      slowStart: "slow start",
      ssthreshReached: "ssthresh reached",
      congAvoid: "congestion avoidance",
      dupAck: "duplicate ACK",
      limited: "limited transmit",
      fastRetransmit: "fast retransmit",
      inflate: "inflate",
      recovered: "recovery done",
      zeroWindow: "zero window",
      probe: "window probe",
      windowUpdate: "window update",
      timeout: "timeout",
      rttSample: "RTT sample",
    },
    sendLegend: [
      { cls: "stage-byte stage-byte--acked", label: "acked" },
      { cls: "stage-byte stage-byte--sent", label: "in flight" },
      { cls: "stage-pkt stage-pkt--lost", label: "lost" },
      { cls: "stage-pkt stage-pkt--retransmit", label: "resent" },
      { cls: "stage-byte stage-byte--empty", label: "may send" },
    ],
    recvLegend: [
      { cls: "stage-byte stage-byte--delivered", label: "delivered" },
      { cls: "stage-byte stage-byte--held", label: "buffered" },
      { cls: "stage-byte stage-byte--empty", label: "hole" },
    ],
    value: {
      cwnd: "cwnd",
      ssthresh: "ssthresh",
      rwnd: "rwnd",
      flight: "in flight",
      dup: "dup ACKs",
      rto: "RTO",
      persist: "probe gap",
    },
  },
};

/** 칩 색: 진행(accent), 도달과 끝(success), 기다림(warning), 손실과 멈춤(danger). 글자는 모두 흰색 (DESIGN 17.4) */
export const CHIP_CLASS: Record<Chip, string> = {
  slowStart: "stage-iso-chip--active",
  congAvoid: "stage-iso-chip--active",
  limited: "stage-iso-chip--active",
  inflate: "stage-iso-chip--active",
  rttSample: "stage-iso-chip--active",
  ssthreshReached: "stage-iso-chip--committed",
  recovered: "stage-iso-chip--committed",
  windowUpdate: "stage-iso-chip--committed",
  dupAck: "stage-iso-chip--waiting",
  probe: "stage-iso-chip--waiting",
  fastRetransmit: "stage-iso-chip--error",
  zeroWindow: "stage-iso-chip--error",
  timeout: "stage-iso-chip--error",
};

/** 시나리오의 그래프 높이: 모든 단계의 cwnd, ssthresh, rwnd 가운데 "아주 큰 값"이 아닌 최댓값보다 큰 4 의 배수 */
export function chartMax(scenario: TcpScenario): number {
  let m = 0;
  for (const { state } of simulate(scenario))
    for (const v of [state.cwnd, state.ssthresh, state.rwnd]) if (v < BIG) m = Math.max(m, v);
  return Math.ceil((m + 1) / 4) * 4;
}

export function geometry(scenario: TcpScenario, narrow: boolean, locale: Locale): Geometry {
  void locale;
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const cellW = narrow ? 21 : 30;
  const pitch = narrow ? 23 : 34;
  const x0 = narrow ? 8 + (bw - (COLS * pitch - (pitch - cellW))) / 2 : 80;
  const cellX = (col: number) => x0 + col * pitch;
  const flow = SETUPS[scenario].bufCap !== null;

  const timeY = 8 + 15;
  const chipY = 8;
  const top = 8 + CHIP_H + 8;

  // 보내는 쪽
  const sendY = top + (narrow ? 24 : 10);
  const bracketY = sendY + CELL_H + 6;
  const windowY = bracketY + 16;
  const senderLegendY = windowY + 20;
  const sender = { x: 8, y: top, w: bw, h: senderLegendY + 8 - top };
  const senderTitle = narrow ? { x: 18, y: top + 16 } : { x: 18, y: sendY + 19 };

  // 선
  const wireTop = sender.y + sender.h + 8;
  const dataY = wireTop + 8;
  const ackY = dataY + PKT_H + 8;
  const wire = { x: 8, y: wireTop, w: bw, h: ackY + PKT_H + 8 - wireTop };

  // 받는 쪽
  const recvTop = wire.y + wire.h + 8;
  const recvY = recvTop + (narrow ? 24 : 10);
  const bufY = flow ? recvY + CELL_H + 8 : null;
  const receiverLegendY = (bufY ?? recvY) + CELL_H + 18;
  const receiver = { x: 8, y: recvTop, w: bw, h: receiverLegendY + 8 - recvTop };
  const receiverTitle = narrow ? { x: 18, y: recvTop + 16 } : { x: 18, y: recvY + 19 };
  const slotX0 = narrow ? 64 : x0;
  const slotX = (k: number) => slotX0 + k * pitch;
  const bufTextX = slotX(3) + cellW + 16;

  // 그래프
  const chartTop = receiver.y + receiver.h + 8;
  const chart = { x: 8, y: chartTop, w: bw, h: 136 };
  const plotX0 = narrow ? 40 : 52;
  const plot = { x: plotX0, y: chartTop + 30, w: w - 24 - plotX0, h: chart.h - 30 - 26 };

  // 값 띠
  const valueRows = narrow ? 2 : 1;
  const values = { x: 8, y: chart.y + chart.h + 8, w: bw, h: 10 + valueRows * 18 };

  return {
    narrow,
    w,
    h: values.y + values.h + 8,
    timeY,
    chipY,
    chipX: 104,
    sender,
    senderTitle,
    cellX,
    cellW,
    sendY,
    bracketY,
    windowY,
    senderLegendY,
    wire,
    wireLabelX: 18,
    pktX: narrow ? 56 : 80,
    dataY,
    ackY,
    receiver,
    receiverTitle,
    recvY,
    bufY,
    slotX,
    bufTextX,
    receiverLegendY,
    chart,
    plot,
    yMax: chartMax(scenario),
    frameCount: SETUPS[scenario].frames,
    values,
    valueRows,
  };
}

export const timeLabel = (s: Pick<TcpState, "t">) => `t = ${s.t} ms`;

/** 사건 칩의 x 자리 (칩 사이 6) */
export function chipPlaces(s: Pick<TcpState, "chips">, g: Geometry, locale: Locale) {
  let x = g.chipX;
  return s.chips.map((c) => {
    const label = TF_SCENE_TEXT[locale].chip[c];
    const at = { chip: c, label, x, w: chipW(label), cls: CHIP_CLASS[c] };
    x += at.w + 6;
    return at;
  });
}

/** 띠 칸의 모양: 칸 상자 class(없으면 상자 없음)와 글자 class */
export function segClass(m: SegMark): { rect: string | null; text: string } {
  switch (m) {
    case "acked":
      return { rect: "stage-byte stage-byte--acked", text: "stage-pkt-label" };
    case "flight":
      return { rect: "stage-byte stage-byte--sent", text: "stage-pkt-label" };
    case "lost":
    case "resend":
      return { rect: "stage-pkt stage-pkt--lost", text: "stage-pkt-label" };
    case "rtx":
      return { rect: "stage-pkt stage-pkt--retransmit", text: "stage-pkt-label" };
    case "rtxLost":
      return { rect: "stage-pkt stage-pkt--lost stage-tf-rtx", text: "stage-pkt-label" };
    case "usable":
      return { rect: "stage-byte stage-byte--empty", text: "stage-byte-seq" };
    case "blocked":
      return { rect: null, text: "stage-byte-seq" };
  }
}

/** 보낼 수 있는 창 괄호: [x0, x1]. 창이 0 이면 una 칸 왼쪽 끝 한 점 */
export function bracket(s: TcpState, g: Geometry): { x0: number; x1: number } {
  const first = s.una - s.base;
  const last = Math.min(COLS - 1, s.una + s.window - 1 - s.base);
  const x0 = g.cellX(Math.min(first, COLS - 1));
  return s.window === 0 ? { x0, x1: x0 } : { x0, x1: g.cellX(last) + g.cellW };
}

/** 창 식 글자의 x: 괄호 왼쪽 끝에서 시작하되 상자 오른쪽을 넘지 않게 */
export function windowLabelX(s: TcpState, g: Geometry, locale: Locale): number {
  const label = TF_SCENE_TEXT[locale].window(s);
  return Math.max(
    g.sender.x + 10,
    Math.min(bracket(s, g).x0, g.sender.x + g.sender.w - 10 - textW(label, 11)),
  );
}

export const pktLabel = (p: SentView) => (p.probe ? `${p.n} 1B` : String(p.n));
export const pktClass = (p: SentView) =>
  p.lost
    ? `stage-pkt stage-pkt--lost${p.rtx ? " stage-tf-rtx" : ""}`
    : p.rtx
      ? "stage-pkt stage-pkt--retransmit"
      : "stage-pkt";
export const ackLabel = (a: AckView, scenario: TcpScenario) =>
  SETUPS[scenario].bufCap !== null ? `${a.ack} w${a.win}` : String(a.ack);

/** 선 상자 한 줄의 조각 x 자리 (조각 사이 4) */
export function rowPlaces(labels: string[], g: Geometry) {
  let x = g.pktX;
  return labels.map((label) => {
    const at = { x, w: pktW(label) };
    x += at.w + 4;
    return at;
  });
}

/** 범례의 x 자리: 네모, 4, 글자, 칸 사이 12 */
export function legendPlaces(items: { label: string }[], x0: number) {
  let x = x0;
  return items.map((it) => {
    const at = { box: x, text: x + LEGEND_BOX + 4, end: x + LEGEND_BOX + 4 + textW(it.label, 11) };
    x = at.end + 12;
    return at;
  });
}

export interface ValueField {
  key: "cwnd" | "ssthresh" | "rwnd" | "flight" | "dupAcks" | "rto" | "persist";
  label: string;
  value: string;
}

export function valueFields(s: TcpState, locale: Locale): ValueField[] {
  const t = TF_SCENE_TEXT[locale].value;
  const out: ValueField[] = [
    { key: "cwnd", label: t.cwnd, value: String(s.cwnd) },
    { key: "ssthresh", label: t.ssthresh, value: String(s.ssthresh) },
    { key: "rwnd", label: t.rwnd, value: String(s.rwnd) },
    { key: "flight", label: t.flight, value: String(s.flight) },
    { key: "dupAcks", label: t.dup, value: String(s.dupAcks) },
    { key: "rto", label: t.rto, value: dur(s.rto, locale) },
  ];
  if (s.bufCap !== null)
    out.push({
      key: "persist",
      label: t.persist,
      value: s.persist === null ? "-" : dur(s.persist, locale),
    });
  return out;
}

/** 값 띠의 자리: 이름 뒤 8 띄워 값, 칸 사이 16. 좁으면 앞 절반이 첫 줄 */
export function valuePlaces(fields: ValueField[], g: Geometry) {
  const perRow = g.valueRows === 1 ? fields.length : Math.ceil(fields.length / 2);
  let x = 0;
  return fields.map((f, i) => {
    const row = Math.floor(i / perRow);
    if (i % perRow === 0) x = g.values.x + 12;
    const lx = x;
    const vx = lx + textW(f.label, 11) + 8;
    const vw = textW(f.value, g.narrow ? 11 : 12);
    x = vx + vw + 16;
    return { lx, vx, vw, end: vx + vw, y: g.values.y + 18 + row * 18 };
  });
}

/** 그래프 점 자리 (단계 i, 값 v). 아주 큰 값은 null */
export function plotPoint(g: Geometry, i: number, v: number): { x: number; y: number } | null {
  if (v >= BIG) return null;
  const x = g.plot.x + (g.frameCount === 1 ? 0 : (i * g.plot.w) / (g.frameCount - 1));
  const y = g.plot.y + g.plot.h - (Math.min(v, g.yMax) * g.plot.h) / g.yMax;
  return { x, y };
}

/** 이어진 점끼리 꺾은선 조각으로 (아주 큰 값에서 끊는다) */
export function runs(g: Geometry, values: number[]): string[] {
  const out: string[] = [];
  let cur: string[] = [];
  values.forEach((v, i) => {
    const p = plotPoint(g, i, v);
    if (p) cur.push(`${p.x},${p.y}`);
    else if (cur.length) {
      out.push(cur.join(" "));
      cur = [];
    }
  });
  if (cur.length) out.push(cur.join(" "));
  return out;
}

/** 그래프 범례의 x 자리 (오른쪽 맞춤): 선 14, 4, 글자, 칸 사이 10 */
export function chartLegend(g: Geometry) {
  const items = ["cwnd", "ssthresh", "rwnd"];
  const widths = items.map((l) => 14 + 4 + textW(l, 11));
  let x = g.chart.x + g.chart.w - 10 - widths.reduce((a, b) => a + b, 0) - 10 * (items.length - 1);
  return items.map((label, i) => {
    const at = { label, line: x, text: x + 18, end: x + widths[i] };
    x += widths[i] + 10;
    return at;
  });
}
