// TCP 3-way 핸드셰이크와 연결 종료 애니메이션의 프레임 생성기 (NET-001, CASE-066, CASE-067, CASE-068).
// 양 끝(클라이언트, 서버)마다 RFC 9293 의 송수신 변수 SND.UNA, SND.NXT, RCV.NXT 를 두고, 조각을 보내고 받을 때
// 실제 규칙대로 번호를 바꾼다(SYN 과 FIN 은 번호 1개, 데이터는 바이트마다 1개). 자바로 치면 Endpoint 가
// 상태와 int 필드 셋을 가진 객체이고, send/receive 가 그 필드를 고치는 메서드다. 장면에 그릴 숫자는 모두
// 여기서 계산된 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type TcpScenario = "open" | "data" | "close";
export type Side = "client" | "server";
export type Flag = "SYN" | "ACK" | "FIN";

/** RFC 9293 3.3.2 의 연결 상태 이름 (이 장면에 나오는 것만) */
export type ConnState =
  | "CLOSED"
  | "LISTEN"
  | "SYN-SENT"
  | "SYN-RECEIVED"
  | "ESTABLISHED"
  | "FIN-WAIT-1"
  | "FIN-WAIT-2"
  | "CLOSE-WAIT"
  | "LAST-ACK"
  | "TIME-WAIT";

/** 한쪽 끝에서 보이는 값. 아직 정하지 않은 번호는 null */
export interface EndView {
  state: ConnState;
  /** 보냈지만 아직 확인 응답을 받지 못한 첫 번호 */
  una: number | null;
  /** 다음에 보낼 번호 */
  nxt: number | null;
  /** 다음에 받을 번호 */
  rcv: number | null;
}

export interface Segment {
  from: Side;
  flags: Flag[];
  seq: number;
  /** ACK 플래그가 없으면 ack 칸은 뜻이 없다 */
  ack: number | null;
  /** 실은 데이터 바이트 수 */
  len: number;
}

/** 레인(세로 시간 줄) 위 상태 바뀜 표시의 자리: 처음, 조각을 보낸 때, 조각이 닿은 때, 2MSL 뒤 */
export type MarkAt =
  | { kind: "top" }
  | { kind: "send"; seg: number }
  | { kind: "arrive"; seg: number }
  | { kind: "bottom" };

export interface LaneMark {
  side: Side;
  state: ConnState;
  at: MarkAt;
}

export type TcpEvent =
  | "start"
  | "syn"
  | "synack"
  | "ack"
  | "established"
  | "data-c"
  | "ack-s"
  | "data-s"
  | "ack-c"
  | "fin-c"
  | "half"
  | "fin-s"
  | "closed-s"
  | "end";

/** 이 단계에서 바뀐 칸: "client.state", "server.rcv" 같은 이름 */
export type Changed = `${Side}.${keyof EndView}`;

export interface TcpState {
  scenario: TcpScenario;
  event: TcpEvent;
  client: EndView;
  server: EndView;
  /** 지금까지 보낸 조각 (보낸 순서) */
  segments: Segment[];
  /** 이 단계에서 보낸 조각의 번호. 없으면 null */
  current: number | null;
  marks: LaneMark[];
  changed: Changed[];
  /** 클라이언트가 TIME-WAIT 에 들어간 뒤: 2MSL 표시 */
  timeWait: boolean;
}

export const CLIENT_ADDR = "192.0.2.10:50000";
export const SERVER_ADDR = "198.51.100.20:80";
export const CLIENT_ISN = 1000;
export const SERVER_ISN = 5000;

interface Endpoint extends EndView {
  iss: number;
}

/** 조각 하나를 보낸다: seq 는 SND.NXT, SYN 과 FIN 은 번호 1개, 데이터는 len 개를 쓴다 */
export function send(ep: Endpoint, from: Side, flags: Flag[], len = 0): Segment {
  if (flags.includes("SYN")) {
    ep.una = ep.iss;
    ep.nxt = ep.iss;
  }
  if (ep.nxt === null) throw new Error("ISN 을 정하기 전에는 보낼 수 없다");
  const seq = ep.nxt;
  const seg: Segment = { from, flags, seq, ack: flags.includes("ACK") ? ep.rcv : null, len };
  ep.nxt = seq + len + (flags.includes("SYN") ? 1 : 0) + (flags.includes("FIN") ? 1 : 0);
  return seg;
}

