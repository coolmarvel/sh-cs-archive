// NAT 장면의 프레임. 공유기 R 의 NAPT 를 작은 엔진으로 실제로 돌린다: 나가는 패킷은 (안쪽, 상대) 로 줄을 찾고
// 없으면 바깥 포트를 골라 줄을 적은 뒤 출발지를 바꾼다. 들어오는 패킷은 (바깥, 상대) 로 줄을 찾아 목적지를 되돌리고,
// 줄이 없으면 포트 포워딩 규칙을 보고, 규칙도 없으면 안으로 보내지 않는다.
// 바깥 포트를 고를 때는 될 수 있으면 출발 포트를 그대로 쓰고(iptables-extensions(8) 의 SNAT), 답장 흐름이 겹치면
// 다른 포트를 쓴다. 어떤 포트를 고르는지는 구현이 정하므로 실험에서 본 값 3732 를 쓴다.
// 주소는 모두 문서용 예시(RFC 5737, RFC 1918)이고 체크섬은 실험에서 tcpdump 로 잡은 값이다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type NatScenario = "outbound" | "samePort" | "inbound";
export type Host = "A" | "B" | "R" | "S" | "C";
/** 패킷이 있는 곳: 안쪽 링크, R 안(표를 보는 중), 바깥 링크 */
export type Leg = "in" | "at" | "out";
export type Kind = "SYN" | "SYN-ACK" | "data";

export interface Ep {
  ip: string;
  port: number;
}

export interface Packet {
  kind: Kind;
  src: Ep;
  dst: Ep;
  from: Host;
  to: Host;
  leg: Leg;
  /** R 을 지나며 바뀐 칸 */
  changed: ("src" | "dst")[];
  /** 표에도 규칙에도 없어 안으로 보내지 못함 */
  blocked: boolean;
}

export interface NatRow {
  inside: Ep;
  outside: Ep;
  peer: Ep;
  via: "out" | "forward";
}

export interface Rule {
  port: number;
  to: Ep;
}

export interface NatState {
  scenario: NatScenario;
  packet: Packet | null;
  rows: NatRow[];
  /** 이번 단계에 새로 적은 줄, 찾아낸 줄 */
  newRow: number | null;
  hitRow: number | null;
  rule: Rule | null;
  ruleNew: boolean;
  /** R 이 내보낼 때 다시 계산한 값 (실험에서 잡은 값) */
  sums: string | null;
}

export const ADDR = {
  A: "192.168.0.10",
  B: "192.168.0.20",
  RIN: "192.168.0.1",
  ROUT: "198.51.100.40",
  S: "203.0.113.80",
  C: "192.0.2.77",
} as const;

export const ep = (ip: string, port: number): Ep => ({ ip, port });
export const epText = (e: Ep) => `${e.ip}:${e.port}`;
const same = (a: Ep, b: Ep) => a.ip === b.ip && a.port === b.port;

/** 겹칠 때 고르는 바깥 포트 (실험에서 리눅스가 B 에게 준 값) */
export const PICKED_PORTS = [3732] as const;

/** 시나리오에 나오는 호스트: 나머지는 흐리게 그린다 */
export const HOSTS_IN: Record<NatScenario, Host[]> = {
  outbound: ["A", "R", "S"],
  samePort: ["A", "B", "R", "S"],
  inbound: ["B", "R", "C"],
};

class Napt {
  rows: NatRow[] = [];
  rule: Rule | null = null;
  private picks = [...PICKED_PORTS];

  /** 안에서 나가는 패킷: 줄을 찾거나 적고 출발지를 바꾼다 */
  outgoing(src: Ep, dst: Ep): { out: Ep; row: number; isNew: boolean } {
    const found = this.rows.findIndex((r) => same(r.inside, src) && same(r.peer, dst));
    if (found >= 0) return { out: this.rows[found].outside, row: found, isNew: false };
    // 답장 흐름 (상대 -> 바깥) 이 이미 있는 줄과 겹치면 같은 포트를 쓸 수 없다
    const taken = (port: number) =>
      this.rows.some((r) => r.outside.port === port && same(r.peer, dst));
    const port = taken(src.port) ? this.picks.shift()! : src.port;
    const out = ep(ADDR.ROUT, port);
    this.rows.push({ inside: src, outside: out, peer: dst, via: "out" });
    return { out, row: this.rows.length - 1, isNew: true };
  }

