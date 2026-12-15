// IP 헤더와 TTL 애니메이션의 프레임 생성기 (NET-004, CASE-029).
// 호스트 A 가 B 에게 옵션 없는 IPv4 패킷(안에 TCP 세그먼트, 데이터 HELLO)을 보내고 라우터 R1, R2, R3 을 지난다.
// 라우터마다: 받은 헤더의 체크섬을 검사하고(RFC 1812 5.2.2), TTL 을 1 줄이고(5.3.1), 0 이면 버리고
// ICMP Time Exceeded(Type 11, Code 0)를 보낸 곳에 보낸다. 0 이 아니면 체크섬을 다시 계산해 넘긴다(RFC 791 3.1).
// 체크섬은 RFC 1071 의 1의 보수 합을 실제로 계산한다. 자바로 치면 byte[] 를 16비트씩 더하는 정적 메서드다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Scenario = "ttl64" | "ttl2";

export type FieldKey =
  | "version"
  | "ihl"
  | "tos"
  | "totalLength"
  | "id"
  | "flags"
  | "fragOffset"
  | "ttl"
  | "protocol"
  | "checksum"
  | "src"
  | "dst";

export interface Header {
  version: number;
  ihl: number;
  tos: number;
  totalLength: number;
  id: number;
  /** 3비트: 예약, DF, MF. 0b010 = DF */
  flags: number;
  fragOffset: number;
  ttl: number;
  protocol: number;
  checksum: number;
  src: readonly [number, number, number, number];
  dst: readonly [number, number, number, number];
}

/** 길 위의 다섯 곳. 주소는 RFC 5737 문서용 블록에서 고른 예시 */
export const NODES = [
  { name: "A", addr: [192, 0, 2, 10] },
  { name: "R1", addr: [198, 51, 100, 1] },
  { name: "R2", addr: [198, 51, 100, 2] },
  { name: "R3", addr: [198, 51, 100, 3] },
  { name: "B", addr: [203, 0, 113, 20] },
] as const;

/** IP 헤더 20 + TCP 헤더 20 + HELLO 5 */
export const TCP_TOTAL_LENGTH = 45;
/** ICMP Time Exceeded 데이터그램: IP 헤더 20 + ICMP 헤더 8 + 원래 IP 헤더 20 + 원래 데이터 앞 64비트 8 (RFC 792) */
export const ICMP_TOTAL_LENGTH = 20 + 8 + 20 + 8;
/** 라우터가 만드는 ICMP 데이터그램의 TTL 과 Identification (설명용 예시 값) */
export const ICMP_TTL = 64;
export const ICMP_ID = 0;

export function headerBytes(h: Header): number[] {
  return [
    (h.version << 4) | h.ihl,
    h.tos,
    h.totalLength >> 8,
    h.totalLength & 0xff,
    h.id >> 8,
    h.id & 0xff,
    (h.flags << 5) | (h.fragOffset >> 8),
    h.fragOffset & 0xff,
    h.ttl,
    h.protocol,
    h.checksum >> 8,
    h.checksum & 0xff,
    ...h.src,
    ...h.dst,
  ];
}

/** 16비트 단어의 1의 보수 합 (넘친 자리올림은 맨 아래에 다시 더한다, RFC 1071) */
export function onesSum(bytes: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) {
    sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0);
    sum = (sum & 0xffff) + (sum >> 16);
  }
  return sum;
}

/** 헤더 체크섬: 체크섬 칸을 0 으로 두고 더한 합의 비트 반전 */
export function headerChecksum(h: Header): number {
  return ~onesSum(headerBytes({ ...h, checksum: 0 })) & 0xffff;
}

function withChecksum(h: Omit<Header, "checksum">): Header {
  const full = { ...h, checksum: 0 };
  return { ...full, checksum: headerChecksum(full) };
}

export function initialHeader(ttl: number): Header {
  return withChecksum({
    version: 4,
    ihl: 5,
    tos: 0,
    totalLength: TCP_TOTAL_LENGTH,
    id: 1,
    flags: 0b010,
    fragOffset: 0,
    ttl,
    protocol: 6,
    src: NODES[0].addr,
    dst: NODES[4].addr,
  });
}

export type What = "build" | "verify" | "forward" | "drop" | "icmp" | "deliver";
export type PacketKind = "ip" | "icmp";

