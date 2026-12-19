// MTU 와 터널 오버헤드(NET-012): 터널 헤더 차감 계산과 경로 MTU, 68/576 바닥.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MtuStep =
  "eth" | "pppoe" | "gre" | "vxlan" | "path-links" | "path-min" | "floors" | "df-fork";

export interface MtuState {
  mode: "tunnel" | "path";
  step: MtuStep;
  mtu: number;
}

export function describe(s: MtuState): string {
  switch (s.step) {
    case "eth":
      return "이더넷 링크의 기본 MTU 는 IP 헤더를 포함해 1500바이트";
    case "pppoe":
      return "PPPoE 는 헤더 6B 와 PPP 번호 2B 를 빼 MTU 가 1492바이트로 줄어듦";
    case "gre":
      return "GRE 터널은 바깥 IPv4 20B 와 GRE 4B 를 빼 MTU 가 1476바이트";
    case "vxlan":
      return "VXLAN 은 IP 20 + UDP 8 + VXLAN 8 + 안쪽 이더넷 14 를 빼 1450바이트";
    case "path-links":
      return "A-R1 1500, R1-R2 576, R2-B 1500 링크 세 개가 한 경로를 이룸";
    case "path-min":
      return "경로 MTU 는 길 위 모든 링크 MTU 의 최솟값인 576바이트";
    case "floors":
      return "RFC 791 바닥: 모든 모듈은 68B(60+8) 전달, 모든 목적지는 576B 수신 필수";
    case "df-fork":
      return "MTU 를 넘기면 DF 끔은 조각 나누기, DF 켬은 버리고 Frag Needed 회신";
  }
}

const TUNNEL_FRAMES: readonly { state: MtuState; ko: string; en: string }[] = [
  {
    state: { mode: "tunnel", step: "eth", mtu: 1500 },
    ko: "이더넷 MTU 1500 은 IP 헤더를 포함하고 링크 헤더는 뺀 크기다.",
    en: "Ethernet MTU 1500 includes the IP header and excludes the link header.",
  },
  {
    state: { mode: "tunnel", step: "pppoe", mtu: 1492 },
    ko: "PPPoE 는 6B 헤더와 2B PPP 번호를 빼 최대 1492 가 된다.",
    en: "PPPoE subtracts a 6 B header and 2 B PPP ID, capping MTU at 1492.",
  },
  {
    state: { mode: "tunnel", step: "gre", mtu: 1476 },
    ko: "GRE 는 바깥 IP 20B 와 GRE 4B 를 감싸 MTU 가 1476 으로 준다.",
    en: "GRE wraps outer IPv4 (20 B) and GRE (4 B), leaving MTU 1476.",
  },
  {
    state: { mode: "tunnel", step: "vxlan", mtu: 1450 },
    ko: "VXLAN 은 바깥 헤더 50B 를 빼 1450, WireGuard 는 기본 1420 이다.",
    en: "VXLAN takes 50 B of outer headers (MTU 1450); WireGuard defaults to 1420.",
  },
];

const PATH_FRAMES: readonly { state: MtuState; ko: string; en: string }[] = [
  {
    state: { mode: "path", step: "path-links", mtu: 1500 },
    ko: "A 와 B 는 1500 링크지만 가운데 R1-R2 링크는 MTU 576 이다.",
    en: "A and B sit on 1500 links, while the middle R1-R2 link is MTU 576.",
  },
  {
    state: { mode: "path", step: "path-min", mtu: 576 },
    ko: "경로 MTU 는 길에 놓인 링크 MTU 중 가장 작은 576 으로 정해진다.",
    en: "Path MTU is the smallest link MTU along the route: 576 bytes.",
  },
  {
    state: { mode: "path", step: "floors", mtu: 68 },
    ko: "RFC 791 바닥은 전달 68B(최대 헤더 60 + 8)와 목적지 수신 576B 다.",
    en: "RFC 791 floors: every node forwards 68 B (60+8) and receives 576 B.",
  },
  {
    state: { mode: "path", step: "df-fork", mtu: 576 },
    ko: "576 을 넘기면 DF 끔은 쪼개고, DF 켬은 버리고 Frag Needed 를 보낸다.",
    en: "Above 576, DF=0 fragments it; DF=1 drops it and sends Frag Needed.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<MtuState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "터널 헤더 빼기" : "Tunnel overhead",
      frames: TUNNEL_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "경로 MTU 와 바닥" : "Path MTU & floors",
      frames: PATH_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