  /** 바깥에서 들어오는 패킷: 줄을 찾고, 없으면 규칙, 규칙도 없으면 막는다 */
  incoming(src: Ep, dst: Ep): { to: Ep; row: number; isNew: boolean } | null {
    const found = this.rows.findIndex((r) => same(r.outside, dst) && same(r.peer, src));
    if (found >= 0) return { to: this.rows[found].inside, row: found, isNew: false };
    if (this.rule && dst.ip === ADDR.ROUT && dst.port === this.rule.port) {
      this.rows.push({ inside: this.rule.to, outside: dst, peer: src, via: "forward" });
      return { to: this.rule.to, row: this.rows.length - 1, isNew: true };
    }
    return null;
  }
}

type Step = Omit<NatState, "scenario" | "rows" | "rule"> & { caption: number };

function run(scenario: NatScenario): { state: NatState; caption: number }[] {
  const nat = new Napt();
  const out: { state: NatState; caption: number }[] = [];
  let caption = 0;
  const push = (s: Omit<Step, "caption">) =>
    out.push({
      state: {
        scenario,
        rows: nat.rows.map((r) => ({ ...r })),
        rule: nat.rule,
        ...s,
      },
      caption: caption++,
    });
  const none = { newRow: null, hitRow: null, ruleNew: false, sums: null };
  const pkt = (
    kind: Kind,
    src: Ep,
    dst: Ep,
    from: Host,
    to: Host,
    leg: Leg,
    changed: ("src" | "dst")[] = [],
    blocked = false,
  ): Packet => ({ kind, src, dst, from, to, leg, changed, blocked });

  const server = ep(ADDR.S, 443);
  /** 안쪽 호스트가 서버로 SYN 을 보내고 SYN-ACK 가 돌아오는 여섯 단계 */
  const connect = (host: "A" | "B", sums: string) => {
    const src = ep(ADDR[host], 50000);
    push({ ...none, packet: pkt("SYN", src, server, host, "R", "in") });
    const o = nat.outgoing(src, server);
    push({ ...none, packet: pkt("SYN", src, server, host, "R", "at"), newRow: o.row });
    push({ ...none, packet: pkt("SYN", o.out, server, "R", "S", "out", ["src"]), sums });
    push({ ...none, packet: pkt("SYN-ACK", server, o.out, "S", "R", "out") });
    const back = nat.incoming(server, o.out)!;
    push({ ...none, packet: pkt("SYN-ACK", server, o.out, "S", "R", "at"), hitRow: back.row });
    push({ ...none, packet: pkt("SYN-ACK", server, back.to, "R", host, "in", ["dst"]) });
    return o.out;
  };

  if (scenario === "outbound") {
    push({ ...none, packet: null });
    connect("A", "TTL 64 -> 63, IP beda -> 5631, TCP 1774 -> adca");
  } else if (scenario === "samePort") {
    const aOut = nat.outgoing(ep(ADDR.A, 50000), server).out;
    push({ ...none, packet: null });
    connect("B", "TCP 9c75 -> e792");
    // S 가 A 의 바깥 포트로 보낸 데이터는 A 에게
    const back = nat.incoming(server, aOut)!;
    push({
      ...none,
      packet: pkt("data", server, back.to, "R", "A", "in", ["dst"]),
      hitRow: back.row,
    });
  } else {
    const client = ep(ADDR.C, 40000);
    const pub = ep(ADDR.ROUT, 8080);
    push({ ...none, packet: null });
    push({ ...none, packet: pkt("SYN", client, pub, "C", "R", "out") });
    const blocked = nat.incoming(client, pub);
    if (blocked !== null) throw new Error("규칙 없이 들어온 연결이 통과했다");
    push({ ...none, packet: pkt("SYN", client, pub, "C", "R", "at", [], true) });
    nat.rule = { port: 8080, to: ep(ADDR.B, 80) };
    push({ ...none, packet: null, ruleNew: true });
    push({ ...none, packet: pkt("SYN", client, pub, "C", "R", "out") });
    const f = nat.incoming(client, pub)!;
    push({ ...none, packet: pkt("SYN", client, pub, "C", "R", "at"), newRow: f.row });
    push({ ...none, packet: pkt("SYN", client, f.to, "R", "B", "in", ["dst"]) });
    const reply = nat.outgoing(f.to, client);
    push({ ...none, packet: pkt("SYN-ACK", f.to, client, "B", "R", "in"), hitRow: reply.row });
    push({ ...none, packet: pkt("SYN-ACK", reply.out, client, "R", "C", "out", ["src"]) });
  }
  return out;
}

