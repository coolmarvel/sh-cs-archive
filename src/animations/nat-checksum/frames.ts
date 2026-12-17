// NAT 가 고치는 체크섬 (NET-008). 값은 모두 실험에서 tcpdump 로 잡은 SYN 하나의 것이고, 새 체크섬은 RFC 1624 식으로 실제로 셈한다.
//   HC' = ~(~HC + ~m + m')
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 16비트 1의 보수 덧셈: 넘친 자리올림을 맨 아래에 다시 더한다 */
export function add16(a: number, b: number): number {
  const s = a + b;
  return (s & 0xffff) + (s >>> 16);
}
export const flip = (x: number) => ~x & 0xffff;
export const hex = (x: number) => x.toString(16).padStart(4, "0");

/** 점으로 나눈 주소를 16비트 단어 둘로 */
export function words(ip: string): [number, number] {
  const [a, b, c, d] = ip.split(".").map(Number);
  return [(a << 8) | b, (c << 8) | d];
}

/** RFC 1624 식 3 */
export function adjust(sum: number, olds: readonly number[], news: readonly number[]): number {
  let c = flip(sum);
  for (const m of olds) c = add16(c, flip(m));
  for (const m of news) c = add16(c, m);
  return flip(c);
}

export const OLD_IP = "192.168.0.10";
export const NEW_IP = "198.51.100.40";
export const OLD_SUM = { ip: 0xbeda, tcp: 0x1774 } as const;
/** TTL 과 프로토콜(TCP 6)이 한 단어에 들어 있다 */
const ttlWord = (ttl: number) => (ttl << 8) | 6;

export type Field = "ttl" | "src" | "dst" | "port";
export type Sum = "ip" | "tcp";
/** 체크섬마다 덮는 칸. 두 주소는 둘 다 덮는다 (TCP 쪽은 의사 헤더) */
export const COVERS: Record<Sum, readonly Field[]> = {
  ip: ["ttl", "src", "dst"],
  tcp: ["src", "dst", "port"],
};

export interface FieldsState {
  view: "fields";
  values: Record<Field, string>;
  /** 이번 단계에 바뀐 칸 */
  changed: Field | null;
  sums: Record<Sum, { value: string; state: "ok" | "wrong" | "fixed" }>;
  /** 덮는 칸을 보여 주는 체크섬 */
  show: Sum | null;
}

export interface MathState {
  view: "math";
  /** 가운데 상자의 값과 그것이 체크섬인가 합인가 */
  value: string;
  kind: "checksum" | "sum";
  /** 뺀 조각, 더한 조각이 나왔나 */
  taken: boolean;
  added: boolean;
  checked: boolean;
}

export type ChecksumState = FieldsState | MathState;

export function describe(s: ChecksumState): string {
  if (s.view === "math")
    return `${s.kind} ${s.value}${s.taken ? ` | minus ${words(OLD_IP).map(hex).join(" ")}` : ""}${s.added ? ` | plus ${words(NEW_IP).map(hex).join(" ")}` : ""}${s.checked ? " | same as captured" : ""}`;
  const { ttl, src, dst, port } = s.values;
  return `TTL ${ttl}, ${src} -> ${dst}, port ${port} | IP ${s.sums.ip.value} ${s.sums.ip.state}, TCP ${s.sums.tcp.value} ${s.sums.tcp.state}`;
}