export interface IpTtlState {
  scenario: Scenario;
  /** 패킷 위치: 0 = A, 1 = R1, ... 4 = B. 0.5 처럼 사이 값은 두 곳 사이 길 위 */
  pos: number;
  kind: PacketKind;
  dropped: boolean;
  /** 지금 일하는 곳 (없으면 null) */
  at: number | null;
  header: Header;
  /** 이번 단계에 바뀐 필드와 그 앞 값 */
  changed: FieldKey[];
  prev: Partial<Record<FieldKey, number>>;
  /** 라우터, 받는 쪽의 체크섬 검사: 체크섬 칸까지 넣어 더한 1의 보수 합 */
  verify: number | null;
  what: What;
}

export const hex4 = (n: number) => `0x${n.toString(16).toUpperCase().padStart(4, "0")}`;
export const addr = (a: readonly number[]) => a.join(".");

const TEXT = {
  ko: {
    build: (h: Header) =>
      `A 가 헤더를 만든다: Version 4, IHL 5(20바이트), Total Length ${h.totalLength}, TTL ${h.ttl}, Protocol 6(TCP). 체크섬 칸을 0 으로 두고 1의 보수 합을 반전한 ${hex4(h.checksum)} 를 넣는다`,
    verify: (node: string, sum: number) =>
      `${node} 가 받은 헤더를 검사한다: 체크섬 칸까지 16비트 단어 10개를 1의 보수로 더하면 ${hex4(sum)}. 비트가 모두 1 이라 통과`,
    forward: (node: string, from: number, to: number, c0: number, c1: number) =>
      `${node} 가 TTL 을 ${from} 에서 ${to} 로 줄이고, 헤더가 바뀌었으니 체크섬을 다시 계산한다(${hex4(c0)} -> ${hex4(c1)}). 그리고 다음 곳으로 넘긴다`,
    drop: (node: string) =>
      `${node} 가 TTL 을 1 에서 0 으로 줄였다. 0 이 되었으므로 패킷을 버린다. 체크섬은 다시 계산하지 않는다(넘기지 않으니까)`,
    icmp: (node: string, h: Header) =>
      `${node} 가 보낸 곳 A 에게 ICMP Time Exceeded(Type 11, Code 0)를 보낸다. 새 IP 데이터그램이다: 출발 ${addr(h.src)}(${node}), 도착 ${addr(h.dst)}(A), Protocol 1(ICMP), Total Length ${h.totalLength}(IP 헤더 20 + ICMP 헤더 8 + 버린 패킷의 IP 헤더 20 + 데이터 앞 8). TTL ${h.ttl} 은 예시 값`,
    icmpForward: (from: number, to: number) =>
      `R1 은 이 ICMP 데이터그램도 똑같이 다룬다: 검사하고 TTL 을 ${from} 에서 ${to} 로 줄이고 체크섬을 다시 계산해 A 로 넘긴다`,
    deliverTcp: (h: Header) =>
      `B 가 받는다: 체크섬 검사 통과, 도착 주소가 자기 주소. TTL 은 ${h.ttl}(라우터 셋을 지나 3 줄었다). Protocol 6 을 보고 헤더 20바이트를 뗀 나머지를 TCP 에 넘긴다`,
    deliverIcmp: () =>
      `A 가 ICMP Time Exceeded 를 받는다. 출발 주소 198.51.100.2 로 "두 번째 홉에는 R2 가 있다"를 알게 된다. 메시지 안의 원래 IP 헤더와 TCP 포트로 어느 소켓이 보낸 패킷이었는지 찾는다`,
  },
  en: {
    build: (h: Header) =>
      `A builds the header: Version 4, IHL 5 (20 bytes), Total Length ${h.totalLength}, TTL ${h.ttl}, Protocol 6 (TCP). With the checksum field set to 0, the inverted ones' complement sum ${hex4(h.checksum)} goes in`,
    verify: (node: string, sum: number) =>
      `${node} checks the header it received: the ones' complement sum of the 10 16-bit words, checksum included, is ${hex4(sum)}. All bits are 1, so it passes`,
    forward: (node: string, from: number, to: number, c0: number, c1: number) =>
      `${node} decrements TTL from ${from} to ${to}. The header changed, so the checksum is computed again (${hex4(c0)} -> ${hex4(c1)}). Then it forwards the packet`,
    drop: (node: string) =>
      `${node} decrements TTL from 1 to 0. It reached 0, so the packet is discarded. The checksum is not recomputed (nothing is forwarded)`,
    icmp: (node: string, h: Header) =>
      `${node} sends ICMP Time Exceeded (Type 11, Code 0) to the source, A. It is a new IP datagram: source ${addr(h.src)} (${node}), destination ${addr(h.dst)} (A), Protocol 1 (ICMP), Total Length ${h.totalLength} (IP header 20 + ICMP header 8 + the dropped packet's IP header 20 + its first 8 data bytes). TTL ${h.ttl} is an example value`,
    icmpForward: (from: number, to: number) =>
      `R1 treats this ICMP datagram the same way: it checks it, decrements TTL from ${from} to ${to}, recomputes the checksum and forwards it to A`,
    deliverTcp: (h: Header) =>
      `B receives it: the checksum passes and the destination is its own address. TTL is ${h.ttl} (three routers took off 3). Protocol 6 says to strip the 20-byte header and hand the rest to TCP`,
    deliverIcmp: () =>
      `A receives ICMP Time Exceeded. From the source address 198.51.100.2 it learns "R2 is the second hop". The original IP header and TCP ports inside the message tell it which socket sent the packet`,
  },
} as const;