export const SCENARIO_LABELS: Record<Locale, Record<NatScenario, string>> = {
  ko: { outbound: "나가는 연결", samePort: "두 PC 같은 포트", inbound: "들어오는 연결" },
  en: {
    outbound: "Outgoing connection",
    samePort: "Two PCs, same port",
    inbound: "Incoming connection",
  },
};

export const NAT_TEXT = {
  ko: {
    inside: "안쪽 망",
    outside: "바깥",
    from: "출발",
    to: "도착",
    blocked: "안으로 보내지 않음",
    rule: "포트 포워딩",
    noRule: "포트 포워딩 규칙 없음",
    table: "R 의 NAT 표",
    empty: "(비어 있음)",
    head: { inside: "안쪽", outside: "바깥 (R)", peer: "상대", via: "종류" },
    via: { out: "나감", forward: "포워딩" },
    peer: "상대",
    kind: { SYN: "SYN", "SYN-ACK": "SYN-ACK", data: "데이터" } as Record<Kind, string>,
  },
  en: {
    inside: "inside",
    outside: "outside",
    from: "src",
    to: "dst",
    blocked: "not sent in",
    rule: "port forwarding",
    noRule: "no port forwarding rule",
    table: "R's NAT table",
    empty: "(empty)",
    head: { inside: "inside", outside: "outside (R)", peer: "peer", via: "type" },
    via: { out: "out", forward: "forward" },
    peer: "peer",
    kind: { SYN: "SYN", "SYN-ACK": "SYN-ACK", data: "data" } as Record<Kind, string>,
  },
} as const;

