// 이더넷과 ARP 애니메이션의 프레임 생성기 (NET-005, CASE-056, CASE-057, CASE-058).
// 스위치 하나에 호스트 A, B, C 와 라우터 R 이 붙은 192.168.0.0/24 랜에서 프레임이 오가는 길을 단계마다 기록한다.
// A 의 ARP 캐시는 자바로 치면 Map<InetAddress, MacAddress>, 스위치 MAC 표는 Map<MacAddress, Integer>(포트)이고
// 스위치는 받은 프레임의 출발지 MAC 으로 표를 배우고 목적지 MAC 으로 보낼 포트를 고른다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ArpScenario = "arp" | "switch" | "gateway";

export interface Host {
  name: string;
  ip: string;
  mac: string;
}

/** 호스트 순서 = 스위치 포트 순서 (포트 번호 = 위치 + 1) */
export const HOSTS: readonly Host[] = [
  { name: "A", ip: "192.168.0.10", mac: "02:00:00:00:00:0a" },
  { name: "B", ip: "192.168.0.20", mac: "02:00:00:00:00:0b" },
  { name: "C", ip: "192.168.0.30", mac: "02:00:00:00:00:0c" },
  { name: "R", ip: "192.168.0.1", mac: "02:00:00:00:00:01" },
];
export const BROADCAST = "ff:ff:ff:ff:ff:ff";
export const PREFIX = 24;
/** 다른 네트워크의 주소: RFC 5737 문서용 주소 (IP 헤더 레슨과 같은 값) */
export const REMOTE_IP = "203.0.113.20";
export const ETH_ARP = "0x0806";
export const ETH_IPV4 = "0x0800";

export interface EthFrame {
  dst: string;
  src: string;
  type: string;
  payload: string;
}

/** 선 위의 프레임: 호스트 위치 link 의 선, down = 호스트에서 스위치로, up = 스위치에서 호스트로 */
export interface Chip {
  link: number;
  dir: "down" | "up";
  kind: "arp" | "ip";
}

export interface ArpRow {
  ip: string;
  mac: string;
}
export interface MacRow {
  mac: string;
  port: number;
}

export type ArpEvent =
  "start" | "send" | "learn" | "flood" | "forward" | "ignore" | "reply" | "cache" | "check" | "end";

export interface ArpState {
  scenario: ArpScenario;
  event: ArpEvent;
  frame: EthFrame | null;
  chips: Chip[];
  /** 왼쪽 표에 보이는 ARP 캐시의 주인(호스트 위치)과 그 캐시 */
  cacheOwner: number;
  arpCache: ArpRow[];
  macTable: MacRow[];
  /** 방금 생긴 줄 */
  newIp: string | null;
  newMac: string | null;
  /** 방금 배운 포트 */
  learnPort: number | null;
  /** 스위치 옆 판단 두 줄 */
  decision: [string, string] | null;
  /** 프레임을 버린 호스트, IP 가 맞는 호스트, 보내는 호스트 */
  dim: number[];
  ring: number | null;
  sender: number | null;
}

/** 같은 네트워크인가: 앞 prefix 비트가 같은지 */
export function sameNetwork(a: string, b: string, prefix: number): boolean {
  const n = (ip: string) => ip.split(".").reduce((v, o) => v * 256 + Number(o), 0);
  // 뒤 (32 - prefix) 비트를 버린 몫이 같으면 같은 네트워크 (자바의 (a & mask) == (b & mask))
  const size = 2 ** (32 - prefix);
  return Math.floor(n(a) / size) === Math.floor(n(b) / size);
}

export const shortMac = (mac: string) => mac.slice(-2);

