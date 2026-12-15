// ICMP 장면의 프레임. 호스트 A, 라우터 R1, R2, 호스트 B 가 한 줄로 이어진 작은 망을 실제로 돌린다.
// 라우터는 받은 패킷마다 리눅스 ip_forward 와 같은 순서로 판단한다: TTL 이 1 이하면 버리고 Time Exceeded,
// 경로가 없으면 Destination Unreachable(망), DF 가 켜졌는데 다음 링크 MTU 보다 크면 버리고 Frag Needed(다음 홉 MTU),
// 그 밖에는 TTL 을 1 줄여 넘긴다. 호스트는 Echo 요청에 Echo 응답을, 닫힌 UDP 포트에 Port Unreachable 을 돌려준다.
// ICMP 오류는 새 IP 데이터그램이다: 도착 주소는 원래 출발 주소, 출발 주소는 그쪽으로 나가는 인터페이스의 주소,
// TTL 64, 원래 데이터그램의 헤더와 데이터를 받은 그대로(TTL 도 받은 값) 576바이트를 넘지 않을 만큼 담는다.
// ICMP 오류에 대해서는 ICMP 오류를 만들지 않는다(RFC 1122 3.2.2).
// 주소, 길이, 식별자는 실험(도커 컨테이너 넷, 가운데 링크 MTU 1400)에서 본 값이다. traceroute 의 출발 포트는 예시 값이다.
// 자바로 치면 Net 은 라우팅 표와 인터페이스를 가진 작은 시뮬레이터 객체이고, 프레임은 매 단계의 불변 스냅숏이다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type IcmpScenario = "ping" | "traceroute" | "mtu";
export type NodeId = "A" | "R1" | "R2" | "B";

/** 그림 왼쪽부터의 차례. 링크 i 는 NODE_ORDER[i] 와 NODE_ORDER[i + 1] 을 잇는다 */
export const NODE_ORDER: readonly NodeId[] = ["A", "R1", "R2", "B"];

export interface Iface {
  addr: string;
  link: number;
}

interface Route {
  /** 앞 세 옥텟. 기본 경로는 "*" */
  net: string;
  iface: number;
  via: string | null;
}

interface NodeDef {
  id: NodeId;
  router: boolean;
  ifaces: Iface[];
  routes: Route[];
}

/** 링크 MTU: A-R1 1500, R1-R2 1400, R2-B 1500 (실험의 도커 넷) */
export const LINK_MTU: readonly number[] = [1500, 1400, 1500];

export const NODES: Record<NodeId, NodeDef> = {
  A: {
    id: "A",
    router: false,
    ifaces: [{ addr: "10.0.1.10", link: 0 }],
    routes: [
      { net: "10.0.1", iface: 0, via: null },
      { net: "*", iface: 0, via: "10.0.1.1" },
    ],
  },
  R1: {
    id: "R1",
    router: true,
    ifaces: [
      { addr: "10.0.1.1", link: 0 },
      { addr: "10.0.2.1", link: 1 },
    ],
    routes: [
      { net: "10.0.1", iface: 0, via: null },
      { net: "10.0.2", iface: 1, via: null },
      { net: "10.0.3", iface: 1, via: "10.0.2.2" },
    ],
  },
  R2: {
    id: "R2",
    router: true,
    ifaces: [
      { addr: "10.0.2.2", link: 1 },
      { addr: "10.0.3.1", link: 2 },
    ],
    routes: [
      { net: "10.0.2", iface: 0, via: null },
      { net: "10.0.3", iface: 1, via: null },
      { net: "10.0.1", iface: 0, via: "10.0.2.1" },
    ],
  },
  B: {
    id: "B",
    router: false,
    ifaces: [{ addr: "10.0.3.10", link: 2 }],
    routes: [
      { net: "10.0.3", iface: 0, via: null },
      { net: "*", iface: 0, via: "10.0.3.1" },
    ],
  },
};

export const ADDR_A = "10.0.1.10";
export const ADDR_B = "10.0.3.10";

/* ---------- 패킷 ---------- */