/** 캡션: 값이 모두 상수라 조사를 손으로 맞췄다(값 바로 뒤에 받침에 따라 바뀌는 조사를 두지 않는다) */
const CAPTIONS: Record<Locale, Record<NatScenario, string[]>> = {
  ko: {
    outbound: [
      "A 가 203.0.113.80:443 에 접속하려 한다. R 의 안쪽 주소는 192.168.0.1, 바깥 주소는 198.51.100.40 이고 NAT 표는 비어 있다",
      "A 가 SYN 을 보낸다. 목적지가 다른 망이라 기본 게이트웨이 R 에게 간다",
      "표에 없는 흐름이라 새 연결이다. 바깥 포트 50000 이 비어 있어 그대로 쓰고 줄을 적는다",
      "출발지를 198.51.100.40:50000 으로 바꿔 내보낸다. TTL 64 -> 63, IP 체크섬 beda -> 5631, TCP 체크섬 1774 -> adca",
      "S 는 198.51.100.40:50000 에서 온 연결로 보고 그 주소로 SYN-ACK 를 보낸다",
      "답장 흐름 203.0.113.80:443 -> 198.51.100.40:50000 으로 표를 찾으니 줄 1 이 맞는다",
      "목적지를 192.168.0.10:50000 으로 되돌려 A 에게 넘긴다. A 는 198.51.100.40 이라는 주소를 끝내 모른다",
    ],
    samePort: [
      "A 의 연결이 이미 표에 있다. B 도 같은 서버 203.0.113.80:443 에 접속하려 한다",
      "B 가 SYN 을 보낸다. 출발 포트가 A 와 같은 50000 이다",
      "새 연결이다. 50000 을 또 쓰면 답장 203.0.113.80:443 -> 198.51.100.40:50000 이 줄 1 과 겹친다. R 은 다른 포트 3732 를 고른다",
      "출발지를 198.51.100.40:3732 로 바꿔 내보낸다. 포트도 바뀌어 TCP 체크섬은 9c75 -> e792",
      "S 에게는 같은 주소 198.51.100.40 에서 온 두 연결이 포트 50000 과 3732 로 구별된다. S 가 3732 로 답한다",
      "3732 로 온 답은 줄 2 에 맞는다",
      "목적지를 192.168.0.20:50000 으로 되돌려 B 에게 넘긴다",
      "S 가 50000 으로 보낸 데이터는 줄 1 에 맞아 A 에게 간다. 두 PC 가 같은 포트를 써도 섞이지 않는다",
    ],
    inbound: [
      "바깥의 C 가 198.51.100.40:8080 에 접속하려 한다. 표는 비어 있고 포트 포워딩 규칙도 없다",
      "C 가 SYN 을 보낸다",
      "표에도 규칙에도 맞는 것이 없어 안쪽 누구에게 줄지 모른다. 안으로 보내지 않는다. RFC 5382 는 6초 동안 응답하지 말고, 그 뒤 ICMP 포트 도달 불가를 보내거나 조용히 버리라고 한다",
      "관리자가 포트 포워딩 규칙을 더한다. TCP 8080 번은 192.168.0.20:80 으로",
      "C 가 다시 SYN 을 보낸다",
      "규칙이 맞는다. R 은 이 연결의 줄을 적는다",
      "목적지만 192.168.0.20:80 으로 바꿔 B 에게 넘긴다. 출발지 192.0.2.77:40000 은 그대로라 B 는 C 의 주소를 본다",
      "B 가 SYN-ACK 를 보낸다. 목적지가 다른 망이라 R 에게 가고, R 은 줄 1 을 찾는다",
      "출발지를 198.51.100.40:8080 으로 되돌려 C 에게 보낸다. C 는 자기가 접속한 주소에서 답이 왔다고 본다",
    ],
  },
  en: {
    outbound: [
      "A wants to connect to 203.0.113.80:443. R is 192.168.0.1 inside and 198.51.100.40 outside, and the NAT table is empty",
      "A sends a SYN. The destination is on another network, so it goes to the default gateway R",
      "The flow is not in the table, so this is a new connection. Outside port 50000 is free, so R keeps it and writes a line",
      "R rewrites the source to 198.51.100.40:50000 and sends it out. TTL 64 -> 63, IP checksum beda -> 5631, TCP checksum 1774 -> adca",
      "S sees a connection from 198.51.100.40:50000 and sends its SYN-ACK there",
      "R looks up the reply flow 203.0.113.80:443 -> 198.51.100.40:50000 and line 1 matches",
      "R turns the destination back into 192.168.0.10:50000 and hands it to A. A never learns the address 198.51.100.40",
    ],
    samePort: [
      "A's connection is already in the table. B also wants to connect to the same server, 203.0.113.80:443",
      "B sends a SYN. Its source port is 50000, the same as A's",
      "A new connection. Using 50000 again would make the reply 203.0.113.80:443 -> 198.51.100.40:50000 collide with line 1, so R picks another port, 3732",
      "R rewrites the source to 198.51.100.40:3732 and sends it out. The port changed too, so the TCP checksum goes 9c75 -> e792",
      "To S, the two connections from the same address 198.51.100.40 differ by port, 50000 and 3732. S replies to 3732",
      "The reply to 3732 matches line 2",
      "R turns the destination back into 192.168.0.20:50000 and hands it to B",
      "Data S sends to 50000 matches line 1 and goes to A. Two PCs on the same port do not get mixed up",
    ],
    inbound: [
      "C outside wants to connect to 198.51.100.40:8080. The table is empty and there is no port forwarding rule",
      "C sends a SYN",
      "Nothing in the table or the rules matches, so R cannot tell which inside machine it is for and does not send it in. RFC 5382 says to stay silent for 6 seconds, then send ICMP Port Unreachable or drop it silently",
      "An administrator adds a port forwarding rule: TCP port 8080 goes to 192.168.0.20:80",
      "C sends the SYN again",
      "The rule matches. R writes a line for this connection",
      "R changes only the destination, to 192.168.0.20:80, and hands it to B. The source 192.0.2.77:40000 is unchanged, so B sees C's address",
      "B sends a SYN-ACK. The destination is on another network, so it goes to R, which finds line 1",
      "R turns the source back into 198.51.100.40:8080 and sends it to C. C sees the answer coming from the address it connected to",
    ],
  },
};

export function natFrames(scenario: NatScenario, locale: Locale): Frame<NatState>[] {
  const steps = run(scenario);
  const caps = CAPTIONS[locale][scenario];
  if (caps.length !== steps.length)
    throw new Error(`${scenario}: 캡션 ${caps.length}개, 단계 ${steps.length}개`);
  return steps.map(({ state, caption }) => ({ state, caption: caps[caption] }));
}
