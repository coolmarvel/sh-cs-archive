// 네 메시지: 주소 받기 (NET-015): DISCOVER, OFFER, REQUEST, ACK 와 브로드캐스트.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type DoraStep = "init" | "discover" | "offer" | "request" | "ack" | "bound";

export interface DoraState {
  step: DoraStep;
  clientState: "INIT" | "SELECTING" | "REQUESTING" | "BOUND";
  clientIp: string;
  poolState: "free" | "offered" | "leased";
}

export function scenarios(locale: Locale): Scenario<DoraState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("네 메시지", "Four messages"),
      frames: [
        {
          state: { step: "init", clientState: "INIT", clientIp: "0.0.0.0", poolState: "free" },
          caption: say(
            "막 켠 PC 는 자기 IP 도 서버 IP 도 모른다. 상태는 INIT 이다.",
            "A PC that just booted knows neither its own IP nor the server's (INIT).",
          ),
        },
        {
          state: {
            step: "discover",
            clientState: "SELECTING",
            clientIp: "0.0.0.0",
            poolState: "free",
          },
          caption: say(
            "PC 가 0.0.0.0:68 에서 255.255.255.255:67 로 DISCOVER 를 외친다.",
            "The PC broadcasts DISCOVER from 0.0.0.0:68 to 255.255.255.255:67.",
          ),
        },
        {
          state: {
            step: "offer",
            clientState: "SELECTING",
            clientIp: "0.0.0.0",
            poolState: "offered",
          },
          caption: say(
            "서버가 192.0.2.100 을 OFFER 로 제안한다. PC 는 아직 주소를 걸지 않는다.",
            "The server proposes 192.0.2.100 in OFFER; the PC does not configure it yet.",
          ),
        },
        {
          state: {
            step: "request",
            clientState: "REQUESTING",
            clientIp: "0.0.0.0",
            poolState: "offered",
          },
          caption: say(
            "PC 가 옵션 50 과 54 를 담아 REQUEST 도 망 전체로 브로드캐스트한다.",
            "The PC broadcasts REQUEST with options 50 and 54 so every server hears.",
          ),
        },
        {
          state: {
            step: "ack",
            clientState: "REQUESTING",
            clientIp: "0.0.0.0",
            poolState: "leased",
          },
          caption: say(
            "서버가 임대를 기록하고 마스크, 게이트웨이, DNS 를 담아 ACK 를 보낸다.",
            "The server records the lease and sends ACK with mask, gateway, and DNS.",
          ),
        },
        {
          state: {
            step: "bound",
            clientState: "BOUND",
            clientIp: "192.0.2.100/24",
            poolState: "leased",
          },
          caption: say(
            "ACK 를 받은 뒤에야 PC 가 192.0.2.100 을 걸고 BOUND 상태가 된다.",
            "Only after ACK does the PC apply 192.0.2.100 and enter the BOUND state.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: DoraState): string {
  return `DHCP ${s.step}: client ${s.clientState} (${s.clientIp}), server pool=${s.poolState}`;
}