/** ICMP 유형과 코드 (RFC 792, RFC 1191) */
export const ICMP = {
  echoReply: { type: 0, code: 0 },
  netUnreachable: { type: 3, code: 0 },
  portUnreachable: { type: 3, code: 3 },
  fragNeeded: { type: 3, code: 4 },
  echoRequest: { type: 8, code: 0 },
  timeExceeded: { type: 11, code: 0 },
} as const;

export type IcmpKind = keyof typeof ICMP;

/** 오류 메시지에 담긴 원래 데이터그램의 앞부분 */
export interface Quoted {
  src: string;
  dst: string;
  ttl: number;
  proto: 1 | 17;
  length: number;
  df: boolean;
  /** 데이터 앞 8바이트의 뜻: UDP 포트 또는 Echo 식별자와 순번 */
  head: { srcPort: number; dstPort: number } | { ident: number; seq: number };
}

export interface IcmpBody {
  kind: IcmpKind;
  type: number;
  code: number;
  /** Echo 의 식별자와 순번 */
  ident?: number;
  seq?: number;
  /** Frag Needed 의 다음 홉 MTU (RFC 1191) */
  mtu?: number;
  quoted?: Quoted;
}

export interface Packet {
  src: string;
  dst: string;
  ttl: number;
  /** IP 전체 길이(헤더 20 + 데이터) */
  length: number;
  df: boolean;
  /** ToS 바이트: 오류 메시지는 0xc0 (실험에서 본 값, RFC 1812 4.3.2.5 의 우선순위 6) */
  tos: number;
  proto: 1 | 17;
  icmp?: IcmpBody;
  udp?: { srcPort: number; dstPort: number };
}

export function isIcmpError(p: Packet): boolean {
  return p.proto === 1 && p.icmp !== undefined && [3, 4, 5, 11, 12].includes(p.icmp.type);
}

/** 3.2.2 의 576바이트 상한 안에서 원래 데이터그램을 얼마나 담을지 */
export function errorLength(orig: Packet): number {
  return 20 + 8 + Math.min(orig.length, 576 - 28);
}

function quote(p: Packet): Quoted {
  return {
    src: p.src,
    dst: p.dst,
    ttl: p.ttl,
    proto: p.proto,
    length: p.length,
    df: p.df,
    head: p.udp
      ? { srcPort: p.udp.srcPort, dstPort: p.udp.dstPort }
      : { ident: p.icmp?.ident ?? 0, seq: p.icmp?.seq ?? 0 },
  };
}

/* ---------- 망 ---------- */

function subnet(addr: string): string {
  return addr.split(".").slice(0, 3).join(".");
}

export interface Hop {
  iface: Iface;
  /** 다음에 받는 노드 */
  next: NodeId;
  mtu: number;
}

/** 가장 긴 접두사 일치 (/24 와 기본 경로뿐인 작은 표) */
export function lookup(node: NodeId, dst: string): Hop | null {
  const def = NODES[node];
  const route =
    def.routes.find((r) => r.net === subnet(dst)) ?? def.routes.find((r) => r.net === "*");
  if (!route) return null;
  const iface = def.ifaces[route.iface];
  const target = route.via ?? dst;
  const next = NODE_ORDER.find((id) =>
    NODES[id].ifaces.some((f) => f.addr === target && f.link === iface.link),
  );
  if (!next) return null;
  return { iface, next, mtu: LINK_MTU[iface.link] };
}

function owns(node: NodeId, addr: string): boolean {
  return NODES[node].ifaces.some((f) => f.addr === addr);
}

/** ICMP 오류 만들기. 원래 패킷이 ICMP 오류면 만들지 않는다 */
export function makeError(
  node: NodeId,
  orig: Packet,
  kind: "timeExceeded" | "portUnreachable" | "fragNeeded" | "netUnreachable",
  mtu?: number,
): Packet | null {
  if (isIcmpError(orig)) return null;
  const back = lookup(node, orig.src);
  if (!back) return null;
  return {
    src: back.iface.addr,
    dst: orig.src,
    ttl: 64,
    length: errorLength(orig),
    df: false,
    tos: 0xc0,
    proto: 1,
    icmp: { kind, ...ICMP[kind], mtu, quoted: quote(orig) },
  };
}

