// PMTUD 블랙홀과 ICMPv6(NET-010): Frag Needed 차단 시 큰 전송 정지, PLPMTUD, ICMPv6 와 이웃 찾기.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type BhV6Step =
  | "hdr-ok"
  | "seg-drop"
  | "icmp-drop"
  | "stall"
  | "fix"
  | "v6-hdr"
  | "v6-types"
  | "v6-ptb"
  | "v6-ndp";

export interface IcmpBhV6State {
  mode: "bh" | "v6";
  step: BhV6Step;
}

export function describe(s: IcmpBhV6State): string {
  switch (s.step) {
    case "hdr-ok":
      return "작은 HTTP 200 OK 응답 헤더는 MTU 1400 링크를 무사히 통과해 A 에 도착";
    case "seg-drop":
      return "B 가 보낸 1500B 큰 TCP 본문 세그먼트(DF=1)가 R2 에서 버려짐";
    case "icmp-drop":
      return "방화벽이 Frag Needed 를 버려 B 는 MTU 1400 사실을 알지 못함";
    case "stall":
      return "B 가 같은 1500B 세그먼트만 재전송하다 0바이트 시간 초과(curl 28)로 중단";
    case "fix":
      return "Frag Needed 허용 또는 tcp_mtu_probing(PLPMTUD)으로 200KB 내려받기 성공";
    case "v6-hdr":
      return "ICMPv4 는 Protocol 1, ICMPv6 는 Next Header 58 과 맨 위 비트로 오류/정보 구분";
    case "v6-types":
      return "ICMPv6 는 1 도달 불가, 2 Packet Too Big, 3 시간 초과, 128/129 Echo 번호 사용";
    case "v6-ptb":
      return "IPv6 라우터는 쪼개지 않아(최소 1280) Packet Too Big 회신이 필수(MUST)";
    case "v6-ndp":
      return "이웃 찾기(유형 133~137)가 ARP 를 대신해 ICMPv6 를 다 막으면 이웃도 못 찾음";
  }
}

const BH_FRAMES: readonly { state: IcmpBhV6State; ko: string; en: string }[] = [
  {
    state: { mode: "bh", step: "hdr-ok" },
    ko: "작은 HTTP 200 OK 헤더는 1400 링크를 무사히 넘어 A 에 닿는다.",
    en: "The small HTTP 200 OK header crosses the 1400 link to A without trouble.",
  },
  {
    state: { mode: "bh", step: "seg-drop" },
    ko: "B 가 보낸 1500B 본문 세그먼트(DF 켬)는 R2 에서 1400 링크에 막혀 버려진다.",
    en: "B's 1500-byte TCP body segment (DF set) is dropped by R2 at the 1400 link.",
  },
  {
    state: { mode: "bh", step: "icmp-drop" },
    ko: "방화벽이 Frag Needed 를 버리면 B 는 크기를 줄여야 함을 끝내 모른다.",
    en: "When a firewall drops Frag Needed, B never learns it must shrink segments.",
  },
  {
    state: { mode: "bh", step: "stall" },
    ko: "B 가 1500B 만 되풀이해 보내다 본문 0바이트 시간 초과(curl 28)로 멈춘다.",
    en: "B keeps resending 1500 B until curl times out with 0 body bytes (exit 28).",
  },
  {
    state: { mode: "bh", step: "fix" },
    ko: "Frag Needed 를 허용하거나 tcp_mtu_probing 을 켜면 200KB 가 4ms 만에 온다.",
    en: "Allowing Frag Needed or enabling tcp_mtu_probing finishes 200 KB in 4 ms.",
  },
];

const V6_FRAMES: readonly { state: IcmpBhV6State; ko: string; en: string }[] = [
  {
    state: { mode: "v6", step: "v6-hdr" },
    ko: "ICMPv6 는 Next Header 58 로 오류(0~127)와 정보(128~255)를 나눈다.",
    en: "ICMPv6 uses Next Header 58, splitting errors (0..127) and info (128..255).",
  },
  {
    state: { mode: "v6", step: "v6-types" },
    ko: "도달 불가 1, Packet Too Big 2, 시간 초과 3, Echo 128/129 로 번호가 바뀐다.",
    en: "Types renumber to 1 Unreachable, 2 Packet Too Big, 3 Time Exceeded, 128/129.",
  },
  {
    state: { mode: "v6", step: "v6-ptb" },
    ko: "IPv6 는 출발지만 쪼개므로(최소 1280) Packet Too Big 이 반드시 필요하다.",
    en: "IPv6 routers never fragment (min MTU 1280), making Packet Too Big a MUST.",
  },
  {
    state: { mode: "v6", step: "v6-ndp" },
    ko: "이웃 찾기(133~137)가 ARP 를 대신해 ICMPv6 를 다 막으면 같은 망 통신도 끊긴다.",
    en: "Neighbor Discovery (133..137) replaces ARP; blocking all ICMPv6 breaks LANs.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpBhV6State>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "PMTUD 블랙홀" : "PMTUD black hole",
      frames: BH_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: "ICMPv4 vs v6",
      frames: V6_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