const TEXT = {
  ko: {
    startArp: "보낼 곳: 192.168.0.20(같은 네트워크). A 의 ARP 캐시가 비어 있어 B 의 MAC 을 모른다",
    request: (ip: string) =>
      `A 가 ARP 요청을 브로드캐스트한다. 목적지 MAC 은 ff:ff:ff:ff:ff:ff, 묻는 IP: ${ip}`,
    learnFlood: (p: number) =>
      `스위치가 출발지 MAC 으로 배운다: 0a = 포트 ${p}. 목적지가 브로드캐스트라 나머지 포트로 모두 보낸다`,
    flood: "포트 2, 3, 4 로 같은 프레임이 나간다(넘쳐 보내기)",
    ignore: (who: string, target: string, ip: string, mac: string) =>
      `${who}: 묻는 IP 가 자기 것이 아니라 버린다. ${target}: 자기 IP 라 답하고, 요청의 보낸 쪽(${ip} = ${mac})도 자기 캐시에 적어 둔다(RFC 826)`,
    reply: (ip: string, mac: string) => `ARP 응답은 A 에게만(유니캐스트): ${ip} 의 MAC 은 ${mac}`,
    learnForward: (mac: string, p: number, to: number) =>
      `스위치가 배운다: ${mac} = 포트 ${p}. 목적지 0a 가 표에 있어 포트 ${to} 로만 보낸다`,
    forwardTo: (p: number) => `포트 ${p} 로만 나간다. 다른 호스트는 이 프레임을 보지 못한다`,
    cache: (ip: string, mac: string) =>
      `A 가 ARP 캐시에 적는다: ${ip} = ${mac}. 다음부터는 묻지 않는다`,
    sendIp: (dstIp: string, dstMac: string) =>
      `이제 IP 패킷을 이더넷 프레임에 싸서 보낸다. 타입 0x0800(IPv4), 목적지 MAC ${dstMac}, IP 목적지 ${dstIp}`,
    forwardKnown: (mac: string, p: number) => `목적지 ${mac}: 표에 있다. 포트 ${p} 로만 보낸다`,
    endArp: "끝. ARP 한 번(요청 브로드캐스트, 응답 유니캐스트) 뒤 IP 프레임은 B 에게만 갔다",
    startSwitch:
      "스위치를 막 켜서 MAC 표가 비었다. C 와 B 는 ARP 를 마쳐 서로의 MAC 을 이미 안다(C 의 캐시에 B 가 있다)",
    cSends: "C 가 B 에게 IP 프레임을 보낸다. 목적지 MAC 은 B 의 0b(브로드캐스트가 아니다)",
    learnUnknown: (mac: string, p: number, dst: string) =>
      `스위치가 배운다: ${mac} = 포트 ${p}. 목적지 ${dst}: 표에 없다. 어느 포트인지 모르니 들어온 포트만 빼고 모두 보낸다`,
    floodUnknown: (ports: string) =>
      `포트 ${ports} 로 나간다(모르는 목적지 넘쳐 보내기). 브로드캐스트가 아니라 목적지가 한 곳인 프레임이다`,
    drop: (who: string, dst: string, target: string) =>
      `${who}: 목적지 MAC ${dst} 가 자기 것이 아니라 버린다(랜 카드가 거른다). ${target}: 자기 MAC 이라 받는다`,
    bReplies: "B 가 C 에게 답한다. 목적지 MAC 은 C 의 0c",
    learnKnownTo: (mac: string, p: number, dst: string, to: number) =>
      `스위치가 배운다: ${mac} = 포트 ${p}. 목적지 ${dst}: 방금 배운 줄이 있어 포트 ${to} 로만 보낸다`,
    forwardOnly: (p: number) => `포트 ${p} 로만 나간다. A 와 R 은 이 프레임을 보지 못한다`,
    cAgain: "C 가 B 에게 한 번 더 보낸다",
    learnKnown: (mac: string, p: number, to: number) =>
      `배움: ${mac} = 포트 ${p}. 목적지 0b 가 표에 있다: 포트 ${to} 로만`,
    endSwitch:
      "끝. 표 0c = 3, 0b = 2. 처음 한 번은 표에 없어 넘쳤지만 답이 오간 뒤로는 한 포트로만 간다. 오래 쓰지 않은 줄은 지운다(잊기)",
    startGw: (ip: string) =>
      `보낼 곳: ${ip}. A 의 네트워크 192.168.0.0/24 밖이다(앞 24비트가 다름). 그래서 기본 게이트웨이 192.168.0.1 의 MAC 을 묻는다`,
    endGw: (ip: string) =>
      `끝. 프레임의 목적지 MAC 은 라우터(01), IP 목적지는 그대로 ${ip}. 라우터가 다음 구간에서 새 프레임으로 다시 싼다`,
    // 스위치 판단 두 줄
    dLearn: (mac: string, p: number) => `배움 ${mac} = 포트 ${p}`,
    dBroadcast: (ports: string) => `브로드캐스트: ${ports} 에 보냄`,
    dKnown: (mac: string, p: number) => `아는 목적지 ${mac}: ${p} 에만 보냄`,
    dUnknown: (mac: string, ports: string) => `모르는 목적지 ${mac}: ${ports} 에 보냄`,
  },
  en: {
    startArp:
      "Destination: 192.168.0.20 (same network). A's ARP cache is empty, so A does not know B's MAC",
    request: (ip: string) =>
      `A broadcasts an ARP request. Destination MAC ff:ff:ff:ff:ff:ff, asking for ${ip}`,
    learnFlood: (p: number) =>
      `The switch learns from the source MAC: 0a is behind port ${p}. The destination is broadcast, so it sends to every other port`,
    flood: "The same frame goes out of ports 2, 3 and 4 (flooding)",
    ignore: (who: string, target: string, ip: string, mac: string) =>
      `${who}: not their IP, so they drop it. ${target}: its own IP, so it answers and also writes the request's sender (${ip} = ${mac}) into its own cache (RFC 826)`,
    reply: (ip: string, mac: string) =>
      `The ARP reply goes to A only (unicast): ${ip} is at ${mac}`,
    learnForward: (mac: string, p: number, to: number) =>
      `The switch learns: ${mac} is behind port ${p}. Destination 0a is in the table, so it goes out of port ${to} only`,
    forwardTo: (p: number) => `Out of port ${p} only. No other host sees this frame`,
    cache: (ip: string, mac: string) =>
      `A writes it in its ARP cache: ${ip} = ${mac}. No need to ask next time`,
    sendIp: (dstIp: string, dstMac: string) =>
      `Now the IP packet is wrapped in an Ethernet frame. Type 0x0800 (IPv4), destination MAC ${dstMac}, IP destination ${dstIp}`,
    forwardKnown: (mac: string, p: number) =>
      `Destination ${mac} is in the table: out of port ${p} only`,
    endArp:
      "Done. After one ARP exchange (broadcast request, unicast reply) the IP frame went to B only",
    startSwitch:
      "The switch was just turned on, so its MAC table is empty. C and B finished ARP earlier and know each other's MAC (B is in C's cache)",
    cSends: "C sends an IP frame to B. The destination MAC is B's 0b (not broadcast)",
    learnUnknown: (mac: string, p: number, dst: string) =>
      `The switch learns: ${mac} is behind port ${p}. Destination ${dst} is not in the table. Not knowing the port, it sends to every port except the one it came in on`,
    floodUnknown: (ports: string) =>
      `Out of ports ${ports} (unknown unicast flooding). This is not a broadcast: the frame has one destination`,
    drop: (who: string, dst: string, target: string) =>
      `${who}: destination MAC ${dst} is not theirs, so they drop it (the network card filters it). ${target}: its own MAC, so it takes it`,
    bReplies: "B answers C. The destination MAC is C's 0c",
    learnKnownTo: (mac: string, p: number, dst: string, to: number) =>
      `The switch learns: ${mac} is behind port ${p}. Destination ${dst} was just learned, so it goes out of port ${to} only`,
    forwardOnly: (p: number) => `Out of port ${p} only. A and R never see this frame`,
    cAgain: "C sends to B once more",
    learnKnown: (mac: string, p: number, to: number) =>
      `Learn: ${mac} is behind port ${p}. Destination 0b is in the table: port ${to} only`,
    endSwitch:
      "Done. Table 0c = 3, 0b = 2. The first frame was flooded because its destination was not in the table, but once replies flowed each frame goes to one port. Entries unused for a while are removed (aging)",
    startGw: (ip: string) =>
      `Destination: ${ip}. It is outside A's network 192.168.0.0/24 (the first 24 bits differ), so A asks for the MAC of the default gateway 192.168.0.1`,
    endGw: (ip: string) =>
      `Done. The frame's destination MAC is the router (01), but the IP destination stays ${ip}. The router wraps it in a new frame for the next hop`,
    dLearn: (mac: string, p: number) => `learn ${mac} = port ${p}`,
    dBroadcast: (ports: string) => `broadcast: send to ${ports}`,
    dKnown: (mac: string, p: number) => `known ${mac}: send to ${p} only`,
    dUnknown: (mac: string, ports: string) => `unknown ${mac}: flood to ${ports}`,
  },
} as const;

