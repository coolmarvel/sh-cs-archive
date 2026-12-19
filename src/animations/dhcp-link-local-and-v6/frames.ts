// 169.254 링크 로컬(APIPA) 자가 할당과 DHCPv6 비교(NET-015).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type FallbackStep =
  | "timeout"
  | "probe"
  | "assign"
  | "local-only"
  | "keep-asking"
  | "v6-cast"
  | "v6-port"
  | "v6-msg"
  | "v6-slaac";

export interface DhcpFallbackState {
  mode: "apipa" | "v6";
  step: FallbackStep;
}

export function describe(s: DhcpFallbackState): string {
  switch (s.step) {
    case "timeout":
      return "DISCOVER 에 응답하는 DHCP 서버가 없어 시간 초과";
    case "probe":
      return "169.254.1.0 ~ 169.254.254.255 에서 임의 주소를 골라 ARP Probe 세 번 전송";
    case "assign":
      return "충돌이 없어 169.254.78.126/16 을 걸고 ARP 로 두 번 알림";
    case "local-only":
      return "같은 링크 이웃과는 통신하지만 라우터가 넘기지 않아 인터넷 불가";
    case "keep-asking":
      return "169.254 주소를 쓰면서도 서버 복구에 대비해 DISCOVER 계속 전송";
    case "v6-cast":
      return "DHCPv4 는 브로드캐스트, DHCPv6 는 멀티캐스트 사용";
    case "v6-port":
      return "DHCPv4 는 UDP 68 과 67, DHCPv6 는 UDP 546 과 547 사용";
    case "v6-msg":
      return "DHCPv6 메시지 네 개는 Solicit, Advertise, Request, Reply";
    case "v6-slaac":
      return "IPv6 는 라우터 광고 기반 SLAAC 와 DHCPv6 를 대신하거나 함께 사용";
  }
}

const APIPA_FRAMES: readonly { state: DhcpFallbackState; ko: string; en: string }[] = [
  {
    state: { mode: "apipa", step: "timeout" },
    ko: "PC 가 DISCOVER 를 여러 번 보내지만 응답하는 DHCP 서버가 없다.",
    en: "The PC sends DISCOVER repeatedly, yet no DHCP server answers.",
  },
  {
    state: { mode: "apipa", step: "probe" },
    ko: "169.254.1.0 ~ 254.255 에서 임의 주소를 골라 ARP Probe 를 보낸다.",
    en: "It picks 169.254.78.126 from 169.254.1.0 to .254.255 and runs ARP Probes.",
  },
  {
    state: { mode: "apipa", step: "assign" },
    ko: "아무도 쓰지 않으면 169.254.78.126/16 을 걸고 ARP 로 두 번 알린다.",
    en: "With no reply, it applies 169.254.78.126/16 and announces it twice.",
  },
  {
    state: { mode: "apipa", step: "local-only" },
    ko: "같은 링크 이웃과는 통하지만 라우터가 넘기지 않아 인터넷은 안 된다.",
    en: "Same-link neighbors work, but routers never forward 169.254 to the Internet.",
  },
  {
    state: { mode: "apipa", step: "keep-asking" },
    ko: "169.254 주소를 쓰면서도 DHCP 서버가 돌아올지 DISCOVER 를 계속 보낸다.",
    en: "Even while using 169.254, the client keeps sending periodic DISCOVER.",
  },
];

const V6_FRAMES: readonly { state: DhcpFallbackState; ko: string; en: string }[] = [
  {
    state: { mode: "v6", step: "v6-cast" },
    ko: "DHCPv6(RFC 9915)는 브로드캐스트 대신 멀티캐스트로 서버를 찾는다.",
    en: "DHCPv6 (RFC 9915) replaces IPv4 broadcast with IPv6 multicast.",
  },
  {
    state: { mode: "v6", step: "v6-port" },
    ko: "UDP 포트는 68, 67 대신 클라이언트 546, 서버 547 을 쓴다.",
    en: "UDP ports shift from 68 and 67 to 546 (client) and 547 (server).",
  },
  {
    state: { mode: "v6", step: "v6-msg" },
    ko: "메시지 이름도 Solicit, Advertise, Request, Reply 로 바뀐다.",
    en: "The four messages are named Solicit, Advertise, Request, and Reply.",
  },
  {
    state: { mode: "v6", step: "v6-slaac" },
    ko: "IPv6 호스트는 라우터 광고만으로 주소를 만드는 SLAAC 도 함께 쓴다.",
    en: "IPv6 hosts can also self-configure with SLAAC, alone or with DHCPv6.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<DhcpFallbackState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "169.254 할당" : "169.254 fallback",
      frames: APIPA_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: "DHCPv4 vs v6",
      frames: V6_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
