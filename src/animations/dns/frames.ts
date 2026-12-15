// DNS 이름 풀이 장면 (NET-007). 작은 재귀 리졸버를 실제로 돌린다: 캐시에서 답이나 부정 답을 찾고, 없으면 캐시에 든
// 가장 가까운 위임(NS 와 glue)의 서버에게 RD=0 으로 묻고, 위임 안내면 NS 와 glue 를 캐시에 넣고 한 단계 내려가며,
// 권한 있는 답이면 캐시에 넣고 스텁에게 돌려준다(RFC 1034 5.3.3). NXDOMAIN 은 SOA 의 TTL 과 MINIMUM 가운데 작은
// 값만큼 부정 캐시한다(RFC 2308 5). 자바로 치면 Map 을 든 리졸버 객체의 resolve 메서드를 메시지 한 통마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type DnsScenario = "first" | "cache" | "nx";
/** 세로줄: 0 스텁, 1 재귀 리졸버, 2 루트, 3 com, 4 example.com 권한 서버 */
export type Lane = 0 | 1 | 2 | 3 | 4;

export interface Rr {
  name: string;
  ttl: number;
  type: "A" | "NS" | "CNAME" | "SOA";
  data: string;
}

export const rrText = (r: Rr) => `${r.name} ${r.ttl} ${r.type} ${r.data}`;

export const LANES: readonly { addr: string; host: string | null }[] = [
  { addr: "192.0.2.10", host: null },
  { addr: "192.0.2.53", host: null },
  { addr: "198.41.0.4", host: "a.root-servers.net" },
  { addr: "192.5.6.30", host: "a.gtld-servers.net" },
  { addr: "198.51.100.53", host: "ns1.example.com" },
];

const SOA_DATA = "ns1.example.com. hostmaster.example.com. 2026121501 7200 3600 1209600 900";
const SOA_TTL = 3600;
const SOA_MINIMUM = 900;

/** 부모 영역이 든 위임: 자른 자리 이름 -> NS 와 glue */
const DELEGATIONS: Record<number, { zone: string; ns: Rr; glue: Rr }> = {
  2: {
    zone: "com.",
    ns: { name: "com.", ttl: 172800, type: "NS", data: "a.gtld-servers.net." },
    glue: { name: "a.gtld-servers.net.", ttl: 172800, type: "A", data: "192.5.6.30" },
  },
  3: {
    zone: "example.com.",
    ns: { name: "example.com.", ttl: 172800, type: "NS", data: "ns1.example.com." },
    glue: { name: "ns1.example.com.", ttl: 172800, type: "A", data: "198.51.100.53" },
  },
};

/** example.com 영역의 자료 (본문 "영역과 위임" 절의 영역 파일) */
const ZONE: Rr[] = [
  { name: "www.example.com.", ttl: 300, type: "A", data: "203.0.113.80" },
  { name: "shop.example.com.", ttl: 300, type: "CNAME", data: "www.example.com." },
];

/** 루트 힌트 (named.root 의 TTL) */
const HINTS: Rr[] = [
  { name: ".", ttl: 3600000, type: "NS", data: "a.root-servers.net." },
  { name: "a.root-servers.net.", ttl: 3600000, type: "A", data: "198.41.0.4" },
];

export interface Message {
  from: Lane;
  to: Lane;
  qr: 0 | 1;
  id: number;
  rd: 0 | 1;
  aa: 0 | 1;
  ra: 0 | 1;
  rcode: "NOERROR" | "NXDOMAIN";
  question: string;
  answer: Rr[];
  authority: Rr[];
  additional: Rr[];
}

export interface CacheLine {
  /** 남은 TTL 을 넣은 레코드 글자, 부정 캐시는 "이름 TTL NXDOMAIN" */
  text: string;
  /** 이번 단계에 들어왔거나 바뀐 줄, 이번 단계에 읽은 줄 */
  fresh: boolean;
  used: boolean;
}

export interface DnsState {
  scenario: DnsScenario;
  t: number;
  /** 지금까지 오간 메시지 (마지막이 지금 메시지) */
  log: Message[];
  /** log 의 몇 번째 앞에 "30초 뒤" 구분선이 오나, 없으면 -1 */
  gapBefore: number;
  current: Message | null;
  cache: CacheLine[];
}