/** 조각 하나를 받는다: 순서대로 온 조각이면 RCV.NXT 를 넘기고, 새 확인 응답이면 SND.UNA 를 올린다 */
export function receive(ep: Endpoint, seg: Segment) {
  if (seg.flags.includes("SYN")) ep.rcv = seg.seq + 1 + seg.len;
  else if (seg.seq === ep.rcv) ep.rcv = seg.seq + seg.len + (seg.flags.includes("FIN") ? 1 : 0);
  if (
    seg.ack !== null &&
    ep.una !== null &&
    ep.nxt !== null &&
    seg.ack > ep.una &&
    seg.ack <= ep.nxt
  )
    ep.una = seg.ack;
}

const TEXT = {
  ko: {
    open: [
      "클라이언트는 CLOSED, 서버는 accept 를 기다리며 LISTEN. 처음 번호(ISN): 클라이언트 1000, 서버 5000. 예시 값이고, 실제로는 연결마다 짐작하기 어려운 수를 고른다",
      "클라이언트가 connect 를 부른다: SYN 을 보낸다(seq=1000). SYN 은 번호 하나를 쓰므로 SND.NXT 는 1001. 상태 SYN-SENT",
      "서버가 SYN 을 받는다: RCV.NXT = 1000 + 1 = 1001. 자기 SYN 과 확인 응답을 한 조각에 실어 보낸다: SYN, ACK(seq=5000, ack=1001). 상태 SYN-RECEIVED",
      "클라이언트가 SYN-ACK 를 받는다: 내 SYN 이 확인되어 SND.UNA = 1001, 그리고 RCV.NXT = 5001. ACK 를 보내고(seq=1001, ack=5001) ESTABLISHED",
      "서버가 ACK 를 받는다: SND.UNA = 5001, ESTABLISHED. 두 쪽 모두 상대의 처음 번호를 확인했다. 이제 서버 프로그램의 accept 호출이 이 연결을 돌려준다",
    ],
    data: [
      "연결이 맺어진 상태(ESTABLISHED). 다음에 보낼 번호: 클라이언트 1001, 서버 5001",
      "클라이언트가 100바이트를 보낸다: seq=1001, len=100. 바이트마다 번호가 하나씩이라 SND.NXT = 1001 + 100 = 1101",
      "서버가 받는다: RCV.NXT = 1101. ACK 로 답한다(ack=1101): 다음에 받을 바이트의 번호",
      "ACK 가 클라이언트에 닿는다: SND.UNA = 1101, 보낸 100바이트가 모두 확인되었다. 서버가 300바이트를 보낸다: seq=5001, len=300, SND.NXT = 5301",
      "클라이언트가 받는다: RCV.NXT = 5301. ACK 로 답한다(ack=5301)",
      "서버가 ACK 를 받는다: SND.UNA = 5301. 두 쪽 모두 보낸 바이트가 다 확인되었다(SND.UNA = SND.NXT). 실제 TCP 는 ACK 를 조금 늦춰 다음 데이터 조각에 얹기도 한다(지연 ACK)",
    ],
    close: [
      "데이터를 다 주고받은 연결. 클라이언트가 먼저 닫는다. 먼저 닫는 쪽이 끝에 TIME-WAIT 를 맡는다",
      "클라이언트가 close 를 부른다: FIN 을 보낸다(seq=1101, ack=5301). FIN 도 번호 하나를 써서 SND.NXT = 1102. 상태 FIN-WAIT-1",
      "서버가 FIN 을 받는다: RCV.NXT = 1102, 상태 CLOSE-WAIT. ACK 로 답한다(ack=1102). 서버 프로그램의 read 는 파일 끝을 알린다(C 의 read 는 0, 자바의 InputStream.read 는 -1)",
      "클라이언트가 ACK 를 받는다: SND.UNA = 1102, 상태 FIN-WAIT-2. 이 사이에도 서버는 데이터를 더 보낼 수 있다(반만 닫힌 연결)",
      "서버 프로그램도 close 를 부른다: FIN 을 보낸다(seq=5301, ack=1102). SND.NXT = 5302, 상태 LAST-ACK",
      "클라이언트가 FIN 을 받는다: RCV.NXT = 5302. 마지막 ACK 를 보내고(ack=5302) 상태 TIME-WAIT",
      "서버가 마지막 ACK 를 받는다: SND.UNA = 5302, 상태 CLOSED. 서버 쪽의 연결 기록이 사라진다",
      "클라이언트는 2MSL 동안 TIME-WAIT 에 머문 뒤 CLOSED. 마지막 ACK 가 사라졌다면 다시 오는 FIN 에 답할 수 있고, 늦게 떠돌던 옛 조각이 같은 주소의 새 연결에 섞이지 않는다. 리눅스는 이 시간을 60초로 고정해 둔다",
    ],
  },
  en: {
    open: [
      "The client is CLOSED and the server is in LISTEN, waiting in accept. Initial sequence numbers (ISN): client 1000, server 5000. These are example values; real ones are hard-to-guess numbers chosen per connection",
      "The client calls connect and sends SYN (seq=1000). A SYN uses one sequence number, so SND.NXT is 1001. State SYN-SENT",
      "The server receives the SYN: RCV.NXT = 1000 + 1 = 1001. It carries its own SYN and the acknowledgment in one segment: SYN, ACK (seq=5000, ack=1001). State SYN-RECEIVED",
      "The client receives the SYN-ACK: its SYN is acknowledged, so SND.UNA = 1001, and RCV.NXT = 5001. It sends ACK (seq=1001, ack=5001) and moves to ESTABLISHED",
      "The server receives the ACK: SND.UNA = 5001, ESTABLISHED. Each side has confirmed the other's initial number. The server program's accept call now returns this connection",
    ],
    data: [
      "An established connection (ESTABLISHED). Next numbers to send: client 1001, server 5001",
      "The client sends 100 bytes: seq=1001, len=100. Every byte has its own number, so SND.NXT = 1001 + 100 = 1101",
      "The server receives them: RCV.NXT = 1101. It replies with ACK (ack=1101): the number of the next byte it expects",
      "The ACK reaches the client: SND.UNA = 1101, so all 100 bytes are acknowledged. The server sends 300 bytes: seq=5001, len=300, SND.NXT = 5301",
      "The client receives them: RCV.NXT = 5301. It replies with ACK (ack=5301)",
      "The server receives the ACK: SND.UNA = 5301. On both sides everything sent is acknowledged (SND.UNA = SND.NXT). Real TCP often holds an ACK back a little so it can ride on the next data segment (delayed ACK)",
    ],
    close: [
      "All the data has been exchanged. The client closes first. The side that closes first is the one that waits in TIME-WAIT at the end",
      "The client calls close and sends FIN (seq=1101, ack=5301). A FIN also uses one number, so SND.NXT = 1102. State FIN-WAIT-1",
      "The server receives the FIN: RCV.NXT = 1102, state CLOSE-WAIT. It replies with ACK (ack=1102). In the server program, read now reports end of file (0 from C read, -1 from Java InputStream.read)",
      "The client receives the ACK: SND.UNA = 1102, state FIN-WAIT-2. Meanwhile the server can still send more data (a half-closed connection)",
      "The server program calls close too and sends FIN (seq=5301, ack=1102). SND.NXT = 5302, state LAST-ACK",
      "The client receives the FIN: RCV.NXT = 5302. It sends the last ACK (ack=5302) and moves to TIME-WAIT",
      "The server receives the last ACK: SND.UNA = 5302, state CLOSED. The server's record of the connection is gone",
      "The client stays in TIME-WAIT for 2MSL, then becomes CLOSED. If the last ACK was lost it can still answer the resent FIN, and late stray segments cannot leak into a new connection between the same addresses. Linux fixes this time at 60 seconds",
    ],
  },
} as const;

