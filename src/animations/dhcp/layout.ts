// DHCP 장면 배치 (NET-015, ADR-0008). 위는 세로줄(PC, 서버, 다른 PC)과 아래로 쌓이는 메시지 화살표, 아래는 상자 셋:
// 지금 메시지의 주소와 헤더와 옵션, 클라이언트 상태와 임대 막대, 서버의 임대 기록. 넓은 배치(640)는 메시지 상자를 왼쪽에,
// 나머지를 오른쪽에 두고 좁은 배치(400)는 차례로 쌓는다. 높이는 시나리오로만 정해져 단계를 넘겨도 흔들리지 않는다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import { ANY, MACS, type HostId, type Msg } from "./dhcp";
import {
  OTHER_IP,
  SERVER_IP,
  rowWord,
  type DhcpScenario,
  type DhcpState,
  type Table,
} from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const FIELD_H = 17;
export const ROW_H = 18;
export const MSG_H = 24;
/** 상자 안쪽 여백 */
export const PAD = 8;
/** 화살표 글자와 세로줄 사이 */
export const LABEL_PAD = 6;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SceneText {
  heading: string;
  other: string;
  server: (id: HostId) => string;
  off: string;
  noAddress: string;
  everyone: string;
  noMsg: string;
  arp: string;
  now: (t: number) => string;
  sec: (t: number) => string;
  field: {
    src: string;
    dst: string;
    mac: string;
    requested: string;
    server: string;
    text: string;
    arpFrom: string;
    arpMac: string;
    arpAsk: string;
  };
  client: { ip: string; remembered: string; server: string; end: string };
  none: string;
  table: (owners: string) => string;
  shared: string;
  cols: [string, string, string, string];
}

export const SCENE_TEXT: Record<Locale, SceneText> = {
  ko: {
    heading: "DHCP: PC 와 서버가 주고받는 메시지, 임대 타이머, 서버의 임대 기록",
    other: "다른 PC",
    server: (id) => `서버 ${id}`,
    off: "꺼짐",
    noAddress: "주소 없음",
    everyone: "모두",
    noMsg: "이번 단계에는 메시지가 없습니다",
    arp: "ARP Probe",
    now: (t) => `지금 ${t}초`,
    sec: (t) => `${t}초`,
    field: {
      src: "보낸 곳",
      dst: "받는 곳",
      mac: "받는 MAC",
      requested: "50 요청 주소",
      server: "54 서버",
      text: "56 메시지",
      arpFrom: "보낸 IP",
      arpMac: "보낸 MAC",
      arpAsk: "묻는 IP",
    },
    client: { ip: "주소", remembered: "기억한 주소", server: "빌려준 서버", end: "끝" },
    none: "없음",
    table: (o) => `서버 ${o} 의 임대 기록`,
    shared: "서버 A 와 B 가 나눠 쓰는 임대 기록",
    cols: ["주소", "상태", "누구", "끝나는 때"],
  },
  en: {
    heading:
      "DHCP: messages between a PC and its servers, the lease timers and the servers' lease records",
    other: "other PC",
    server: (id) => `server ${id}`,
    off: "off",
    noAddress: "no address",
    everyone: "everyone",
    noMsg: "No message in this step",
    arp: "ARP Probe",
    now: (t) => `now ${t}s`,
    sec: (t) => `${t}s`,
    field: {
      src: "from",
      dst: "to",
      mac: "to MAC",
      requested: "50 address",
      server: "54 server",
      text: "56 message",
      arpFrom: "sender IP",
      arpMac: "sender MAC",
      arpAsk: "target IP",
    },
    client: { ip: "address", remembered: "remembered", server: "leased from", end: "end" },
    none: "none",
    table: (o) => `lease records of server ${o}`,
    shared: "lease records shared by A and B",
    cols: ["address", "state", "who", "ends"],
  },
};

export const clientName = (sc: DhcpScenario, locale: Locale) =>
  sc === "nak" ? (locale === "ko" ? "노트북" : "laptop") : "PC";

export function hostName(h: HostId, sc: DhcpScenario, locale: Locale): string {
  const t = SCENE_TEXT[locale];
  if (h === "C") return clientName(sc, locale);
  return h === "P" ? t.other : t.server(h);
}

