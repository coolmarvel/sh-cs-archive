// ARP (NET-005, CASE-056, CASE-058): IP 주소로 MAC 주소를 찾는다. 질문은 모두에게, 답은 물은 곳에게만.
// 받는 쪽은 RFC 826 의 차례(이미 아는 줄 고치기 -> 나를 찾나 -> 적기 -> 연산 보기)를 실제로 돈다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type HostId = "a" | "b" | "c" | "r";
/** 묻는 쪽 A 의 맞은편에 있는 세 장비 (위에서 아래로) */
export const OTHERS: readonly HostId[] = ["b", "c", "r"];
export const HOSTS: Record<HostId, { ip: string; mac: string }> = {
  a: { ip: "192.168.0.10", mac: "02:00:00:00:00:0a" },
  b: { ip: "192.168.0.20", mac: "02:00:00:00:00:0b" },
  c: { ip: "192.168.0.30", mac: "02:00:00:00:00:0c" },
  r: { ip: "192.168.0.1", mac: "02:00:00:00:00:01" },
};
export const GATEWAY = HOSTS.r.ip;
export const REMOTE_IP = "203.0.113.20";

const bits = (ip: string) => ip.split(".").reduce((n, o) => ((n << 8) | Number(o)) >>> 0, 0);
/** 앞 24비트가 같은가 (RFC 1122 3.3.1.1절의 마스크 비교) */
export const sameNetwork = (a: string, b: string, mask = 0xffffff00) =>
  (bits(a) & mask) >>> 0 === (bits(b) & mask) >>> 0;

export type Cache = Map<string, string>;
export interface ArpMessage {
  op: "request" | "reply";
  senderIp: string;
  senderMac: string;
  targetIp: string;
}

/** RFC 826 의 받기 규칙. 답을 보내야 하면 그 답을 돌려준다 */
export function receive(me: HostId, cache: Cache, m: ArpMessage): ArpMessage | null {
  const merged = cache.has(m.senderIp);
  if (merged) cache.set(m.senderIp, m.senderMac);
  if (m.targetIp !== HOSTS[me].ip) return null;
  if (!merged) cache.set(m.senderIp, m.senderMac);
  if (m.op !== "request") return null;
  return {
    op: "reply",
    senderIp: HOSTS[me].ip,
    senderMac: HOSTS[me].mac,
    targetIp: m.senderIp,
  };
}

export interface ArpState {
  /** 보내려는 최종 목적지 */
  dest: string;
  /** ARP 로 물을 IP. 아직 정하지 않았으면 null */
  ask: string | null;
  /** A 의 캐시에서 찾은 MAC */
  mac: string | null;
  packet: {
    kind: "question" | "answer" | "data";
    text: string;
    /** 스위치 앞, 모두의 앞, 한 장비의 앞 */
    at: "door" | "all" | HostId;
    from: HostId | "switch";
  } | null;
  /** 자기 IP 라서 받은 장비 */
  owner: HostId | null;
  /** 자기 것이 아니라 버린 장비 */
  ignored: readonly HostId[];
  /** A 의 주소를 먼저 적은 장비 */
  noted: HostId | null;
}