const view = (e: Endpoint): EndView => ({ state: e.state, una: e.una, nxt: e.nxt, rcv: e.rcv });

class Recorder {
  frames: Frame<TcpState>[] = [];
  c: Endpoint;
  s: Endpoint;
  segments: Segment[] = [];
  marks: LaneMark[];
  timeWait = false;
  private prev: { client: EndView; server: EndView } | null = null;
  private step = 0;
  constructor(
    private scenario: TcpScenario,
    client: EndView,
    server: EndView,
    private captions: readonly string[],
  ) {
    this.c = { ...client, iss: CLIENT_ISN };
    this.s = { ...server, iss: SERVER_ISN };
    this.marks = [
      { side: "client", state: client.state, at: { kind: "top" } },
      { side: "server", state: server.state, at: { kind: "top" } },
    ];
  }
  ep(side: Side) {
    return side === "client" ? this.c : this.s;
  }
  /** 상태를 바꾸고 레인에 표시한다 */
  move(side: Side, state: ConnState, at: MarkAt) {
    this.ep(side).state = state;
    this.marks.push({ side, state, at });
  }
  send(side: Side, flags: Flag[], len = 0): number {
    this.segments.push(send(this.ep(side), side, flags, len));
    return this.segments.length - 1;
  }
  receive(side: Side, seg: number) {
    receive(this.ep(side), this.segments[seg]);
  }
  push(event: TcpEvent, current: number | null = null) {
    const client = view(this.c);
    const server = view(this.s);
    const changed: Changed[] = [];
    if (this.prev)
      for (const side of ["client", "server"] as const)
        for (const k of ["state", "una", "nxt", "rcv"] as const)
          if ((side === "client" ? client : server)[k] !== this.prev[side][k])
            changed.push(`${side}.${k}`);
    this.prev = { client, server };
    this.frames.push({
      state: {
        scenario: this.scenario,
        event,
        client,
        server,
        segments: this.segments.map((g) => ({ ...g, flags: [...g.flags] })),
        current,
        marks: this.marks.map((m) => ({ ...m, at: { ...m.at } })),
        changed,
        timeWait: this.timeWait,
      },
      caption: this.captions[this.step++],
    });
  }
}

