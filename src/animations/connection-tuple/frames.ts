// 연결을 가르는 네 값 (NET-013). 들어온 조각의 네 값, 곧 도착과 출발의 주소와 포트를 소켓마다의 값과 맞춘다.
// 모두 맞는 연결 소켓이 없고 연결 요청 SYN 이면 듣는 소켓이 받는다. 자바로 치면 Map<네 값의 record, Socket> 에서 찾는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 문서용 주소 (RFC 5737) */
export const SERVER = { addr: "198.51.100.20", port: 8080 } as const;
export const PC1 = "192.0.2.10";
export const PC2 = "203.0.113.7";

export type SockId = "A" | "B" | "C" | "D" | "L";
export interface Sock {
  id: SockId;
  /** 상대. 듣는 소켓은 비어 있다 */
  peer: { addr: string; port: number } | null;
}
export interface Segment {
  n: number;
  from: { addr: string; port: number };
  /** 연결 요청인가 */
  syn: boolean;
}

/** 값을 하나씩 견주어 남는 소켓. 커널은 한 번에 찾지만 결과는 같다 */
export function match(socks: readonly Sock[], seg: Segment, upTo: "dst" | "addr" | "port"): Sock[] {
  // 이 장면의 소켓은 모두 서버의 같은 주소와 포트에 있어 도착 쪽 두 값은 언제나 맞는다
  const conns = socks.filter((s) => s.peer !== null);
  if (upTo === "dst") return conns;
  const byAddr = conns.filter((s) => s.peer!.addr === seg.from.addr);
  return upTo === "addr" ? byAddr : byAddr.filter((s) => s.peer!.port === seg.from.port);
}

/** 조각을 받을 소켓. 네 값이 맞는 연결이 먼저이고, 없으면 연결 요청만 듣는 소켓이 받는다 */
export function receiver(socks: readonly Sock[], seg: Segment): Sock | null {
  const [conn] = match(socks, seg, "port");
  if (conn) return conn;
  return seg.syn ? (socks.find((s) => s.peer === null) ?? null) : null;
}

export interface ConnectionTupleState {
  socks: readonly Sock[];
  segment: Segment | null;
  /** 여기까지 견준 칸 */
  compared: "dst" | "addr" | "port" | null;
  /** 아직 남은 소켓. null 이면 견주는 중이 아니다 */
  left: readonly SockId[] | null;
  got: SockId | null;
  look: "shared" | "peer" | null;
}

export function describe(s: ConnectionTupleState): string {
  return [
    `${SERVER.addr}:${SERVER.port}`,
    s.socks.map((k) => `${k.id}=${k.peer ? `${k.peer.addr}:${k.peer.port}` : "*"}`).join(" "),
    ...(s.segment
      ? [`${s.segment.syn ? "SYN" : "data"} from ${s.segment.from.addr}:${s.segment.from.port}`]
      : []),
    ...(s.left ? [`compared ${s.compared}, left ${s.left.join(",") || "none"}`] : []),
    ...(s.got ? [`taken by ${s.got}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ConnectionTupleState>[] {
  const frames: Frame<ConnectionTupleState>[] = [];
  let socks: Sock[] = [
    { id: "A", peer: { addr: PC1, port: 50000 } },
    { id: "B", peer: { addr: PC1, port: 50001 } },
    { id: "C", peer: { addr: PC2, port: 50000 } },
    { id: "L", peer: null },
  ];
  let segment: Segment | null = null;
  const push = (
    next: Partial<Pick<ConnectionTupleState, "compared" | "got" | "look">>,
    ko: string,
    en: string,
  ) => {
    const compared = next.compared ?? null;
    frames.push({
      state: {
        socks,
        segment,
        compared,
        left: compared && segment ? match(socks, segment, compared).map((k) => k.id) : null,
        got: null,
        look: null,
        ...next,
      },
      caption: locale === "ko" ? ko : en,
    });
  };

  push(
    { look: "shared" },
    "서버의 한 포트에 소켓이 넷 있습니다. 왼쪽은 넷이 함께 쓰는 서버의 주소와 포트입니다.",
    "One port of the server has four sockets. On the left is what all four share: its address and port.",
  );
  push(
    { look: "peer" },
    "서로 다른 것은 상대입니다. A 와 B 는 한 PC 의 두 프로그램이고 C 는 다른 PC 입니다.",
    "What differs is the peer. A and B are two programs on one PC, and C is on another PC.",
  );
  segment = { n: 1, from: { addr: PC1, port: 50001 }, syn: false };
  push(
    { compared: "dst" },
    "조각이 하나 옵니다. 도착 주소와 포트는 모두 같아서 그것만으로는 못 고릅니다.",
    "A segment arrives. Its destination is the same for all, so that alone cannot decide.",
  );
  push(
    { compared: "addr" },
    "출발 주소를 견줍니다. C 가 빠지고 A 와 B 가 남습니다.",
    "Compare the source address: C drops out, A and B are left.",
  );
  push(
    { compared: "port", got: receiver(socks, segment)!.id },
    "출발 포트까지 맞는 것은 B 하나입니다. 데이터는 B 의 소켓으로 갑니다.",
    "Only B has the same source port too, so the data goes to B's socket.",
  );
  segment = { n: 2, from: { addr: PC2, port: 50000 }, syn: false };
  push(
    { compared: "dst" },
    "다음 조각은 50000번에서 왔습니다. A 도 C 도 상대 포트가 50000 입니다.",
    "The next segment comes from port 50000. Both A and C have peer port 50000.",
  );
  push(
    { compared: "port", got: receiver(socks, segment)!.id },
    "출발 주소가 달라 C 의 것입니다. 네 값 가운데 하나만 달라도 다른 연결입니다.",
    "The source address makes it C's. One different value out of four is a different connection.",
  );
  segment = { n: 3, from: { addr: PC2, port: 50001 }, syn: true };
  push(
    { compared: "port" },
    "이번에는 연결 요청 SYN 입니다. 네 값이 모두 맞는 연결이 없습니다.",
    "Now a connection request, a SYN. No connection matches all four values.",
  );
  push(
    { got: receiver(socks, segment)!.id },
    "그러면 상대 칸이 빈 듣는 소켓이 받습니다. 상대가 누구든 요청을 받는 소켓입니다.",
    "So the listening socket takes it. Its peer is empty: it accepts requests from anyone.",
  );
  socks = [
    ...socks.filter((k) => k.peer),
    { id: "D", peer: { ...segment.from } },
    ...socks.filter((k) => !k.peer),
  ];
  segment = null;
  push(
    { got: "D" },
    "연결이 맺어지면 새 네 값을 가진 소켓 D 가 생깁니다. 포트는 여전히 하나입니다.",
    "Once connected, there is a socket D with four values of its own, still on the same port.",
  );
  return [{ label: locale === "ko" ? "네 값" : "Four values", frames }];
}