export function describe(s: ArpState): string {
  const p = s.packet;
  return [
    `A sends to ${s.dest}`,
    `asks for ${s.ask ?? "-"}`,
    `cache ${s.mac ?? "empty"}`,
    p ? `${p.kind} ${p.text} from ${p.from} at ${p.at}` : "nothing on the wire",
    ...(s.owner ? [`owner ${s.owner}`] : []),
    ...(s.ignored.length ? [`ignored by ${s.ignored.join(" ")}`] : []),
    ...(s.noted ? [`${s.noted} noted A`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ArpState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(dest: string) {
    const frames: Frame<ArpState>[] = [];
    const caches: Record<HostId, Cache> = {
      a: new Map(),
      b: new Map(),
      c: new Map(),
      r: new Map(),
    };
    const ask = sameNetwork(HOSTS.a.ip, dest) ? dest : GATEWAY;
    let s: ArpState = {
      dest,
      ask: null,
      mac: null,
      packet: null,
      owner: null,
      ignored: [],
      noted: null,
    };
    const push = (next: Partial<ArpState>, ko: string, en: string) => {
      s = { ...s, ...next };
      frames.push({ state: s, caption: say(ko, en) });
    };
    const request: ArpMessage = {
      op: "request",
      senderIp: HOSTS.a.ip,
      senderMac: HOSTS.a.mac,
      targetIp: ask,
    };
    /** 질문을 모두에게 전하고, 답하는 장비와 그 답을 돌려준다 */
    const askAll = () => {
      const replies = OTHERS.map((h) => ({ h, reply: receive(h, caches[h], request) }));
      const hit = replies.find((r) => r.reply !== null)!;
      return { owner: hit.h, reply: hit.reply!, rest: OTHERS.filter((h) => h !== hit.h) };
    };
    const learn = (reply: ArpMessage) => {
      caches.a.set(ask, reply.senderMac);
      receive("a", caches.a, reply);
      return caches.a.get(ask)!;
    };
    return { frames, push, ask, askAll, learn, caches };
  }

  const lan = story(HOSTS.b.ip);
  lan.push(
    {},
    "A 가 B 에게 보내려 합니다. IP 는 알지만 MAC 을 몰라 프레임을 못 만듭니다.",
    "A wants to send to B. It knows the IP but not the MAC, so it cannot build a frame.",
  );
  const question = (ask: string) => `${ask}?`;
  lan.push(
    {
      ask: lan.ask,
      packet: { kind: "question", text: question(lan.ask), at: "door", from: "a" },
    },
    "그래서 묻습니다. 이 IP 를 쓰는 분, MAC 주소가 무엇인가요?",
    "So it asks: whoever uses this IP, what is your MAC address?",
  );
  lan.push(
    { packet: { kind: "question", text: question(lan.ask), at: "all", from: "switch" } },
    "누구인지 모르니 질문은 같은 네트워크의 모두에게 갑니다.",
    "Nobody knows who that is, so the question goes to everyone on the network.",
  );
  const b = lan.askAll();
  lan.push(
    { packet: null, owner: b.owner, ignored: b.rest },
    "자기 IP 인 B 만 반응하고, 나머지는 그냥 버립니다.",
    "Only B reacts, because the IP is its own. The others just drop the question.",
  );
  lan.push(
    { noted: lan.caches.b.has(HOSTS.a.ip) ? "b" : null },
    "B 는 답하기 전에, 질문에 적힌 A 의 주소부터 적어 둡니다.",
    "Before answering, B writes down A's addresses, which came with the question.",
  );
  lan.push(
    { packet: { kind: "answer", text: b.reply.senderMac, at: "door", from: b.owner } },
    "답은 모두가 아니라 A 에게만 보냅니다.",
    "The answer goes to A alone, not to everyone.",
  );
  lan.push(
    { packet: null, mac: lan.learn(b.reply) },
    "A 는 답을 캐시에 적습니다. 다음부터는 묻지 않아도 됩니다.",
    "A writes the answer into its cache, so it will not have to ask again soon.",
  );
  lan.push(
    { packet: { kind: "data", text: say("데이터", "data"), at: b.owner, from: "a" } },
    "이제 B 의 MAC 을 적은 프레임을 B 에게 바로 보냅니다.",
    "Now A sends a frame with B's MAC straight to B.",
  );

  const far = story(REMOTE_IP);
  far.push(
    {},
    "이번 목적지는 다른 네트워크에 있습니다. ARP 로는 거기까지 물을 수 없습니다.",
    "This destination is on another network, and ARP cannot ask that far.",
  );
  far.push(
    { ask: far.ask },
    "그래서 밖으로 나가는 문, 라우터의 IP 를 물을 대상으로 정합니다.",
    "So A decides to ask for the IP of the way out: the router.",
  );
  far.push(
    { packet: { kind: "question", text: question(far.ask), at: "all", from: "a" } },
    "질문은 이번에도 모두에게 갑니다. 다만 라우터를 찾는 질문입니다.",
    "The question goes to everyone again, but this time it looks for the router.",
  );
  const r = far.askAll();
  far.push(
    { packet: null, owner: r.owner, ignored: r.rest },
    "이번에는 라우터가 자기 IP 를 알아봅니다.",
    "This time it is the router that recognizes its own IP.",
  );
  far.push(
    { packet: { kind: "answer", text: r.reply.senderMac, at: "door", from: r.owner } },
    "라우터가 자기 MAC 주소를 A 에게 알려 줍니다.",
    "The router tells A its MAC address.",
  );
  far.push(
    { packet: null, mac: far.learn(r.reply) },
    "A 의 캐시에는 먼 목적지가 아니라 라우터의 MAC 이 적힙니다.",
    "A's cache now holds the MAC of the router, not of the far destination.",
  );
  far.push(
    { packet: { kind: "data", text: say("데이터", "data"), at: r.owner, from: "a" } },
    "프레임은 라우터에게 갑니다. 안에 든 IP 목적지는 그대로입니다.",
    "The frame goes to the router. The IP destination inside is unchanged.",
  );

  return [
    { label: say("같은 망", "Same network"), frames: lan.frames },
    { label: say("다른 망", "Another network"), frames: far.frames },
  ];
}
