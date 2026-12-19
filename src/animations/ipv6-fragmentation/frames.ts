// IPv6 조각화(NET-012): 라우터 조각화 금지와 출발지 직접 분할(Next Header 44, 1232+228), IPv4 비교.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type V6FragStep =
  | "v6-send"
  | "v6-ptb"
  | "v6-cache"
  | "v6-src-split"
  | "v6-dir"
  | "cmp-who"
  | "cmp-mtu"
  | "cmp-hdr"
  | "cmp-id";

export interface V6FragState {
  mode: "source" | "compare";
  step: V6FragStep;
}

export function describe(s: V6FragState): string {
  switch (s.step) {
    case "v6-send":
      return "A 가 -M dont 로 1500B IPv6 Echo 를 보냄(가운데 링크 MTU 1280)";
    case "v6-ptb":
      return "IPv6 라우터 R1 은 절대 쪼개지 않고 버린 뒤 Packet Too Big(mtu=1280) 회신";
    case "v6-cache":
      return "A 의 IPv6 경로 캐시에 mtu 1280(만료 600초) 기록";
    case "v6-src-split":
      return "A 가 직접 8B Fragment 확장 헤더(Next Header 44, 32b ID)를 붙여 1232 + 228B 로 분할";
    case "v6-dir":
      return "돌아오는 1500B 응답도 R2 가 B 에게 Packet Too Big 을 보내 방향마다 따로 학습";
    case "cmp-who":
      return "IPv4 는 출발지와 라우터 모두 분할 가능, IPv6 는 출발지 노드만 분할(RFC 8200 4.5)";
    case "cmp-mtu":
      return "최소 링크 MTU: IPv4 는 68B(수신 576B), IPv6 는 모든 링크 1280B 이상 필수";
    case "cmp-hdr":
      return "IPv4 는 기본 20B 헤더에 항상 포함, IPv6 는 쪼갤 때만 8B Fragment 확장 헤더(NH 44)";
    case "cmp-id":
      return "Identification 은 16비트에서 32비트로 두 배, DF 깃발은 불필요해 제거됨";
  }
}

const SOURCE_FRAMES: readonly { state: V6FragState; ko: string; en: string }[] = [
  {
    state: { mode: "source", step: "v6-send" },
    ko: "A 가 -M dont 로 1500B IPv6 요청을 보내도 R1 은 쪼개지 않는다.",
    en: "Even with -M dont, A sends 1500 B over IPv6 toward the 1280 link.",
  },
  {
    state: { mode: "source", step: "v6-ptb" },
    ko: "R1 은 버리고 mtu 1280 을 담은 Packet Too Big 을 돌려보낸다.",
    en: "R1 drops it and returns ICMPv6 Packet Too Big (mtu=1280).",
  },
  {
    state: { mode: "source", step: "v6-cache" },
    ko: "A 의 경로 캐시에 mtu 1280 이 기록된다(만료 약 600초).",
    en: "A caches mtu 1280 on the IPv6 route (expires ~600 s).",
  },
  {
    state: { mode: "source", step: "v6-src-split" },
    ko: "A 가 직접 Fragment 확장 헤더(44)를 붙여 1232 + 228B 로 쪼갠다.",
    en: "A inserts Fragment header (NH 44) and splits 1460 B into 1232 + 228 B.",
  },
  {
    state: { mode: "source", step: "v6-dir" },
    ko: "B 의 응답도 R2 가 Packet Too Big 으로 알려 방향마다 따로 1280 을 배운다.",
    en: "R2 sends Packet Too Big to B for the reply too: PMTUD runs per direction.",
  },
];

const COMPARE_FRAMES: readonly { state: V6FragState; ko: string; en: string }[] = [
  {
    state: { mode: "compare", step: "cmp-who" },
    ko: "IPv6 는 길 위의 라우터 조각화를 완전히 없애 출발지만 쪼갠다.",
    en: "IPv6 removes router fragmentation completely: only sources split.",
  },
  {
    state: { mode: "compare", step: "cmp-mtu" },
    ko: "대신 모든 IPv6 링크는 최소 MTU 1280 이상이어야 한다(576 불가).",
    en: "In exchange every IPv6 link must have MTU >= 1280 (576 is rejected).",
  },
  {
    state: { mode: "compare", step: "cmp-hdr" },
    ko: "조각 칸은 기본 헤더에서 빠져 8B 확장 헤더(Next Header 44)로 옮겼다.",
    en: "Fragment fields leave the base header for an 8 B extension header (44).",
  },
  {
    state: { mode: "compare", step: "cmp-id" },
    ko: "ID 는 32비트로 두 배 넓어졌고, DF 비트는 필요 없어 사라졌다.",
    en: "Identification doubles to 32 bits, and the DF flag disappears.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<V6FragState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "출발지 직접 쪼개기" : "Source splits",
      frames: SOURCE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "IPv4 대 IPv6 조각화" : "IPv4 vs IPv6",
      frames: COMPARE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
