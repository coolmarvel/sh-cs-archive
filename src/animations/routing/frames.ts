// 라우팅 표에서 다음 홉 고르기 (NET-006). A(192.168.0.10/24, eth0)의 표 다섯 줄을 위에서부터 한 줄씩 보며
// "목적지 AND 마스크 == 줄의 목적지" 인지 확인하고, 맞는 줄 가운데 접두사가 가장 긴 줄을 기억한다
// (RFC 1812 5.2.4.3 의 Basic Match, Longest Match). 자바로 치면 레슨의 lookup 반복문을 한 바퀴씩 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type RouteScenario = "same" | "longer" | "default";
export type RowStatus = "pending" | "match" | "nomatch";

export interface Route {
  /** 줄의 목적지(네트워크 주소) */
  net: string;
  len: number;
  /** 다음 홉 주소와 이름. 바로 닿는 줄은 null */
  via: { addr: string; name: string } | null;
  dev: string;
}

/** 장면과 본문의 표 (줄 순서 그대로, 기본 경로가 맨 위) */
export const TABLE: readonly Route[] = [
  { net: "0.0.0.0", len: 0, via: { addr: "192.168.0.1", name: "R" }, dev: "eth0" },
  { net: "10.20.0.0", len: 16, via: null, dev: "tun0" },
  { net: "10.20.30.64", len: 26, via: { addr: "192.168.0.254", name: "R2" }, dev: "eth0" },
  { net: "192.168.0.0", len: 24, via: null, dev: "eth0" },
  { net: "203.0.113.9", len: 32, via: { addr: "192.168.0.254", name: "R2" }, dev: "eth0" },
];

export const HOST = { addr: "192.168.0.10", len: 24, dev: "eth0" } as const;

export const DESTINATIONS: Record<RouteScenario, string> = {
  same: "192.168.0.30",
  longer: "10.20.30.77",
  default: "203.0.113.20",
};

export interface RowView {
  prefix: string;
  status: RowStatus;
  /** 목적지 AND 마스크 (본 줄만) */
  and: string | null;
}

/** 지금 보는 줄의 비트 비교 (32비트 2진수, 바이트마다 점) */
export interface Compare {
  len: number;
  mask: string;
  and: string;
  route: string;
  /** 접두사 안에서 AND 와 줄의 목적지가 다른 비트 번호(0 부터) */
  diff: number[];
  equal: boolean;
}

export interface RouteState {
  scenario: RouteScenario;
  dst: string;
  dstBits: string;
  rows: RowView[];
  /** 지금 보는 줄, 없으면 -1 */
  current: number;
  /** 지금까지 가장 긴 맞는 줄, 없으면 -1 */
  best: number;
  chosen: boolean;
  cmp: Compare | null;
  /** 끝 단계: ARP 로 MAC 을 물을 주소 */
  arp: string | null;
}

// ---- 32비트 계산 (자바처럼 부호 있는 int 대신 JS 의 >>> 0 으로 부호 없는 수를 쓴다) ----
export const toInt = (a: string) =>
  a.split(".").reduce((n, b) => ((n << 8) | Number(b)) >>> 0, 0) >>> 0;
