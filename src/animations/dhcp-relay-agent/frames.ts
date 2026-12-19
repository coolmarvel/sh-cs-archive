// DHCP 릴레이 에이전트(NET-015): 브로드캐스트를 넘어 giaddr 로 다른 서브넷의 주소를 받는 과정.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type RelayStep = "bcast" | "relay-req" | "pick" | "relay-rep" | "deliver";

export interface DhcpRelayState {
  step: RelayStep;
}

export function describe(s: DhcpRelayState): string {
  switch (s.step) {
    case "bcast":
      return "서브넷 B 의 PC 가 giaddr 0, hops 0 으로 DISCOVER 브로드캐스트";
    case "relay-req":
      return "릴레이가 giaddr 에 198.51.100.1 을 적고 hops 를 1 로 올려 서버로 유니캐스트";
    case "pick":
      return "중앙 서버가 giaddr 를 보고 서브넷 B 풀에서 198.51.100.53 선택";
    case "relay-rep":
      return "서버가 옵션 54 에 자기 주소를 적어 giaddr 198.51.100.1 로 응답 전송";
    case "deliver":
      return "릴레이가 서브넷 B 의 PC 로 답을 전달해 198.51.100.53 확정";
  }
}

const FRAMES: readonly { state: DhcpRelayState; ko: string; en: string }[] = [
  {
    state: { step: "bcast" },
    ko: "서브넷 B 의 PC 가 브로드캐스트하지만 라우터를 넘지 못한다.",
    en: "The PC on subnet B broadcasts DISCOVER, which stops at the router.",
  },
  {
    state: { step: "relay-req" },
    ko: "릴레이가 giaddr 에 자기 주소를 적고 hops 를 올려 서버에 유니캐스트한다.",
    en: "The relay fills giaddr=198.51.100.1, sets hops=1, and unicasts to the server.",
  },
  {
    state: { step: "pick" },
    ko: "서버는 giaddr 를 보고 서브넷 B 풀에서 198.51.100.53 을 고른다.",
    en: "The server reads giaddr to choose 198.51.100.53 from subnet B's pool.",
  },
  {
    state: { step: "relay-rep" },
    ko: "서버는 답을 giaddr 로 보내며, 옵션 54 에는 서버 주소 192.0.2.2 를 적는다.",
    en: "The server replies to giaddr, placing its own IP 192.0.2.2 in option 54.",
  },
  {
    state: { step: "deliver" },
    ko: "릴레이가 답을 PC 에 넘겨 서브넷 B 주소 198.51.100.53 이 적용된다.",
    en: "The relay delivers the reply, and the PC configures 198.51.100.53.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<DhcpRelayState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "릴레이 전달" : "Relay flow",
      frames: FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