interface Entry {
  key: string;
  rr: Rr | null;
  /** 부정 캐시: 이름 */
  neg: string | null;
  expires: number;
}

const keyOf = (name: string, type: string) => `${name}|${type}`;
const parentOf = (name: string) =>
  name === "." ? null : name.split(".").slice(1).join(".") || ".";

class Resolver {
  entries: Entry[] = [];
  fresh = new Set<string>();
  used = new Set<string>();

  constructor(t0: number) {
    for (const r of HINTS) this.put(r, t0);
    this.fresh.clear();
  }
  put(r: Rr, t: number) {
    const key = keyOf(r.name, r.type);
    const e: Entry = { key, rr: r, neg: null, expires: t + r.ttl };
    const i = this.entries.findIndex((x) => x.key === key);
    if (i >= 0) this.entries[i] = e;
    else this.entries.push(e);
    this.fresh.add(key);
  }
  putNeg(name: string, ttl: number, t: number) {
    const key = keyOf(name, "NX");
    this.entries.push({ key, rr: null, neg: name, expires: t + ttl });
    this.fresh.add(key);
  }
  get(name: string, type: string, t: number): { rr: Rr | null; neg: boolean; left: number } | null {
    const e =
      this.entries.find((x) => x.key === keyOf(name, type) && x.expires > t) ??
      this.entries.find((x) => x.key === keyOf(name, "NX") && x.expires > t);
    if (!e) return null;
    this.used.add(e.key);
    return { rr: e.rr, neg: e.neg !== null, left: e.expires - t };
  }
  /** 이름에서 위로 올라가며 캐시에 NS 와 그 주소가 함께 있는 가장 가까운 영역 */
  closest(name: string, t: number): { lane: Lane } {
    for (let z: string | null = name; z !== null; z = parentOf(z)) {
      const ns = this.entries.find((x) => x.key === keyOf(z!, "NS") && x.expires > t);
      if (!ns || !ns.rr) continue;
      const a = this.entries.find((x) => x.key === keyOf(ns.rr!.data, "A") && x.expires > t);
      if (!a || !a.rr) continue;
      this.used.add(ns.key);
      this.used.add(a.key);
      const lane = LANES.findIndex((l) => l.addr === a.rr!.data) as Lane;
      return { lane };
    }
    throw new Error("no root hints");
  }
  view(t: number): CacheLine[] {
    return this.entries
      .filter((e) => e.expires > t)
      .map((e) => ({
        text: e.rr ? rrText({ ...e.rr, ttl: e.expires - t }) : `${e.neg} ${e.expires - t} NXDOMAIN`,
        fresh: this.fresh.has(e.key),
        used: this.used.has(e.key),
      }));
  }
  step() {
    this.fresh.clear();
    this.used.clear();
  }
}

/** 권한 서버(또는 위쪽 서버)의 응답: 위임 안내, 답, NXDOMAIN */
function serverAnswer(lane: Lane, qname: string): Omit<Message, "from" | "to" | "id" | "question"> {
  const base = { qr: 1 as const, rd: 0 as const, ra: 0 as const };
  if (lane === 2 || lane === 3) {
    const d = DELEGATIONS[lane];
    return {
      ...base,
      aa: 0,
      rcode: "NOERROR",
      answer: [],
      authority: [d.ns],
      additional: [d.glue],
    };
  }
  const answer: Rr[] = [];
  let name = qname;
  for (;;) {
    const a = ZONE.find((r) => r.name === name && r.type === "A");
    if (a) {
      answer.push(a);
      break;
    }
    const c = ZONE.find((r) => r.name === name && r.type === "CNAME");
    if (!c) break;
    answer.push(c);
    name = c.data;
  }
  if (answer.length === 0)
    return {
      ...base,
      aa: 1,
      rcode: "NXDOMAIN",
      answer: [],
      authority: [
        { name: "example.com.", ttl: Math.min(SOA_TTL, SOA_MINIMUM), type: "SOA", data: SOA_DATA },
      ],
      additional: [],
    };
  return { ...base, aa: 1, rcode: "NOERROR", answer, authority: [], additional: [] };
}

