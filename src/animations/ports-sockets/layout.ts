// 포트와 소켓 장면 배치 (NET-013, ADR-0008). 넓은 640 은 소켓 줄 하나를 한 줄로, 좁은 400 은 두 줄로 그린다.
// 컴퓨터 상자 셋(서버, 클라이언트 둘)은 시나리오와 단계에 상관없이 같은 자리와 높이라, 넘겨도 장면이 흔들리지 않는다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다(맑은 고딕과 고정폭 글꼴 모두 이 값을 넘지 않는다).
import type { Locale } from "@/lib/i18n/config";
import { fmt, type Host, type PortsState, type Sock, type SockState } from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
/** 상태 칩은 줄마다 같은 폭으로 그려 ss 의 열처럼 맞춘다 */
export const STATE_W = 96;
export const HEAD_H = 22;
export const COLHEAD_H = 16;
export const PAD = 6;
/** 시나리오 넷에서 상자마다 가장 많은 소켓 수 (frames 시험이 지킨다) */
export const CAP: Record<Host["id"], number> = { server: 4, h1: 2, h2: 1 };
export const HOST_IDS: readonly Host["id"][] = ["server", "h1", "h2"];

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
  /** 소켓 줄 높이 */
  rh: number;
  /** 고정폭 글자 크기 */
  px: number;
  hosts: Record<Host["id"], Box>;
  packet: Box;
  call: Box;
  /** 상자 안 칸의 x (상자 왼쪽 기준) */
  col: {
    owner: number;
    proto: number;
    state: number;
    local: number;
    peer: number;
    reuse: number;
    timer: number;
  };
}

function build(narrow: boolean): Geometry {
  const w = narrow ? 400 : 640;
  const rh = narrow ? 36 : 24;
  const stripH = narrow ? 48 : 30;
  const bx = 8;
  const bw = w - 16;
  let y = 8;
  const hosts = {} as Record<Host["id"], Box>;
  for (const id of HOST_IDS) {
    const h = HEAD_H + COLHEAD_H + CAP[id] * rh + PAD;
    hosts[id] = { x: bx, y, w: bw, h };
    y += h + 8;
  }
  const packet = { x: bx, y, w: bw, h: stripH };
  y += stripH + 6;
  const call = { x: bx, y, w: bw, h: stripH };
  y += stripH + 8;
  const col = narrow
    ? { owner: 12, proto: 64, state: 104, local: 12, peer: 206, reuse: 212, timer: 252 }
    : { owner: 12, proto: 72, state: 112, local: 216, peer: 370, reuse: 528, timer: 568 };
  return { narrow, w, h: y, rh, px: narrow ? 11 : 12, hosts, packet, call, col };
}

export const wide = () => build(false);
export const narrow = () => build(true);

/** 소켓 줄 i 의 위쪽 y */
export const rowTop = (g: Geometry, box: Box, i: number) => box.y + HEAD_H + COLHEAD_H + i * g.rh;

export const PORTS_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    role: Record<Host["id"], string>;
    noSocks: string;
    head: { owner: string; proto: string; state: string; local: string; peer: string };
    queue: string;
    noPacket: string;
    noCall: string;
    target: { drop: string };
  }
> = {
  ko: {
    heading: "포트와 소켓: 한 포트의 여러 연결, 이미 쓰는 포트, TIME-WAIT, UDP",
    role: { server: "서버", h1: "클라이언트", h2: "클라이언트" },
    noSocks: "소켓 없음",
    head: { owner: "주인", proto: "종류", state: "상태", local: "로컬", peer: "상대" },
    queue: "큐",
    noPacket: "이 단계에 오간 조각 없음",
    noCall: "이 단계의 시스템 호출 없음",
    target: { drop: "받는 소켓 없음" },
  },
  en: {
    heading: "Ports and sockets: many connections on one port, a port in use, TIME-WAIT, UDP",
    role: { server: "server", h1: "client", h2: "client" },
    noSocks: "no sockets",
    head: { owner: "owner", proto: "proto", state: "state", local: "local", peer: "peer" },
    queue: "queue",
    noPacket: "no packet at this step",
    noCall: "no system call at this step",
    target: { drop: "no socket" },
  },
};

export function stateClass(s: SockState): string {
  if (s === "LISTEN") return "stage-iso-chip--active";
  if (s === "ESTAB") return "stage-iso-chip--committed";
  if (s === "TIME-WAIT" || s === "FIN-WAIT-2" || s === "CLOSE-WAIT")
    return "stage-iso-chip--waiting";
  return "stage-ps-chip--plain";
}

export const stateLabel = (s: SockState) => (s === "-" ? "new" : s);

/** 주인 칸: 고정폭으로 그릴 pid/fd, 아니면 흐린 글자(큐, -) */
export function ownerCell(k: Sock, locale: Locale): { text: string; dim: boolean } {
  if (k.pid === null) return { text: "-", dim: true };
  if (k.fd === null) return { text: PORTS_SCENE_TEXT[locale].queue, dim: true };
  return { text: `${k.pid}/${k.fd}`, dim: false };
}

export const localText = (k: Sock) => (k.local ? fmt(k.local) : "-");
export const peerText = (k: Sock) => fmt(k.peer);
export const procText = (h: Host) => h.procs.map((p) => `${p.name} ${p.pid}`).join(", ");

/** 조각을 받은 소켓의 이름: pid/fd, 큐, 프로세스가 놓은 소켓은 상태 이름, 없으면 "받는 소켓 없음" */
export function packetTargetText(s: PortsState, locale: Locale): string {
  const id = s.packet?.sock;
  if (!id) return PORTS_SCENE_TEXT[locale].target.drop;
  for (const h of s.hosts) {
    const k = h.socks.find((x) => x.id === id);
    if (k) {
      if (k.pid === null) return k.state;
      return k.fd === null ? `${k.pid}/${PORTS_SCENE_TEXT[locale].queue}` : `${k.pid}/${k.fd}`;
    }
  }
  return PORTS_SCENE_TEXT[locale].target.drop;
}

/** 조각 띠의 글자 줄: 넓으면 한 줄, 좁으면 ">" 뒤에서 접는다 */
export function packetLines(s: PortsState, locale: Locale, g: Geometry): string[] {
  if (!s.packet) return [];
  const a = `${fmt(s.packet.src)} >`;
  const b = `${fmt(s.packet.dst)} -> ${packetTargetText(s, locale)}`;
  return g.narrow ? [a, b] : [`${a} ${b}`];
}

/** 시스템 호출 띠: 앞 글자, 결과(성공이면 글자, 실패면 오류 칩), 자바 예외 */
export function callParts(
  s: PortsState,
): { head: string; result: string; ok: boolean; java: string | null } | null {
  if (!s.call) return null;
  return {
    head: `${s.call.pid}: ${s.call.text} =`,
    result: s.call.result,
    ok: s.call.ok,
    java: s.call.java,
  };
}

/** 이번 단계에 바뀐 소켓 줄인가 */
export const sockChanged = (s: PortsState, k: Sock) => s.changed.includes(`sock:${k.id}`);