class Recorder {
  frames: Frame<ArpState>[] = [];
  state: ArpState;
  constructor(scenario: ArpScenario, cacheOwner = 0, arpCache: ArpRow[] = []) {
    this.state = {
      scenario,
      event: "start",
      frame: null,
      chips: [],
      cacheOwner,
      arpCache,
      macTable: [],
      newIp: null,
      newMac: null,
      learnPort: null,
      decision: null,
      dim: [],
      ring: null,
      sender: null,
    };
  }
  push(patch: Partial<ArpState>, caption: string) {
    this.state = {
      ...this.state,
      newIp: null,
      newMac: null,
      learnPort: null,
      decision: null,
      dim: [],
      ring: null,
      ...patch,
    };
    const s = this.state;
    this.frames.push({
      state: {
        ...s,
        chips: s.chips.map((c) => ({ ...c })),
        arpCache: s.arpCache.map((r) => ({ ...r })),
        macTable: s.macTable.map((r) => ({ ...r })),
        frame: s.frame ? { ...s.frame } : null,
        dim: [...s.dim],
      },
      caption,
    });
  }
}

const portOf = (table: readonly MacRow[], mac: string) =>
  table.find((r) => r.mac === mac)?.port ?? null;
const learn = (table: readonly MacRow[], mac: string, port: number): MacRow[] =>
  portOf(table, mac) === null ? [...table, { mac, port }] : [...table];