export const maskOf = (len: number) => (len === 0 ? 0 : (0xffffffff << (32 - len)) >>> 0);
export const dotted = (x: number) =>
  [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join(".");
export const bits = (x: number) =>
  x
    .toString(2)
    .padStart(32, "0")
    .replace(/(.{8})(?=.)/g, "$1.");
export const prefixOf = (r: Route) => `${r.net}/${r.len}`;

export function compare(dst: string, r: Route): Compare {
  const m = maskOf(r.len);
  const and = (toInt(dst) & m) >>> 0;
  const net = toInt(r.net);
  const diff: number[] = [];
  for (let k = 0; k < r.len; k++) if (((and ^ net) >>> (31 - k)) & 1) diff.push(k);
  return { len: r.len, mask: bits(m), and: bits(and), route: bits(net), diff, equal: and === net };
}

/** 앞에서부터 처음 다른 비트 번호(0 부터), 같으면 -1 */
const firstDiff = (a: number, b: number) => {
  const x = (a ^ b) >>> 0;
  return x === 0 ? -1 : Math.clz32(x);
};

export const ROUTE_TEXT = {
  ko: {
    dst: "목적지",
    host: "A",
    bitNames: ["목적지", "마스크", "AND", "경로"],
    head: ["목적지 접두사", "다음 홉", "인터페이스", "AND 값", "결과"],
    headNarrow: ["접두사", "다음 홉", "AND 값", "결과"],
    match: "맞음",
    nomatch: "안 맞음",
    equal: "같음",
    differ: "다름",
    direct: "바로",
    bestNone: "가장 긴 맞는 줄: 아직 없음",
    best: (p: string) => `가장 긴 맞는 줄: ${p}`,
    chosenVia: (p: string, hop: string) => `고른 줄: ${p} -> 다음 홉 ${hop}`,
    chosenDirect: (p: string) => `고른 줄: ${p} -> 바로 보냄`,
    arp: (a: string, dev: string) => `ARP 로 물을 주소: ${a} (${dev})`,
    start: (d: string) =>
      `A 가 ${d} 에게 갈 패킷의 다음 홉을 찾는다. 표의 줄마다 목적지 AND 마스크가 그 줄의 목적지와 같은지 본다`,
    zero: "0.0.0.0/0: 길이 0 의 마스크는 모두 0 이라 AND 는 언제나 0.0.0.0, 맞음. 지금까지 가장 긴 맞는 줄은 /0",
    matchLonger: (p: string, n: number) =>
      `${p}: 앞 ${n} 비트가 모두 같아 맞음. 가장 긴 맞는 줄이 /${n} 짜리로 바뀐다`,
    matchShorter: (p: string, n: number, b: number) =>
      `${p}: 맞지만 길이 ${n}, 지금까지의 /${b} 보다 짧아 그대로`,
    nomatchFirst: (p: string) => `${p}: 첫 비트부터 달라 안 맞음`,
    nomatchAt: (p: string, same: number) =>
      `${p}: 앞 ${same} 비트는 같지만 ${same + 1}번째 비트가 달라 안 맞음`,
    host32: " /32 는 32비트가 모두 같아야 맞는다",
    chooseMany: (p: string, n: number) =>
      `맞는 줄 ${n}개 가운데 접두사가 가장 긴 줄: ${p}. 표에 적힌 순서와 상관없이 길이로 정한다`,
    chooseOne: (p: string) =>
      `맞는 줄은 ${p} 하나. 다른 줄이 모두 안 맞을 때 쓰는 기본 경로가 고른 줄이 된다`,
    finalDirect: (d: string, dev: string) =>
      `다음 홉 없음: 목적지가 내 서브넷 안이라 ${d} 에게 바로 보낸다. ${dev} 에서 ARP 로 ${d} 의 MAC 을 묻는다`,
    finalVia: (hop: string, name: string, dev: string, d: string) =>
      `다음 홉 ${hop} (${name}): ${dev} 에서 ARP 로 ${hop} 의 MAC 을 묻는다. 패킷의 IP 목적지는 ${d} 그대로다`,
  },
  en: {
    dst: "Destination",
    host: "A",
    bitNames: ["dst", "mask", "AND", "route"],
    head: ["prefix", "next hop", "iface", "AND", "result"],
    headNarrow: ["prefix", "next hop", "AND", "result"],
    match: "match",
    nomatch: "no match",
    equal: "equal",
    differ: "differ",
    direct: "direct",
    bestNone: "Longest match so far: none",
    best: (p: string) => `Longest match so far: ${p}`,
    chosenVia: (p: string, hop: string) => `Chosen: ${p} -> next hop ${hop}`,
    chosenDirect: (p: string) => `Chosen: ${p} -> sent directly`,
    arp: (a: string, dev: string) => `ARP asks for: ${a} (${dev})`,
    start: (d: string) =>
      `A looks for the next hop of a packet to ${d}. For each row it checks whether destination AND mask equals that row's destination`,
    zero: "0.0.0.0/0: a length-0 mask is all zeros, so the AND is always 0.0.0.0 and it matches. Longest match so far: /0",
    matchLonger: (p: string, n: number) =>
      `${p}: all first ${n} bits are equal, a match. The longest match is now the /${n} row`,
    matchShorter: (p: string, n: number, b: number) =>
      `${p}: a match, but length ${n} is shorter than /${b}, so the longest match stays`,
    nomatchFirst: (p: string) => `${p}: differs from the very first bit, no match`,
    nomatchAt: (p: string, same: number) =>
      `${p}: the first ${same} bits are equal but bit ${same + 1} differs, no match`,
    host32: " A /32 matches only if all 32 bits are equal",
    chooseMany: (p: string, n: number) =>
      `Of the ${n} matching rows the longest prefix wins: ${p}. The order of rows in the table does not matter`,
    chooseOne: (p: string) =>
      `Only ${p} matches. The default route, used when no other row matches, is the chosen row`,
    finalDirect: (d: string, dev: string) =>
      `No next hop: the destination is in my subnet, so the packet goes straight to ${d}. ARP on ${dev} asks for the MAC of ${d}`,
    finalVia: (hop: string, name: string, dev: string, d: string) =>
      `Next hop ${hop} (${name}): ARP on ${dev} asks for the MAC of ${hop}. The packet's IP destination stays ${d}`,
  },
} as const;

/** 표 칸의 다음 홉 글자: 넓은 배치는 주소와 이름, 좁은 배치는 이름과 인터페이스 */
export const hopWide = (r: Route, locale: Locale) =>
  r.via ? `${r.via.addr} (${r.via.name})` : ROUTE_TEXT[locale].direct;
export const hopNarrow = (r: Route, locale: Locale) =>
  `${r.via ? r.via.name : ROUTE_TEXT[locale].direct} ${r.dev}`;

export function routingFrames(scenario: RouteScenario, locale: Locale): Frame<RouteState>[] {
  const t = ROUTE_TEXT[locale];
  const dst = DESTINATIONS[scenario];
  const d = toInt(dst);
  const frames: Frame<RouteState>[] = [];
  const s: RouteState = {
    scenario,
    dst,
    dstBits: bits(d),
    rows: TABLE.map((r) => ({ prefix: prefixOf(r), status: "pending", and: null })),
    current: -1,
    best: -1,
    chosen: false,
    cmp: null,
    arp: null,
  };
  const push = (caption: string) =>
    frames.push({ state: { ...s, rows: s.rows.map((r) => ({ ...r })) }, caption });

  push(t.start(dst));
  TABLE.forEach((r, i) => {
    const cmp = compare(dst, r);
    s.current = i;
    s.cmp = cmp;
    s.rows[i].and = dotted((d & maskOf(r.len)) >>> 0);
    const p = prefixOf(r);
    let caption: string;
    if (cmp.equal) {
      s.rows[i].status = "match";
      const prev = s.best >= 0 ? TABLE[s.best].len : -1;
      if (r.len > prev) {
        s.best = i;
        caption = r.len === 0 ? t.zero : t.matchLonger(p, r.len);
      } else caption = t.matchShorter(p, r.len, prev);
    } else {
      s.rows[i].status = "nomatch";
      const k = firstDiff((d & maskOf(r.len)) >>> 0, toInt(r.net));
      caption = (k === 0 ? t.nomatchFirst(p) : t.nomatchAt(p, k)) + (r.len === 32 ? t.host32 : "");
    }
    push(caption);
  });

  const best = TABLE[s.best];
  const matches = s.rows.filter((r) => r.status === "match").length;
  s.current = s.best;
  s.cmp = compare(dst, best);
  s.chosen = true;
  push(matches > 1 ? t.chooseMany(prefixOf(best), matches) : t.chooseOne(prefixOf(best)));

  s.arp = best.via ? best.via.addr : dst;
  push(
    best.via
      ? t.finalVia(best.via.addr, best.via.name, best.dev, dst)
      : t.finalDirect(dst, best.dev),
  );
  return frames;
}

/** 표 아래 두 줄 (가장 긴 줄 또는 고른 줄, ARP 대상) */
export function statusLines(s: RouteState, locale: Locale): [string, string] {
  const t = ROUTE_TEXT[locale];
  if (s.best < 0) return [t.bestNone, ""];
  const r = TABLE[s.best];
  const p = prefixOf(r);
  if (!s.chosen) return [t.best(p), ""];
  return [r.via ? t.chosenVia(p, r.via.addr) : t.chosenDirect(p), s.arp ? t.arp(s.arp, r.dev) : ""];
}