export type Outcome =
  | { kind: "forward"; packet: Packet; next: NodeId }
  | { kind: "timeExceeded"; error: Packet | null }
  | { kind: "fragNeeded"; error: Packet | null; mtu: number }
  | { kind: "netUnreachable"; error: Packet | null }
  | { kind: "echoReply"; reply: Packet }
  | { kind: "portUnreachable"; error: Packet | null }
  | { kind: "local"; packet: Packet };

/** 한 노드가 받은 패킷 하나를 처리한다 (라우터의 순서는 리눅스 ip_forward 와 같다) */
export function receive(node: NodeId, p: Packet): Outcome {
  if (owns(node, p.dst)) {
    if (p.proto === 1 && p.icmp?.kind === "echoRequest") {
      const reply: Packet = {
        src: p.dst,
        dst: p.src,
        ttl: 64,
        length: p.length,
        df: false,
        tos: 0,
        proto: 1,
        icmp: { kind: "echoReply", ...ICMP.echoReply, ident: p.icmp.ident, seq: p.icmp.seq },
      };
      return { kind: "echoReply", reply };
    }
    // 이 망의 호스트는 UDP 포트를 하나도 열지 않았다
    if (p.proto === 17)
      return { kind: "portUnreachable", error: makeError(node, p, "portUnreachable") };
    return { kind: "local", packet: p };
  }
  if (!NODES[node].router) return { kind: "local", packet: p };
  // 리눅스 순서: 받을 때 경로를 먼저 찾고(route.c ip_route_input, 없으면 ip_error 가 Net Unreachable),
  // 그다음 ip_forward 가 TTL 1 이하 검사, MTU 검사, TTL 감소 순으로 한다 (ip_forward.c)
  const hop = lookup(node, p.dst);
  if (!hop) return { kind: "netUnreachable", error: makeError(node, p, "netUnreachable") };
  if (p.ttl <= 1) return { kind: "timeExceeded", error: makeError(node, p, "timeExceeded") };
  if (p.df && p.length > hop.mtu)
    return { kind: "fragNeeded", error: makeError(node, p, "fragNeeded", hop.mtu), mtu: hop.mtu };
  return { kind: "forward", packet: { ...p, ttl: p.ttl - 1 }, next: hop.next };
}

/* ---------- 장면 상태 ---------- */

export type EventKind =
  | "start"
  | "send"
  | "forward"
  | "timeExceeded"
  | "fragNeeded"
  | "echoReply"
  | "portUnreachable"
  | "arrive"
  | "refuse";

export interface InFlight {
  packet: Packet;
  /** 이 단계에서 패킷을 다룬 노드 */
  at: NodeId;
  /** 다음에 받을 노드. 버렸거나 도착했으면 null */
  toward: NodeId | null;
  /** 이 단계에서 버려졌다 */
  dropped: boolean;
}

export interface HopRow {
  ttl: number;
  addr: string;
  /** 어떤 메시지로 알았나 */
  kind: "timeExceeded" | "portUnreachable";
}

export interface IcmpState {
  scenario: IcmpScenario;
  /** A 에서 친 명령 */
  command: string;
  event: EventKind;
  /** 이 단계에서 일한 노드 */
  node: NodeId;
  flight: InFlight | null;
  /** 이 단계에서 새로 만들어졌거나 도착한 ICMP 메시지(상자에 보인다) */
  message: Packet | null;
  /** A 의 터미널 출력 (지금까지) */
  output: string[];
  /** traceroute 표 */
  hops: HopRow[];
  /** A 의 커널이 기억한 10.0.3.10 까지의 경로 MTU. 없으면 null (첫 링크 1500 을 씀) */
  pmtu: number | null;
}

/* ---------- 문구 ---------- */