export function ipTtlFrames(scenario: Scenario, locale: Locale): Frame<IpTtlState>[] {
  const t = TEXT[locale];
  const frames: Frame<IpTtlState>[] = [];
  const push = (state: Omit<IpTtlState, "scenario">, caption: string) =>
    frames.push({ state: { scenario, ...state }, caption });

  let h = initialHeader(scenario === "ttl64" ? 64 : 2);
  push(
    {
      pos: 0,
      kind: "ip",
      dropped: false,
      at: 0,
      header: h,
      changed: ["ttl", "checksum"],
      prev: {},
      verify: null,
      what: "build",
    },
    t.build(h),
  );

  for (let r = 1; r <= 3; r++) {
    const name = NODES[r].name;
    const sum = onesSum(headerBytes(h));
    push(
      {
        pos: r,
        kind: "ip",
        dropped: false,
        at: r,
        header: h,
        changed: ["checksum"],
        prev: {},
        verify: sum,
        what: "verify",
      },
      t.verify(name, sum),
    );
    const ttl = h.ttl - 1;
    if (ttl === 0) {
      const dead = { ...h, ttl };
      push(
        {
          pos: r,
          kind: "ip",
          dropped: true,
          at: r,
          header: dead,
          changed: ["ttl"],
          prev: { ttl: h.ttl },
          verify: null,
          what: "drop",
        },
        t.drop(name),
      );
      // ICMP Time Exceeded: 라우터가 새 데이터그램을 만들어 보낸 곳으로
      let icmp = withChecksum({
        version: 4,
        ihl: 5,
        tos: 0,
        totalLength: ICMP_TOTAL_LENGTH,
        id: ICMP_ID,
        flags: 0,
        fragOffset: 0,
        ttl: ICMP_TTL,
        protocol: 1,
        src: NODES[r].addr,
        dst: NODES[0].addr,
      });
      push(
        {
          pos: r,
          kind: "icmp",
          dropped: false,
          at: r,
          header: icmp,
          changed: ["totalLength", "id", "flags", "ttl", "protocol", "checksum", "src", "dst"],
          prev: {},
          verify: null,
          what: "icmp",
        },
        t.icmp(name, icmp),
      );
      // 돌아가는 길의 라우터도 TTL 을 줄이고 체크섬을 다시 계산한다
      for (let back = r - 1; back >= 1; back--) {
        const next = withChecksum({ ...icmp, ttl: icmp.ttl - 1 });
        push(
          {
            pos: back - 0.5,
            kind: "icmp",
            dropped: false,
            at: back,
            header: next,
            changed: ["ttl", "checksum"],
            prev: { ttl: icmp.ttl, checksum: icmp.checksum },
            verify: null,
            what: "forward",
          },
          t.icmpForward(icmp.ttl, next.ttl),
        );
        icmp = next;
      }
      push(
        {
          pos: 0,
          kind: "icmp",
          dropped: false,
          at: 0,
          header: icmp,
          changed: [],
          prev: {},
          verify: onesSum(headerBytes(icmp)),
          what: "deliver",
        },
        t.deliverIcmp(),
      );
      return frames;
    }
    const next = withChecksum({ ...h, ttl });
    push(
      {
        pos: r + 0.5,
        kind: "ip",
        dropped: false,
        at: r,
        header: next,
        changed: ["ttl", "checksum"],
        prev: { ttl: h.ttl, checksum: h.checksum },
        verify: null,
        what: "forward",
      },
      t.forward(name, h.ttl, ttl, h.checksum, next.checksum),
    );
    h = next;
  }
  push(
    {
      pos: 4,
      kind: "ip",
      dropped: false,
      at: 4,
      header: h,
      changed: [],
      prev: {},
      verify: onesSum(headerBytes(h)),
      what: "deliver",
    },
    t.deliverTcp(h),
  );
  return frames;
}
