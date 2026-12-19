// DHCP 메시지와 옵션 (NET-015): 고정 칸 236B + 매직 쿠키 + TLV 옵션, 그리고 브로드캐스트 플래그.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MsgStep = "layout" | "discover" | "offer" | "ack" | "renew";
export type FlagStep = "compare" | "unicast" | "broadcast" | "exception";

export type DhcpMsgState = { mode: "format"; step: MsgStep } | { mode: "flag"; step: FlagStep };

export function scenarios(locale: Locale): Scenario<DhcpMsgState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  return [
    {
      label: say("헤더와 옵션", "Header & options"),
      frames: [
        {
          state: { mode: "format", step: "layout" },
          caption: say(
            "DHCP 메시지는 고정 236B, 매직 쿠키 4B, 가변 옵션으로 나뉜다.",
            "Every DHCP message has 236 fixed bytes, a 4-byte magic cookie, and options.",
          ),
        },
        {
          state: { mode: "format", step: "discover" },
          caption: say(
            "DISCOVER 는 op=1, 주소 칸은 0 이고 옵션 53 에 종류(1)를 적는다.",
            "DISCOVER sets op=1, zeros both IP fields, and sets option 53 to type 1.",
          ),
        },
        {
          state: { mode: "format", step: "offer" },
          caption: say(
            "OFFER 는 op=2 이며 서버가 주는 주소 yiaddr 와 임대, 설정 옵션을 채운다.",
            "OFFER sets op=2, fills yiaddr with the proposed IP, plus lease and options.",
          ),
        },
        {
          state: { mode: "format", step: "ack" },
          caption: say(
            "ACK 한 통에 yiaddr, 서브넷 마스크(1), 라우터(3), DNS(6)가 함께 온다.",
            "One ACK delivers yiaddr, subnet mask (1), router (3), and DNS (6) together.",
          ),
        },
        {
          state: { mode: "format", step: "renew" },
          caption: say(
            "갱신 REQUEST 는 이미 쓰는 주소라 ciaddr 를 채우고 yiaddr 는 비운다.",
            "A renewing REQUEST fills ciaddr with its current IP and leaves yiaddr zero.",
          ),
        },
      ],
    },
    {
      label: say("플래그 비트", "Broadcast flag"),
      frames: [
        {
          state: { mode: "flag", step: "compare" },
          caption: say(
            "giaddr 와 ciaddr 가 0 일 때 PC 는 flags 첫 비트로 답 받는 길을 고른다.",
            "When giaddr and ciaddr are 0, bit 0 of flags picks how replies are sent.",
          ),
        },
        {
          state: { mode: "flag", step: "unicast" },
          caption: say(
            "flags=0x0000 이면 서버가 내 PC 의 MAC 과 yiaddr 로 유니캐스트한다.",
            "With flags=0x0000, the server unicasts OFFER and ACK to the PC's MAC and yiaddr.",
          ),
        },
        {
          state: { mode: "flag", step: "broadcast" },
          caption: say(
            "flags=0x8000 이면 서버가 255.255.255.255 와 ff:..:ff 로 브로드캐스트한다.",
            "With flags=0x8000, the server broadcasts replies to 255.255.255.255.",
          ),
        },
        {
          state: { mode: "flag", step: "exception" },
          caption: say(
            "giaddr 가 있으면 릴레이로, ciaddr 가 있으면 그 주소로 먼저 보낸다.",
            "If giaddr is set replies go to the relay; if ciaddr is set, to that IP.",
          ),
        },
      ],
    },
  ];
}

export function describe(s: DhcpMsgState): string {
  if (s.mode === "format") {
    return `DHCP message format step: ${s.step}`;
  }
  return `DHCP broadcast flag step: ${s.step}`;
}