export const DNS_TEXT = {
  ko: {
    lanes: ["스텁", "재귀 리졸버", "루트", "com", "권한 서버"],
    myPc: "내 PC",
    time: (t: number) => `t = ${t}초`,
    gap: "30초 뒤",
    msgTitle: (from: string, to: string) => `지금 메시지: ${from} -> ${to}`,
    noMsg: "아직 보낸 메시지 없음",
    query: "질의",
    response: "응답",
    sections: ["질문", "답", "권한", "덧붙임"],
    cache: "리졸버 캐시",
    start: {
      first:
        "앱이 www.example.com 의 주소를 원한다. 스텁은 hosts 파일에 없음을 보고 재귀 리졸버에게 묻는다. 리졸버 캐시에는 루트 힌트 두 줄뿐",
      cache: "120초 뒤. 리졸버 캐시에는 앞에서 받은 위임과 www 의 A 가 남은 TTL 만큼 남아 있다",
      nx: "120초 뒤(위임은 캐시에 있다). 앱이 오타 wwww.example.com 의 주소를 묻는다",
    },
    stubAsk: (q: string) =>
      `스텁이 재귀 리졸버에게 ${q} 를 묻는다. RD=1: 끝까지 대신 찾아 달라는 뜻`,
    resolverAsk: (who: string, why: string) => `리졸버가 ${who} 에게 RD=0 으로 묻는다. ${why}`,
    whyHints: "캐시에 더 가까운 위임이 없어 루트 힌트에서 고른 서버",
    whyCached: (zone: string) => `캐시에 ${zone} 의 NS 와 glue 가 있어 위쪽 서버를 건너뛴다`,
    whyReferral: "방금 받은 위임 안내의 glue 주소로",
    referral: (who: string, zone: string, ns: string) =>
      `${who} 의 위임 안내: AA=0, 답 구역은 비고 권한 구역에 ${zone} 의 NS, 덧붙임에 ${ns} 의 주소(glue). 리졸버는 둘을 캐시에 넣는다`,
    answer: (n: number) =>
      n > 1
        ? "권한 서버의 답: AA=1. CNAME 과 그 대상의 A 가 함께 온다. 리졸버는 둘 다 캐시에 넣는다"
        : "권한 서버의 답: AA=1, 답 구역에 A 한 줄과 TTL 300. 리졸버는 이를 캐시에 넣는다",
    nxdomain:
      "권한 서버의 답: AA=1, RCODE 3 NXDOMAIN, 권한 구역에 SOA. TTL 은 SOA 의 3600 과 MINIMUM 900 가운데 작은 900. 리졸버는 이만큼 부정 캐시한다",
    toStub: (n: number) =>
      `리졸버가 스텁에게 돌려준다: RD=1, RA=1, AA=0. 스텁이 보낸 질의 1번에 리졸버가 바깥으로 보낸 질의 ${n}번. 이제 앱은 203.0.113.80 으로 SYN 을 보낼 수 있다`,
    fromCache: (left: number) =>
      `바깥에 묻지 않고 캐시에서 답한다. TTL 은 300 에서 120 이 줄어 ${left}`,
    cnameToStub: "리졸버가 스텁에게 두 줄을 그대로 돌려준다(RA=1, AA=0). 바깥 질의는 1번뿐이었다",
    nxToStub:
      "리졸버가 스텁에게 NXDOMAIN 을 돌려준다. 자바라면 InetAddress.getByName 이 UnknownHostException 을 던진다",
    nxAgain: "30초 뒤 같은 이름을 다시 묻는다. 자바였다면 JVM 의 부정 캐시 10초도 이미 지났다",
    nxFromCache: (left: number) =>
      `부정 캐시에서 답한다: 바깥 질의 없이 NXDOMAIN, SOA 의 TTL 은 900 에서 30 이 줄어 ${left}`,
  },
  en: {
    lanes: ["stub", "resolver", "root", "com", "auth"],
    myPc: "my PC",
    time: (t: number) => `t = ${t} s`,
    gap: "30 s later",
    msgTitle: (from: string, to: string) => `Message: ${from} -> ${to}`,
    noMsg: "No message yet",
    query: "query",
    response: "response",
    sections: ["question", "answer", "authority", "additional"],
    cache: "Resolver cache",
    start: {
      first:
        "The app wants the address of www.example.com. The stub finds nothing in the hosts file and asks the recursive resolver, whose cache holds only the two root hint lines",
      cache:
        "120 seconds later. The resolver cache still holds the delegations and the A record for www, with their remaining TTLs",
      nx: "120 seconds later (the delegations are cached). The app asks for the typo wwww.example.com",
    },
    stubAsk: (q: string) =>
      `The stub asks the recursive resolver for ${q}. RD=1 means: please chase it all the way for me`,
    resolverAsk: (who: string, why: string) => `The resolver asks ${who} with RD=0. ${why}`,
    whyHints: "No closer delegation is cached, so the server comes from the root hints",
    whyCached: (zone: string) =>
      `The NS and glue for ${zone} are cached, so the servers above are skipped`,
    whyReferral: "It uses the glue address from the referral it just received",
    referral: (who: string, zone: string, ns: string) =>
      `Referral from ${who}: AA=0, an empty answer section, the NS for ${zone} in authority and the address of ${ns} (glue) in additional. The resolver caches both`,
    answer: (n: number) =>
      n > 1
        ? "The authoritative answer: AA=1. The CNAME arrives together with the A record of its target. The resolver caches both"
        : "The authoritative answer: AA=1, one A record with TTL 300 in the answer section. The resolver caches it",
    nxdomain:
      "The authoritative answer: AA=1, RCODE 3 NXDOMAIN, an SOA in authority. Its TTL is 900, the smaller of the SOA's 3600 and MINIMUM 900. The resolver caches the negative answer that long",
    toStub: (n: number) =>
      `The resolver replies to the stub: RD=1, RA=1, AA=0. One query from the stub, ${n} queries sent out by the resolver. The app can now send its SYN to 203.0.113.80`,
    fromCache: (left: number) =>
      `Answered from the cache without asking anyone: the TTL went from 300 down by 120 to ${left}`,
    cnameToStub:
      "The resolver returns both lines to the stub (RA=1, AA=0). Only one query went out",
    nxToStub:
      "The resolver returns NXDOMAIN to the stub. In Java, InetAddress.getByName would throw UnknownHostException",
    nxAgain:
      "30 seconds later the same name is asked again. In Java even the JVM's 10-second negative cache would have expired",
    nxFromCache: (left: number) =>
      `Answered from the negative cache: NXDOMAIN without an outside query, and the SOA TTL went from 900 down by 30 to ${left}`,
  },
} as const;