export function scenarios(locale: Locale): Scenario<ChecksumState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const fields: Frame<ChecksumState>[] = [];
  let f: FieldsState = {
    view: "fields",
    values: { ttl: "64", src: OLD_IP, dst: "203.0.113.80", port: "50000" },
    changed: null,
    sums: {
      ip: { value: hex(OLD_SUM.ip), state: "ok" },
      tcp: { value: hex(OLD_SUM.tcp), state: "ok" },
    },
    show: null,
  };
  const push = (next: Partial<FieldsState>, ko: string, en: string) => {
    f = { ...f, changed: null, show: null, ...next };
    fields.push({ state: f, caption: say(ko, en) });
  };
  push(
    {},
    "패킷 하나에 체크섬이 둘 있습니다. 저마다 덮는 칸이 다릅니다.",
    "One packet carries two checksums, and each covers different fields.",
  );
  push(
    { show: "ip" },
    "IP 체크섬은 IP 헤더를 덮습니다. TTL 과 두 주소입니다.",
    "The IP checksum covers the IP header: the TTL and both addresses.",
  );
  push(
    { show: "tcp" },
    "TCP 체크섬은 포트와 함께 두 주소까지 덮습니다.",
    "The TCP checksum covers the port, and both addresses as well.",
  );
  push(
    { values: { ...f.values, src: NEW_IP }, changed: "src" },
    "공유기가 출발지 주소를 바꿉니다.",
    "The router rewrites the source address.",
  );
  push(
    {
      sums: {
        ip: { value: hex(OLD_SUM.ip), state: "wrong" },
        tcp: { value: hex(OLD_SUM.tcp), state: "wrong" },
      },
    },
    "둘 다 이 주소를 덮으므로, 두 체크섬이 모두 맞지 않게 됩니다.",
    "Both cover that address, so now both checksums are wrong.",
  );
  push(
    { values: { ...f.values, ttl: "63" }, changed: "ttl" },
    "라우터라서 TTL 도 하나 줄입니다.",
    "As any router does, it also lowers the TTL by one.",
  );
  const [o1, o2] = words(OLD_IP);
  const [n1, n2] = words(NEW_IP);
  const ip = adjust(OLD_SUM.ip, [o1, o2, ttlWord(64)], [n1, n2, ttlWord(63)]);
  push(
    { sums: { ...f.sums, ip: { value: hex(ip), state: "fixed" } }, show: "ip" },
    "IP 체크섬을 고칩니다. 바뀐 주소와 TTL 이 들어갑니다.",
    "It fixes the IP checksum for the new address and TTL.",
  );
  const tcp = adjust(OLD_SUM.tcp, [o1, o2], [n1, n2]);
  push(
    { sums: { ...f.sums, tcp: { value: hex(tcp), state: "fixed" } }, show: "tcp" },
    "포트는 그대로인데 TCP 체크섬도 고칩니다. 주소를 덮기 때문입니다.",
    "The port is unchanged, yet the TCP checksum needs fixing too: it covers the address.",
  );

  const math: Frame<ChecksumState>[] = [];
  let m: MathState = {
    view: "math",
    value: hex(OLD_SUM.tcp),
    kind: "checksum",
    taken: false,
    added: false,
    checked: false,
  };
  const step = (next: Partial<MathState>, ko: string, en: string) => {
    m = { ...m, ...next };
    math.push({ state: m, caption: say(ko, en) });
  };
  step(
    {},
    "옛 TCP 체크섬입니다. 많은 칸을 더해 얻은 값입니다.",
    "This is the old TCP checksum, the result of adding up many fields.",
  );
  let c = flip(OLD_SUM.tcp);
  step(
    { value: hex(c), kind: "sum" },
    "비트를 뒤집으면 더하던 때의 합이 나옵니다.",
    "Flip its bits and you get back the running sum.",
  );
  for (const w of [o1, o2]) c = add16(c, flip(w));
  step(
    { value: hex(c), taken: true },
    "합에서 옛 주소의 두 조각을 뺍니다.",
    "Take the two pieces of the old address out of the sum.",
  );
  for (const w of [n1, n2]) c = add16(c, w);
  step(
    { value: hex(c), added: true },
    "그 자리에 새 주소의 두 조각을 더합니다.",
    "Put the two pieces of the new address in their place.",
  );
  step(
    { value: hex(flip(c)), kind: "checksum" },
    "다시 뒤집으면 새 체크섬입니다.",
    "Flip it once more, and that is the new checksum.",
  );
  if (flip(c) !== tcp) throw new Error("두 길의 답이 다르다");
  step(
    { checked: true },
    "실험에서 잡은 값과 같습니다. 나머지 칸은 읽지도 않았습니다.",
    "It matches the captured value, and no other field was even read.",
  );
  return [
    { label: say("칸과 체크섬", "What is covered"), frames: fields },
    { label: say("차이만 고치기", "Only the change"), frames: math },
  ];
}