/** ARP 한 번: from 이 target IP 의 MAC 을 묻고 답을 받아 캐시에 적는다. 스위치 표도 함께 배운다 */
function arpExchange(r: Recorder, locale: Locale, from: number, target: number) {
  const t = TEXT[locale];
  const a = HOSTS[from];
  const b = HOSTS[target];
  const others = HOSTS.map((_, i) => i).filter((i) => i !== from);
  const request: EthFrame = {
    dst: BROADCAST,
    src: a.mac,
    type: ETH_ARP,
    payload: `who-has ${b.ip} tell ${a.ip}`,
  };
  r.push(
    {
      event: "send",
      frame: request,
      chips: [{ link: from, dir: "down", kind: "arp" }],
      sender: from,
    },
    t.request(b.ip),
  );
  const macTable = learn(r.state.macTable, a.mac, from + 1);
  const ports = others.map((i) => i + 1).join(", ");
  r.push(
    {
      event: "learn",
      macTable,
      newMac: a.mac,
      learnPort: from + 1,
      chips: [],
      decision: [t.dLearn(shortMac(a.mac), from + 1), t.dBroadcast(ports)],
    },
    t.learnFlood(from + 1),
  );
  r.push(
    {
      event: "flood",
      chips: others.map((i) => ({ link: i, dir: "up" as const, kind: "arp" as const })),
    },
    t.flood,
  );
  const ignored = others.filter((i) => i !== target);
  r.push(
    { event: "ignore", chips: [], dim: ignored, ring: target },
    t.ignore(
      ignored.map((i) => HOSTS[i].name).join(locale === "ko" ? ", " : " and "),
      b.name,
      a.ip,
      shortMac(a.mac),
    ),
  );
  const reply: EthFrame = {
    dst: a.mac,
    src: b.mac,
    type: ETH_ARP,
    payload: `${b.ip} is-at ${b.mac}`,
  };
  r.push(
    {
      event: "reply",
      frame: reply,
      chips: [{ link: target, dir: "down", kind: "arp" }],
      sender: target,
    },
    t.reply(b.ip, b.mac),
  );
  const table2 = learn(r.state.macTable, b.mac, target + 1);
  r.push(
    {
      event: "learn",
      macTable: table2,
      newMac: b.mac,
      learnPort: target + 1,
      chips: [],
      decision: [t.dLearn(shortMac(b.mac), target + 1), t.dKnown(shortMac(a.mac), from + 1)],
    },
    t.learnForward(shortMac(b.mac), target + 1, from + 1),
  );
  r.push(
    { event: "forward", chips: [{ link: from, dir: "up", kind: "arp" }] },
    t.forwardTo(from + 1),
  );
  r.push(
    {
      event: "cache",
      chips: [],
      arpCache: [...r.state.arpCache, { ip: b.ip, mac: b.mac }],
      newIp: b.ip,
      sender: null,
    },
    t.cache(b.ip, b.mac),
  );
}

/** 알고 있는 MAC 으로 IP 프레임 보내기 */
function sendIp(
  r: Recorder,
  locale: Locale,
  from: number,
  toMac: string,
  dstIp: string,
  caption: string,
) {
  const t = TEXT[locale];
  const a = HOSTS[from];
  const frame: EthFrame = {
    dst: toMac,
    src: a.mac,
    type: ETH_IPV4,
    payload: `IPv4 ${a.ip} > ${dstIp}`,
  };
  r.push(
    { event: "send", frame, chips: [{ link: from, dir: "down", kind: "ip" }], sender: from },
    caption,
  );
  const macTable = learn(r.state.macTable, a.mac, from + 1);
  const learned = portOf(r.state.macTable, a.mac) === null;
  const to = portOf(macTable, toMac)!;
  r.push(
    {
      event: "forward",
      macTable,
      newMac: learned ? a.mac : null,
      learnPort: learned ? from + 1 : null,
      chips: [{ link: to - 1, dir: "up", kind: "ip" }],
      decision: [learned ? t.dLearn(shortMac(a.mac), from + 1) : "", t.dKnown(shortMac(toMac), to)],
    },
    learned ? t.learnKnown(shortMac(a.mac), from + 1, to) : t.forwardKnown(shortMac(toMac), to),
  );
}