const T = {
  ko: {
    start: {
      ping: "A 에서 ping 을 한 번 보냅니다. 가운데 R1-R2 링크의 MTU 는 1400, 나머지는 1500 입니다",
      traceroute:
        "A 에서 traceroute 를 시작합니다. UDP 탐침의 TTL 을 1 부터 하나씩 늘리고, 탐침마다 도착 포트를 1 씩 올립니다",
      mtu: "A 가 DF 를 켠 1500바이트 Echo 요청을 보냅니다. 가운데 링크는 1400바이트까지만 실어 나릅니다",
    },
    sendEcho: (len: number, ttl: number, seq: number) =>
      `A: Echo 요청(유형 8) 송신. 전체 ${len}바이트, TTL ${ttl}, DF 켬, 식별자 28200, 순번 ${seq}`,
    sendProbe: (ttl: number, port: number) =>
      `A: UDP 탐침 송신. TTL ${ttl}, 도착 포트 ${port}(아무도 듣지 않을 포트), 전체 60바이트`,
    forward: (node: NodeId, from: number, to: number, next: NodeId) =>
      `${node}: TTL ${from} -> ${to}. 하나 줄이고 헤더 체크섬을 다시 계산해 ${next} 쪽으로 넘깁니다`,
    timeExceeded: (node: NodeId, src: string) =>
      `${node}: 받은 TTL 이 1 이라 줄이면 0. 패킷을 버리고 Time Exceeded 를 만듭니다(유형 11, 코드 0). 출발 주소는 A 쪽으로 나가는 인터페이스 ${src}, TTL 은 새로 64 입니다`,
    fragNeeded: (node: NodeId, len: number, mtu: number) =>
      `${node}: 다음 링크 MTU ${mtu} 보다 큰 ${len}바이트인데 DF 가 켜져 있습니다. 쪼개지 못해 버리고 Frag Needed 를 만듭니다(유형 3, 코드 4, 다음 홉 MTU ${mtu})`,
    echoReply: (len: number) =>
      `B: 자기 주소로 온 Echo 요청. 주소를 맞바꾸고 유형을 0 으로 바꾼 Echo 응답을 보냅니다. 식별자, 순번, 데이터는 그대로이고 전체 ${len}바이트, TTL 64 입니다`,
    portUnreachable: (port: number) =>
      `B: UDP 포트 ${port} 에서 듣는 소켓이 없습니다. Port Unreachable 을 돌려줍니다(유형 3, 코드 3). 받은 탐침 60바이트가 IP 헤더부터 그대로 담깁니다`,
    arriveReply: (ttl: number) =>
      `A: Echo 응답 도착. 식별자 28200 으로 ping 의 소켓을 찾습니다. 받은 TTL ${ttl}: 64 에서 라우터 둘이 하나씩 줄인 값입니다`,
    arriveTe: (hop: number, addr: string) =>
      `A: Time Exceeded 도착. 담긴 원래 UDP 헤더의 포트로 어느 탐침인지 찾습니다. ${hop}번 홉은 ${addr} 입니다`,
    arrivePu: (hop: number, addr: string) =>
      `A: Port Unreachable 도착. 목적지 ${addr} 에 닿았다는 뜻이라 ${hop}번 줄을 적고 멈춥니다`,
    arriveFrag: (mtu: number) =>
      `A: Frag Needed 도착. 커널이 10.0.3.10 까지의 경로 MTU 를 ${mtu}바이트로 기억합니다(기본 600초). ping 은 오류 줄을 찍습니다`,
    refuse: (len: number, mtu: number) =>
      `A: 같은 ${len}바이트를 DF 로 다시 보내려 하자 커널이 보내기 전에 거절합니다. 기억한 경로 MTU 가 ${mtu}바이트이기 때문입니다. TCP 라면 이때 세그먼트를 작게 나눠 다시 보냅니다`,
    sendSmall: (len: number) =>
      `A: 크기를 줄여 전체 ${len}바이트로 보냅니다(ping -M do -s 1372). 이번에는 가운데 링크에 들어갑니다`,
  },
  en: {
    start: {
      ping: "A sends one ping. The middle R1-R2 link has an MTU of 1400, the others 1500",
      traceroute:
        "A starts traceroute. It raises the TTL of its UDP probes by one starting at 1 and bumps the destination port by one per probe",
      mtu: "A sends a 1500-byte Echo Request with DF set. The middle link carries at most 1400 bytes",
    },
    sendEcho: (len: number, ttl: number, seq: number) =>
      `A: sends an Echo Request (type 8). ${len} bytes in total, TTL ${ttl}, DF set, identifier 28200, sequence ${seq}`,
    sendProbe: (ttl: number, port: number) =>
      `A: sends a UDP probe. TTL ${ttl}, destination port ${port} (one nobody should be listening on), 60 bytes in total`,
    forward: (node: NodeId, from: number, to: number, next: NodeId) =>
      `${node}: TTL ${from} -> ${to}. It lowers it by one, recomputes the header checksum and passes the packet on toward ${next}`,
    timeExceeded: (node: NodeId, src: string) =>
      `${node}: the TTL arrived as 1, so lowering it gives 0. It drops the packet and builds a Time Exceeded (type 11, code 0). The source is ${src}, the interface facing A, and the TTL starts again at 64`,
    fragNeeded: (node: NodeId, len: number, mtu: number) =>
      `${node}: ${len} bytes is larger than the next link's MTU of ${mtu} and DF is set. It cannot fragment, so it drops the packet and builds a Frag Needed (type 3, code 4, next-hop MTU ${mtu})`,
    echoReply: (len: number) =>
      `B: an Echo Request for its own address. It swaps the addresses, changes the type to 0 and sends an Echo Reply with the same identifier, sequence and data, ${len} bytes, TTL 64`,
    portUnreachable: (port: number) =>
      `B: no socket listens on UDP port ${port}. It returns a Port Unreachable (type 3, code 3) that carries the whole 60-byte probe as received, IP header first`,
    arriveReply: (ttl: number) =>
      `A: the Echo Reply arrives. Identifier 28200 leads to ping's socket. The received TTL of ${ttl} is 64 lowered once by each of the two routers`,
    arriveTe: (hop: number, addr: string) =>
      `A: a Time Exceeded arrives. The ports in the quoted UDP header say which probe it was, so hop ${hop} is ${addr}`,
    arrivePu: (hop: number, addr: string) =>
      `A: a Port Unreachable arrives. It means the probe reached the destination ${addr}, so line ${hop} is written and the trace stops`,
    arriveFrag: (mtu: number) =>
      `A: the Frag Needed arrives. The kernel remembers a path MTU of ${mtu} to 10.0.3.10 (600 seconds by default). ping prints an error line`,
    refuse: (len: number, mtu: number) =>
      `A: trying the same ${len} bytes with DF again, the kernel refuses before anything is sent, because the remembered path MTU is ${mtu}. TCP would instead cut its segments smaller and resend`,
    sendSmall: (len: number) =>
      `A: sends a smaller packet, ${len} bytes in total (ping -M do -s 1372). This time it fits the middle link`,
  },
} as const;