/** 세로줄 이름 아래의 주소 */
export function hostSub(h: HostId, s: DhcpState, locale: Locale): string {
  const t = SCENE_TEXT[locale];
  if (h === "C") return s.client.ip ?? t.noAddress;
  if (h === "P") return OTHER_IP;
  return s.down.includes(h) ? t.off : SERVER_IP[h];
}

/** 화살표 글자 */
export const msgLabel = (m: Msg, locale: Locale) =>
  m.kind === "ARP" ? SCENE_TEXT[locale].arp : m.kind;

/** 메시지 상자 제목 */
export function msgTitle(m: Msg, sc: DhcpScenario, locale: Locale): string {
  const to = m.to === "all" ? SCENE_TEXT[locale].everyone : hostName(m.to, sc, locale);
  const kind = m.kind === "ARP" ? SCENE_TEXT[locale].arp : `DHCP${m.kind}`;
  return `${kind}: ${hostName(m.from, sc, locale)} -> ${to}`;
}

export const EMPTY = "-";

/** 메시지 상자의 줄: [이름, 값]. 없는 값은 "-" */
export function fieldRows(m: Msg, locale: Locale): [string, string][] {
  const f = SCENE_TEXT[locale].field;
  const o = m.options;
  if (m.kind === "ARP")
    return [
      [f.arpMac, MACS[m.from]],
      [f.arpFrom, ANY],
      [f.arpAsk, m.dst],
      [f.mac, m.dstMac],
    ];
  return [
    [f.src, m.src],
    [f.dst, m.dst],
    [f.mac, m.dstMac],
    ["xid", `0x${m.xid.toString(16)}`],
    ["ciaddr", m.ciaddr],
    ["yiaddr", m.yiaddr],
    [f.requested, o.requested ?? EMPTY],
    [f.server, o.server ?? EMPTY],
    ["51, 58, 59", o.lease === undefined ? EMPTY : `${o.lease}, ${o.t1}, ${o.t2}`],
    o.text !== undefined
      ? [f.text, o.text]
      : ["1, 3, 6", o.mask === undefined ? EMPTY : `${o.mask} ${o.router} ${o.dns}`],
  ];
}
export const FIELD_ROWS = 10;

/** 클라이언트 상자의 줄: 바뀜 열쇠, 이름, 값 */
export function clientRows(
  s: DhcpState,
  locale: Locale,
): { key: string; label: string; value: string }[] {
  const t = SCENE_TEXT[locale];
  const c = s.client;
  const rows = [{ key: "ip", label: t.client.ip, value: c.ip ?? t.none }];
  if (s.scenario === "nak")
    rows.push({ key: "remembered", label: t.client.remembered, value: c.remembered ?? t.none });
  rows.push({
    key: "server",
    label: t.client.server,
    value: c.lease ? `${t.server(c.lease.server)}, ${c.lease.serverIp}` : t.none,
  });
  return rows;
}

/** 임대 막대 아래의 세 시각 */
export function timerCells(s: DhcpState, locale: Locale): { key: string; text: string }[] {
  const t = SCENE_TEXT[locale];
  const l = s.client.lease;
  const at = (v: number | undefined) => (v === undefined ? EMPTY : t.sec(v));
  return [
    { key: "t1", text: `T1 ${at(l?.t1)}` },
    { key: "t2", text: `T2 ${at(l?.t2)}` },
    { key: "end", text: `${t.client.end} ${at(l?.end)}` },
  ];
}

/** 임대 기록의 줄: 바뀜 열쇠와 값 */
export function tableRows(
  t: Table,
  sc: DhcpScenario,
  locale: Locale,
): { key: string | null; text: string }[][] {
  return t.rows.map((r) => [
    { key: null, text: r.ip },
    { key: `${r.ip}.state`, text: rowWord(r.state, locale) },
    { key: `${r.ip}.who`, text: r.who ? hostName(r.who, sc, locale) : EMPTY },
    { key: `${r.ip}.until`, text: r.until === null ? EMPTY : SCENE_TEXT[locale].sec(r.until) },
  ]);
}