function arpFrames(locale: Locale): Frame<ArpState>[] {
  const t = TEXT[locale];
  const r = new Recorder("arp");
  r.push({ event: "start", sender: 0 }, t.startArp);
  arpExchange(r, locale, 0, 1);
  sendIp(r, locale, 0, HOSTS[1].mac, HOSTS[1].ip, t.sendIp(HOSTS[1].ip, HOSTS[1].mac));
  r.push({ event: "end", chips: [], sender: null }, t.endArp);
  return r.frames;
}

/** 표에 없는 목적지로 가는 유니캐스트(넘쳐 보내기)와, 답이 오간 뒤 한 포트로만 가는 모습 */
function switchFrames(locale: Locale): Frame<ArpState>[] {
  const t = TEXT[locale];
  const [, b, c] = HOSTS;
  const r = new Recorder("switch", 2, [{ ip: b.ip, mac: b.mac }]);
  r.push({ event: "start", sender: 2 }, t.startSwitch);
  // C -> B: 스위치는 0b 를 모른다
  const toB: EthFrame = {
    dst: b.mac,
    src: c.mac,
    type: ETH_IPV4,
    payload: `IPv4 ${c.ip} > ${b.ip}`,
  };
  r.push(
    { event: "send", frame: toB, chips: [{ link: 2, dir: "down", kind: "ip" }], sender: 2 },
    t.cSends,
  );
  const ports = [0, 1, 3].map((i) => i + 1).join(", ");
  r.push(
    {
      event: "learn",
      macTable: learn(r.state.macTable, c.mac, 3),
      newMac: c.mac,
      learnPort: 3,
      chips: [],
      decision: [t.dLearn(shortMac(c.mac), 3), t.dUnknown(shortMac(b.mac), ports)],
    },
    t.learnUnknown(shortMac(c.mac), 3, shortMac(b.mac)),
  );
  r.push(
    {
      event: "flood",
      chips: [0, 1, 3].map((i) => ({ link: i, dir: "up" as const, kind: "ip" as const })),
    },
    t.floodUnknown(ports),
  );
  r.push(
    { event: "ignore", chips: [], dim: [0, 3], ring: 1 },
    t.drop(locale === "ko" ? "A, R" : "A and R", shortMac(b.mac), "B"),
  );
  // B -> C: 스위치는 0c 를 방금 배웠다
  const toC: EthFrame = {
    dst: c.mac,
    src: b.mac,
    type: ETH_IPV4,
    payload: `IPv4 ${b.ip} > ${c.ip}`,
  };
  r.push(
    { event: "reply", frame: toC, chips: [{ link: 1, dir: "down", kind: "ip" }], sender: 1 },
    t.bReplies,
  );
  r.push(
    {
      event: "learn",
      macTable: learn(r.state.macTable, b.mac, 2),
      newMac: b.mac,
      learnPort: 2,
      chips: [],
      decision: [t.dLearn(shortMac(b.mac), 2), t.dKnown(shortMac(c.mac), 3)],
    },
    t.learnKnownTo(shortMac(b.mac), 2, shortMac(c.mac), 3),
  );
  r.push({ event: "forward", chips: [{ link: 2, dir: "up", kind: "ip" }] }, t.forwardOnly(3));
  // C -> B 다시: 이제 표에 0b 가 있다
  sendIp(r, locale, 2, b.mac, b.ip, t.cAgain);
  r.push({ event: "end", chips: [], sender: null }, t.endSwitch);
  return r.frames;
}

function gatewayFrames(locale: Locale): Frame<ArpState>[] {
  const t = TEXT[locale];
  const r = new Recorder("gateway");
  const local = sameNetwork(HOSTS[0].ip, REMOTE_IP, PREFIX);
  r.push({ event: "check", sender: 0 }, local ? t.startArp : t.startGw(REMOTE_IP));
  arpExchange(r, locale, 0, 3);
  sendIp(r, locale, 0, HOSTS[3].mac, REMOTE_IP, t.sendIp(REMOTE_IP, HOSTS[3].mac));
  r.push({ event: "end", chips: [], sender: null }, t.endGw(REMOTE_IP));
  return r.frames;
}

export function arpFramesFor(scenario: ArpScenario, locale: Locale): Frame<ArpState>[] {
  if (scenario === "arp") return arpFrames(locale);
  if (scenario === "switch") return switchFrames(locale);
  return gatewayFrames(locale);
}