/* ---------- 터미널 출력 (실험에서 본 줄) ---------- */

export const COMMANDS: Record<IcmpScenario, string> = {
  ping: "ping -c 1 10.0.3.10",
  traceroute: "traceroute -n -q 1 10.0.3.10",
  mtu: "ping -c 1 -M do -s 1472 10.0.3.10",
};

const OUT = {
  pingHead: (data: number, total: number) =>
    `PING 10.0.3.10 (10.0.3.10) ${data}(${total}) bytes of data.`,
  reply: (bytes: number, seq: number, ttl: number) =>
    `${bytes} bytes from 10.0.3.10: icmp_seq=${seq} ttl=${ttl}`,
  frag: (from: string, mtu: number) =>
    `From ${from} icmp_seq=1 Frag needed and DF set (mtu = ${mtu})`,
  tooLarge: "ping: sendmsg: Message too large",
  trHead: "traceroute to 10.0.3.10 (10.0.3.10), 30 hops max, 60 byte packets",
};

/* ---------- 시나리오 실행 ---------- */

/** traceroute 탐침의 출발 포트 (예시 값. 실제로는 탐침마다 아무 포트) */
export const PROBE_SRC_PORTS = [38090, 40452, 56687] as const;
export const FIRST_PORT = 33434;
const ECHO_ID = 28200;

