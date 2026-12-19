// 자바 DatagramSocket 과 큰 UDP(NET-012): DF 끔 65,507B(133조각)/65,508B 예외와 IP_DONTFRAGMENT 침묵 함정.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type JavaUdpStep =
  | "udp-4000"
  | "udp-65507"
  | "udp-65508"
  | "udp-app"
  | "df-4000"
  | "df-1472-first"
  | "df-frag-needed"
  | "df-1472-second"
  | "df-548";

export interface JavaUdpState {
  mode: "nodf" | "withdf";
  step: JavaUdpStep;
}

export function describe(s: JavaUdpState): string {
  switch (s.step) {
    case "udp-4000":
      return "DF 없이 4000B 전송: A 링크 3조각, R1 재분할 뒤 B 링크 8조각으로 수신";
    case "udp-65507":
      return "최대치 65,507B(65535-20-8) 전송: A 45조각, B 133조각 전부 와야 수신";
    case "udp-65508":
      return "65,508B 는 IPv4 데이터그램 한계 초과: OS EMSGSIZE -> SocketException: Message too long";
    case "udp-app":
      return "UDP 는 MSS 가 없으므로 앱이 EDNS 1232B 처럼 작게 나누고 재전송을 직접 설계";
    case "df-4000":
      return "IP_DONTFRAGMENT=true 로 4000B 전송: 첫 링크 1500 초과라 즉시 SocketException";
    case "df-1472-first":
      return "첫 번째 1472B(전체 1500B): send() 는 예외 없이 성공하지만 R1(576)에서 조용히 버려짐";
    case "df-frag-needed":
      return "R1 이 mtu=576 Frag Needed 를 A 로 보내 A 커널이 경로 MTU 576 캐시";
    case "df-1472-second":
      return "두 번째 1472B 부터는 A 커널이 캐시한 576 으로 차단해 SocketException 발생";
    case "df-548":
      return "548B(548 + 8 + 20 = 576, ID 0)는 조각화 없이 B 에 무사히 도착";
  }
}

const NODF_FRAMES: readonly { state: JavaUdpState; ko: string; en: string }[] = [
  {
    state: { mode: "nodf", step: "udp-4000" },
    ko: "DF 없이 4000B 를 보내면 A 에서 3조각, R1 을 지나 8조각으로 B 에 닿는다.",
    en: "Without DF, 4000 B leaves A in 3 pieces and reaches B in 8 pieces.",
  },
  {
    state: { mode: "nodf", step: "udp-65507" },
    ko: "65,507B 는 133조각이 하나도 안 빠져야 도착하며 하나만 잃어도 전부가 사라진다.",
    en: "65,507 B splits into 133 fragments; losing any 1 loses all 65,507 B.",
  },
  {
    state: { mode: "nodf", step: "udp-65508" },
    ko: "65,508B 는 65,507 한계를 넘어 OS 가 거절하고 SocketException 이 난다.",
    en: "65,508 B exceeds 65,535 - 20 - 8; OS returns EMSGSIZE -> SocketException.",
  },
  {
    state: { mode: "nodf", step: "udp-app" },
    ko: "UDP 는 MSS 가 없으므로 DNS EDNS 1232B 처럼 앱이 크기를 직접 지켜야 한다.",
    en: "UDP has no MSS, so apps (like DNS EDNS 1232 B) must cap payload size.",
  },
];

const WITHDF_FRAMES: readonly { state: JavaUdpState; ko: string; en: string }[] = [
  {
    state: { mode: "withdf", step: "df-4000" },
    ko: "DF 를 켠 4000B 는 첫 링크 1500 보다 커 즉시 SocketException 이 난다.",
    en: "With IP_DONTFRAGMENT, 4000 B exceeds local MTU 1500 and throws at once.",
  },
  {
    state: { mode: "withdf", step: "df-1472-first" },
    ko: "첫 1472B 는 첫 링크에 들어 send() 가 성공하지만 R1 에서 예외 없이 버려진다.",
    en: "First 1472 B fits link 1 so send() succeeds, then R1 drops it silently.",
  },
  {
    state: { mode: "withdf", step: "df-frag-needed" },
    ko: "R1 이 돌려준 Frag Needed(mtu 576)로 A 커널이 경로 MTU 576 을 기억한다.",
    en: "R1's Frag Needed (mtu=576) teaches A's kernel the 576 Path MTU.",
  },
  {
    state: { mode: "withdf", step: "df-1472-second" },
    ko: "두 번째 1472B 부터는 커널이 보내기 전에 막아 SocketException 을 던진다.",
    en: "On the second 1472 B send, A's kernel refuses it with SocketException.",
  },
  {
    state: { mode: "withdf", step: "df-548" },
    ko: "548B(548 + 8 + 20 = 576)로 줄이면 ID 0 인 원자 패킷으로 B 에 닿는다.",
    en: "Shrinking to 548 B (576 total, ID 0) reaches B unfragmented.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<JavaUdpState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "DF 끔: 65,507B 한계" : "DF off: 65,507 B limit",
      frames: NODF_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "IP_DONTFRAGMENT 함정" : "IP_DONTFRAGMENT trap",
      frames: WITHDF_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
