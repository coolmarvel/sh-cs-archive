// 라우팅 표 따라가기 (NET-006). 패킷 셋이 차례로 와서 표에서 자기 줄을 찾고 그 줄이 가리키는 길로 나간다.
// 줄이 겹치지 않는 표라 맞는 줄은 (기본 경로를 빼면) 하나뿐이다. 겹칠 때는 longest-prefix-match 장면.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { networkOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export interface Route {
  id: "lan" | "vpn" | "default";
  net: string;
  len: number;
  /** 다음 홉. 바로 닿으면 null */
  via: string | null;
  dev: string;
}

export const TABLE: readonly Route[] = [
  { id: "lan", net: "192.168.0.0", len: 24, via: null, dev: "eth0" },
  { id: "vpn", net: "10.20.0.0", len: 16, via: null, dev: "tun0" },
  { id: "default", net: "0.0.0.0", len: 0, via: "192.168.0.1", dev: "eth0" },
];

export const matches = (r: Route, dst: string) => networkOf(toInt(dst), r.len) === toInt(r.net);

/** 맞는 줄 가운데 기본 경로가 아닌 줄, 없으면 기본 경로 */
export const pick = (dst: string): Route =>
  TABLE.filter((r) => matches(r, dst)).sort((a, b) => b.len - a.len)[0];

export interface RouteState {
  packet: { dst: string; at: "host" | "out" } | null;
  /** 찾은 줄 */
  row: Route["id"] | null;
  /** 맞지 않아 지나친 줄 */
  missed: readonly Route["id"][];
  /** 패킷 없이 세 길을 한꺼번에 보이는 단계: 줄과 장비를 잇기, 마지막 정리 */
  all: "exits" | "sum" | null;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: RouteState): string {
  if (!s.packet)
    return `table of ${TABLE.length} rows | no packet${s.all === "exits" ? " | each row leads to its exit" : s.all ? " | own subnet direct, known network its way, the rest to the router" : ""}`;
  const r = TABLE.find((x) => x.id === s.row);
  const found = r
    ? `${r.net}/${r.len} via ${r.via ?? "nobody"} dev ${r.dev}`
    : s.missed.length
      ? `no match in ${s.missed.join(", ")}`
      : "looking";
  return `to ${s.packet.dst} | ${found} | ${s.packet.at === "out" ? "sent" : "waiting"}`;
}

export function scenarios(locale: Locale): Scenario<RouteState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<RouteState>[] = [];
  let s: RouteState = { packet: null, row: null, missed: [], all: null };
  const push = (next: Partial<RouteState>, ko: string, en: string) => {
    s = { ...s, all: null, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const arrive = (dst: string) => ({
    packet: { dst, at: "host" as const },
    row: null,
    missed: [],
  });
  const found = () => ({ row: pick(s.packet!.dst).id });
  const send = () => ({ packet: { ...s.packet!, at: "out" as const } });

  push(
    {},
    "A 의 라우팅 표입니다. 한 줄에 하나씩 목적지와 다음에 넘길 곳이 적혀 있습니다.",
    "A's routing table. Each row gives a destination and where to hand the packet next.",
  );
  push(
    { all: "exits" },
    "괄호 안은 내보낼 자리입니다. eth0 은 랜 카드, tun0 은 VPN 이 만든 터널입니다.",
    "In brackets is the way out: eth0 is the LAN card, tun0 a tunnel made by the VPN.",
  );
  push(
    arrive("192.168.0.30"),
    "첫 패킷은 옆 PC, 192.168.0.30 에게 갑니다.",
    "The first packet is for the PC next door, 192.168.0.30.",
  );
  push(
    found(),
    "첫 줄 192.168.0.0/24 와 맞습니다. 내가 붙은 서브넷이라 다음 홉이 없습니다.",
    "The first row, 192.168.0.0/24, matches. It is A's own subnet, so there is no next hop.",
  );
  push(
    send(),
    "넘길 라우터가 없으니 목적지에게 바로 보냅니다.",
    "With no router in between, it goes straight to the destination.",
  );
  push(
    arrive("10.20.1.5"),
    "둘째 패킷은 회사망의 서버 10.20.1.5 에게 갑니다.",
    "The second packet is for a server in the company network, 10.20.1.5.",
  );
  push(
    found(),
    "/16 은 앞의 두 수만 봅니다. 10.20 으로 시작하니 둘째 줄, 터널로 보냅니다.",
    "A /16 looks only at the first two numbers. 10.20 matches the second row: into the tunnel.",
  );
  push(
    send(),
    "패킷은 VPN 터널을 지나 회사망으로 갑니다.",
    "The packet goes through the VPN tunnel to the company network.",
  );
  const last = "203.0.113.20";
  push(
    {
      ...arrive(last),
      missed: TABLE.filter((r) => r.len > 0 && !matches(r, last)).map((r) => r.id),
    },
    "셋째는 인터넷의 203.0.113.20 에게 갑니다. 위의 두 줄과 맞지 않습니다.",
    "The third is for 203.0.113.20 on the Internet. It matches neither of the first two rows.",
  );
  push(
    found(),
    "남은 0.0.0.0/0 은 기본 경로입니다. 길이가 0 이라 어떤 목적지와도 맞습니다.",
    "What is left is 0.0.0.0/0, the default route. With length 0 it matches any destination.",
  );
  push(
    send(),
    "다음 홉 192.168.0.1 은 라우터 R 입니다. 넘겨도 IP 목적지는 그대로입니다.",
    "The next hop, 192.168.0.1, is router R. The IP destination stays the same.",
  );
  push(
    { packet: null, row: null, missed: [], all: "sum" },
    "내 서브넷은 바로, 적어 둔 망은 그 길로, 나머지는 모두 라우터에게 보냅니다.",
    "Own subnet: direct. A listed network: its own way. Everything else: to the router.",
  );
  return [{ label: say("패킷 셋", "Three packets"), frames }];
}