function echoRequest(length: number, ttl = 64): Packet {
  return {
    src: ADDR_A,
    dst: ADDR_B,
    ttl,
    length,
    df: true,
    tos: 0,
    proto: 1,
    icmp: { kind: "echoRequest", ...ICMP.echoRequest, ident: ECHO_ID, seq: 1 },
  };
}

function probe(i: number): Packet {
  return {
    src: ADDR_A,
    dst: ADDR_B,
    ttl: i + 1,
    length: 60,
    df: false,
    tos: 0,
    proto: 17,
    udp: { srcPort: PROBE_SRC_PORTS[i], dstPort: FIRST_PORT + i },
  };
}

class Recorder {
  frames: Frame<IcmpState>[] = [];
  output: string[] = [];
  hops: HopRow[] = [];
  pmtu: number | null = null;
  constructor(
    private scenario: IcmpScenario,
    private command: string,
  ) {}
  push(
    event: EventKind,
    node: NodeId,
    flight: InFlight | null,
    message: Packet | null,
    caption: string,
  ) {
    this.frames.push({
      state: {
        scenario: this.scenario,
        command: this.command,
        event,
        node,
        flight,
        message,
        output: [...this.output],
        hops: [...this.hops],
        pmtu: this.pmtu,
      },
      caption,
    });
  }
}

/**
 * 패킷 하나를 from 노드에서 내보내 끝날 때까지 한 홉씩 돌린다. 라우터와 목적지 호스트가 만든 응답(Echo 응답,
 * ICMP 오류)도 같은 길로 A 까지 돌린다. 단계마다 프레임 하나. 끝에 A 가 받은 패킷을 돌려준다.
 */
function travel(
  rec: Recorder,
  t: (typeof T)[Locale],
  from: NodeId,
  start: Packet,
  sendCaption: string,
): Packet | null {
  const first = lookup(from, start.dst);
  if (!first) return null;
  rec.push(
    "send",
    from,
    { packet: start, at: from, toward: first.next, dropped: false },
    null,
    sendCaption,
  );
  let packet = start;
  let node = first.next;
  for (let guard = 0; guard < 16; guard++) {
    const out = receive(node, packet);
    switch (out.kind) {
      case "forward":
        rec.push(
          "forward",
          node,
          { packet: out.packet, at: node, toward: out.next, dropped: false },
          null,
          t.forward(node, packet.ttl, out.packet.ttl, out.next),
        );
        packet = out.packet;
        node = out.next;
        break;
      case "timeExceeded":
      case "fragNeeded":
      case "portUnreachable": {
        const err = out.error;
        if (!err) return null;
        const back = lookup(node, err.dst)!;
        const caption =
          out.kind === "timeExceeded"
            ? t.timeExceeded(node, err.src)
            : out.kind === "fragNeeded"
              ? t.fragNeeded(node, packet.length, out.mtu)
              : t.portUnreachable(packet.udp!.dstPort);
        rec.push(
          out.kind,
          node,
          { packet: err, at: node, toward: back.next, dropped: false },
          err,
          caption,
        );
        packet = err;
        node = back.next;
        break;
      }
      case "echoReply": {
        const back = lookup(node, out.reply.dst)!;
        rec.push(
          "echoReply",
          node,
          { packet: out.reply, at: node, toward: back.next, dropped: false },
          out.reply,
          t.echoReply(out.reply.length),
        );
        packet = out.reply;
        node = back.next;
        break;
      }
      case "netUnreachable":
        return out.error;
      case "local":
        return out.packet;
    }
  }
  return null;
}