const closed = (state: ConnState): EndView => ({ state, una: null, nxt: null, rcv: null });

export function tcpFrames(scenario: TcpScenario, locale: Locale): Frame<TcpState>[] {
  const t = TEXT[locale][scenario];
  if (scenario === "open") {
    const r = new Recorder(scenario, closed("CLOSED"), closed("LISTEN"), t);
    r.push("start");
    r.move("client", "SYN-SENT", { kind: "send", seg: 0 });
    const syn = r.send("client", ["SYN"]);
    r.push("syn", syn);
    r.receive("server", syn);
    r.move("server", "SYN-RECEIVED", { kind: "arrive", seg: syn });
    const synAck = r.send("server", ["SYN", "ACK"]);
    r.push("synack", synAck);
    r.receive("client", synAck);
    r.move("client", "ESTABLISHED", { kind: "arrive", seg: synAck });
    const ack = r.send("client", ["ACK"]);
    r.push("ack", ack);
    r.receive("server", ack);
    r.move("server", "ESTABLISHED", { kind: "arrive", seg: ack });
    r.push("established");
    return r.frames;
  }
  // 맺어진 연결: 핸드셰이크 뒤의 번호에서 시작한다
  const est = (n: number, peer: number): EndView => ({
    state: "ESTABLISHED",
    una: n,
    nxt: n,
    rcv: peer,
  });
  if (scenario === "data") {
    const r = new Recorder(scenario, est(1001, 5001), est(5001, 1001), t);
    r.push("start");
    const d1 = r.send("client", ["ACK"], 100);
    r.push("data-c", d1);
    r.receive("server", d1);
    const a1 = r.send("server", ["ACK"]);
    r.push("ack-s", a1);
    r.receive("client", a1);
    const d2 = r.send("server", ["ACK"], 300);
    r.push("data-s", d2);
    r.receive("client", d2);
    const a2 = r.send("client", ["ACK"]);
    r.push("ack-c", a2);
    r.receive("server", a2);
    r.push("end");
    return r.frames;
  }
  const r = new Recorder(scenario, est(1101, 5301), est(5301, 1101), t);
  r.push("start");
  r.move("client", "FIN-WAIT-1", { kind: "send", seg: 0 });
  const fin1 = r.send("client", ["FIN", "ACK"]);
  r.push("fin-c", fin1);
  r.receive("server", fin1);
  r.move("server", "CLOSE-WAIT", { kind: "arrive", seg: fin1 });
  const ack1 = r.send("server", ["ACK"]);
  r.push("ack-s", ack1);
  r.receive("client", ack1);
  r.move("client", "FIN-WAIT-2", { kind: "arrive", seg: ack1 });
  r.push("half");
  r.move("server", "LAST-ACK", { kind: "send", seg: 2 });
  const fin2 = r.send("server", ["FIN", "ACK"]);
  r.push("fin-s", fin2);
  r.receive("client", fin2);
  r.move("client", "TIME-WAIT", { kind: "arrive", seg: fin2 });
  r.timeWait = true;
  const ack2 = r.send("client", ["ACK"]);
  r.push("ack-c", ack2);
  r.receive("server", ack2);
  r.move("server", "CLOSED", { kind: "arrive", seg: ack2 });
  r.push("closed-s");
  r.move("client", "CLOSED", { kind: "bottom" });
  r.push("end");
  return r.frames;
}