/** 시나리오마다 오가는 메시지 수. 세로줄 길이를 정한다 (frames.test.ts 가 맞는지 검사) */
export const MSG_COUNT: Record<DhcpScenario, number> = { first: 5, renew: 6, two: 5, nak: 6 };

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  hosts: HostId[];
  laneX: Record<HostId, number>;
  nameY: number;
  subY: number;
  laneTop: number;
  laneBottom: number;
  msgY: (i: number) => number;
  timeX: number;
  msg: Box;
  /** 값 칸이 시작하는 x */
  fieldX: number;
  client: Box;
  clientX: number;
  bar: Box;
  timerX: [number, number, number];
  tables: Box[];
  colX: [number, number, number, number];
}

export function geometry(sc: DhcpScenario, narrow: boolean): Geometry {
  const w = narrow ? 400 : 640;
  const two = sc === "two" || sc === "renew";
  const hosts: HostId[] = two ? ["C", "A", "B", "P"] : ["C", "A", "P"];
  const laneX: Record<HostId, number> = narrow
    ? { C: 80, A: two ? 182 : 217, B: 270, P: 356 }
    : { C: 100, A: two ? 270 : 340, B: 430, P: 580 };
  const msgY = (i: number) => 64 + i * MSG_H;
  const laneBottom = msgY(MSG_COUNT[sc] - 1) + 12;
  const top = laneBottom + 12;
  const fieldsH = 32 + FIELD_ROWS * FIELD_H;
  const clientLines = sc === "nak" ? 3 : 2;
  const clientH = 36 + clientLines * ROW_H + 52;
  const tableH = 44 + 2 * ROW_H + 4;
  const msg: Box = { x: 12, y: top, w: narrow ? 376 : 324, h: fieldsH };
  const rx = narrow ? 12 : 344;
  const rw = narrow ? 376 : 284;
  const client: Box = { x: rx, y: narrow ? top + fieldsH + 8 : top, w: rw, h: clientH };
  const tables: Box[] = Array.from({ length: sc === "two" ? 2 : 1 }, (_, i) => ({
    x: rx,
    y: client.y + clientH + 8 + i * (tableH + 8),
    w: rw,
    h: tableH,
  }));
  const last = tables[tables.length - 1];
  if (!narrow) {
    // 두 기둥의 아래를 맞춘다
    const bottom = Math.max(msg.y + msg.h, last.y + last.h);
    msg.h = bottom - msg.y;
    last.h = bottom - last.y;
  }
  const bar: Box = {
    x: rx + PAD,
    y: client.y + 36 + clientLines * ROW_H + 12,
    w: rw - 2 * PAD,
    h: 10,
  };
  const step = narrow ? 1.3 : 1;
  return {
    narrow,
    w,
    h: Math.max(msg.y + msg.h, last.y + last.h) + 12,
    hosts,
    laneX,
    nameY: 20,
    subY: 35,
    laneTop: 43,
    laneBottom,
    msgY,
    timeX: 12,
    msg,
    fieldX: msg.x + PAD + 80,
    client,
    clientX: rx + PAD + 80,
    bar,
    timerX: [rx + PAD, rx + PAD + 94 * step, rx + PAD + 188 * step],
    tables,
    colX: [rx + PAD, rx + PAD + 88 * step, rx + PAD + 154 * step, rx + PAD + 212 * step],
  };
}

/** 화살표 선 조각: 보낸 세로줄에서 왼쪽 끝과 오른쪽 끝까지 */
export function arrowLines(from: HostId, to: HostId[], g: Geometry): [number, number][] {
  const x = g.laneX[from];
  const xs = to.map((h) => g.laneX[h]);
  const out: [number, number][] = [];
  if (Math.max(...xs) > x) out.push([x, Math.max(...xs)]);
  if (Math.min(...xs) < x) out.push([x, Math.min(...xs)]);
  return out;
}

/** 화살표 글자의 가운데 x: 보낸 세로줄 바로 옆, 첫 받는 쪽 방향 */
export function labelX(from: HostId, to: HostId[], text: string, g: Geometry): number {
  const x = g.laneX[from];
  return x + Math.sign(g.laneX[to[0]] - x) * (LABEL_PAD + textW(text, 11) / 2);
}

/** 임대 막대에서 시각 t 의 x */
export const barX = (s: DhcpState, t: number, g: Geometry) => {
  const l = s.client.lease!;
  return g.bar.x + (g.bar.w * (t - l.start)) / (l.end - l.start);
};