export function icmpFrames(scenario: IcmpScenario, locale: Locale): Frame<IcmpState>[] {
  const t = T[locale];
  const rec = new Recorder(scenario, COMMANDS[scenario]);
  rec.push("start", "A", null, null, t.start[scenario]);

  if (scenario === "ping") {
    rec.output.push(OUT.pingHead(56, 84));
    const req = echoRequest(84);
    const got = travel(rec, t, "A", req, t.sendEcho(req.length, req.ttl, 1));
    if (got) {
      rec.output.push(OUT.reply(got.length - 20, got.icmp!.seq!, got.ttl));
      rec.push(
        "arrive",
        "A",
        { packet: got, at: "A", toward: null, dropped: false },
        got,
        t.arriveReply(got.ttl),
      );
    }
  }

  if (scenario === "traceroute") {
    rec.output.push(OUT.trHead);
    for (let i = 0; i < PROBE_SRC_PORTS.length; i++) {
      const p = probe(i);
      const got = travel(rec, t, "A", p, t.sendProbe(p.ttl, p.udp!.dstPort));
      if (!got || !got.icmp) break;
      const kind = got.icmp.kind === "portUnreachable" ? "portUnreachable" : "timeExceeded";
      rec.hops.push({ ttl: p.ttl, addr: got.src, kind });
      rec.output.push(` ${p.ttl}  ${got.src}`);
      rec.push(
        "arrive",
        "A",
        { packet: got, at: "A", toward: null, dropped: false },
        got,
        kind === "portUnreachable" ? t.arrivePu(p.ttl, got.src) : t.arriveTe(p.ttl, got.src),
      );
      if (kind === "portUnreachable") break;
    }
  }

  if (scenario === "mtu") {
    rec.output.push(OUT.pingHead(1472, 1500));
    const big = echoRequest(1500);
    const got = travel(rec, t, "A", big, t.sendEcho(big.length, big.ttl, 1));
    if (got?.icmp?.kind === "fragNeeded") {
      rec.pmtu = got.icmp.mtu!;
      rec.output.push(OUT.frag(got.src, got.icmp.mtu!));
      rec.push(
        "arrive",
        "A",
        { packet: got, at: "A", toward: null, dropped: false },
        got,
        t.arriveFrag(got.icmp.mtu!),
      );
      // 같은 크기를 다시: 커널이 보내기 전에 거절한다(EMSGSIZE)
      rec.output.push(OUT.pingHead(1472, 1500), OUT.tooLarge);
      rec.push("refuse", "A", null, null, t.refuse(big.length, rec.pmtu));
      // 크기를 줄여서
      rec.output.push(OUT.pingHead(1372, 1400));
      const small = echoRequest(rec.pmtu);
      const back = travel(rec, t, "A", small, t.sendSmall(small.length));
      if (back) {
        rec.output.push(OUT.reply(back.length - 20, back.icmp!.seq!, back.ttl));
        rec.push(
          "arrive",
          "A",
          { packet: back, at: "A", toward: null, dropped: false },
          back,
          t.arriveReply(back.ttl),
        );
      }
    }
  }
  return rec.frames;
}

/* ---------- 장면 도우미 ---------- */

/** 칩에 쓸 짧은 이름 */
export function packetName(p: Packet, locale: Locale): string {
  const ko = locale === "ko";
  if (p.proto === 17)
    return ko ? `UDP 탐침 -> ${p.udp!.dstPort}` : `UDP probe -> ${p.udp!.dstPort}`;
  switch (p.icmp?.kind) {
    case "echoRequest":
      return ko ? "Echo 요청" : "Echo Request";
    case "echoReply":
      return ko ? "Echo 응답" : "Echo Reply";
    case "timeExceeded":
      return "Time Exceeded";
    case "portUnreachable":
      return "Port Unreachable";
    case "fragNeeded":
      return "Frag Needed";
    case "netUnreachable":
      return "Net Unreachable";
    default:
      return "IP";
  }
}

/** 오류 상자에 쓸 원래 데이터 앞 8바이트의 뜻 */
export function quotedHead(q: Quoted): string {
  return "srcPort" in q.head
    ? `UDP ${q.head.srcPort} -> ${q.head.dstPort}`
    : `Echo id ${q.head.ident} seq ${q.head.seq}`;
}

/** 스크린 리더와 e2e 용 장면 요약: "R2 timeExceeded ttl 1", 끝나면 "A arrive ..." */
export function stageSummary(s: IcmpState): string {
  const f = s.flight;
  if (!f) return s.event === "refuse" ? `A refuse pmtu ${s.pmtu}` : "start";
  const p = f.packet;
  const what = p.icmp ? `${p.icmp.type}/${p.icmp.code}` : `udp ${p.udp!.dstPort}`;
  return `${f.at} ${s.event} ${what} ttl ${p.ttl} len ${p.length}`;
}