const STUB_IDS: Record<DnsScenario, number[]> = {
  first: [4321],
  cache: [4322, 4323],
  nx: [4324, 4325],
};
const RESOLVER_IDS: Record<DnsScenario, number[]> = {
  first: [50213, 1777, 61034],
  cache: [22610],
  nx: [39001],
};

/** 처음 묻기 끝의 캐시를 만들어 둔다 (120초 뒤 시나리오의 출발점) */
function warmResolver(): Resolver {
  const r = new Resolver(0);
  for (const lane of [2, 3] as const) {
    const d = DELEGATIONS[lane];
    r.put(d.ns, 0);
    r.put(d.glue, 0);
  }
  r.put(ZONE[0], 0);
  r.step();
  return r;
}

export function dnsFrames(scenario: DnsScenario, locale: Locale): Frame<DnsState>[] {
  const t = DNS_TEXT[locale];
  const frames: Frame<DnsState>[] = [];
  let now = scenario === "first" ? 0 : 120;
  const res = scenario === "first" ? new Resolver(0) : warmResolver();
  const log: Message[] = [];
  let gapBefore = -1;
  const stubIds = [...STUB_IDS[scenario]];
  const outIds = [...RESOLVER_IDS[scenario]];

  const push = (caption: string) => {
    frames.push({
      state: {
        scenario,
        t: now,
        log: [...log],
        gapBefore,
        current: log.at(-1) ?? null,
        cache: res.view(now),
      },
      caption,
    });
    res.step();
  };
  const send = (m: Message, caption: string) => {
    log.push(m);
    push(caption);
  };
  const query = (from: Lane, to: Lane, id: number, rd: 0 | 1, qname: string): Message => ({
    from,
    to,
    qr: 0,
    id,
    rd,
    aa: 0,
    ra: 0,
    rcode: "NOERROR",
    question: `${qname} A`,
    answer: [],
    authority: [],
    additional: [],
  });

  /** 스텁 질의 하나를 끝까지 푼다 */
  const resolve = (qname: string) => {
    const stubId = stubIds.shift()!;
    send(query(0, 1, stubId, 1, qname), t.stubAsk(`${qname} A`));
    const reply = (
      m: Omit<Message, "from" | "to" | "id" | "qr" | "rd" | "ra" | "question">,
      caption: string,
    ) =>
      send(
        { ...m, from: 1, to: 0, qr: 1, id: stubId, rd: 1, ra: 1, question: `${qname} A` },
        caption,
      );

    const hit = res.get(qname, "A", now);
    if (hit) {
      if (hit.neg) {
        reply(
          {
            aa: 0,
            rcode: "NXDOMAIN",
            answer: [],
            authority: [{ name: "example.com.", ttl: hit.left, type: "SOA", data: SOA_DATA }],
            additional: [],
          },
          t.nxFromCache(hit.left),
        );
      } else {
        reply(
          {
            aa: 0,
            rcode: "NOERROR",
            answer: [{ ...hit.rr!, ttl: hit.left }],
            authority: [],
            additional: [],
          },
          t.fromCache(hit.left),
        );
      }
      return;
    }
    let outCount = 0;
    for (;;) {
      const { lane } = res.closest(qname, now);
      const who = LANES[lane].host!;
      const zone = lane === 2 ? "." : lane === 3 ? "com." : "example.com.";
      const why = lane === 2 ? t.whyHints : outCount === 0 ? t.whyCached(zone) : t.whyReferral;
      send(query(1, lane, outIds.shift()!, 0, qname), t.resolverAsk(who, why));
      outCount++;
      const ans = serverAnswer(lane, qname);
      const m: Message = { ...ans, from: lane, to: 1, id: log.at(-1)!.id, question: `${qname} A` };
      if (ans.authority.length && ans.rcode === "NOERROR" && ans.answer.length === 0) {
        res.put(ans.authority[0], now);
        res.put(ans.additional[0], now);
        send(m, t.referral(who, DELEGATIONS[lane].zone, DELEGATIONS[lane].glue.name));
        continue;
      }
      if (ans.rcode === "NXDOMAIN") {
        res.putNeg(qname, ans.authority[0].ttl, now);
        send(m, t.nxdomain);
        reply(
          { aa: 0, rcode: "NXDOMAIN", answer: [], authority: ans.authority, additional: [] },
          t.nxToStub,
        );
        return;
      }
      for (const r of ans.answer) res.put(r, now);
      send(m, t.answer(ans.answer.length));
      reply(
        { aa: 0, rcode: "NOERROR", answer: ans.answer, authority: [], additional: [] },
        ans.answer.length > 1 ? t.cnameToStub : t.toStub(outCount),
      );
      return;
    }
  };

  push(t.start[scenario]);
  if (scenario === "first") resolve("www.example.com.");
  if (scenario === "cache") {
    resolve("www.example.com.");
    resolve("shop.example.com.");
  }
  if (scenario === "nx") {
    resolve("wwww.example.com.");
    now += 30;
    gapBefore = log.length;
    // 시간이 흘렀다는 단계는 따로 두지 않고, 다음 질의의 설명에 적는다
    const stubId = stubIds[0];
    send(query(0, 1, stubId, 1, "wwww.example.com."), t.nxAgain);
    stubIds.shift();
    const hit = res.get("wwww.example.com.", "A", now)!;
    send(
      {
        from: 1,
        to: 0,
        qr: 1,
        id: stubId,
        rd: 1,
        ra: 1,
        aa: 0,
        rcode: "NXDOMAIN",
        question: "wwww.example.com. A",
        answer: [],
        authority: [{ name: "example.com.", ttl: hit.left, type: "SOA", data: SOA_DATA }],
        additional: [],
      },
      t.nxFromCache(hit.left),
    );
  }
  return frames;
}

/** 화살표 위 짧은 글자: Q 4321, R 50213, R 39001 NX */
export const arrowLabel = (m: Message) =>
  `${m.qr ? "R" : "Q"} ${m.id}${m.rcode === "NXDOMAIN" ? " NX" : ""}`;

/** 메시지 상자의 헤더 줄 */
export function headerText(m: Message, locale: Locale): string {
  const t = DNS_TEXT[locale];
  return m.qr
    ? `${t.response} id ${m.id}, AA=${m.aa} RD=${m.rd} RA=${m.ra}, ${m.rcode}`
    : `${t.query} id ${m.id}, RD=${m.rd}`;
}
