// 두 서버 경쟁과 INIT-REBOOT/NAK(NET-015).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type TwoNakStep =
  | "discover"
  | "offers"
  | "request"
  | "clear-b"
  | "ack-a"
  | "boot"
  | "init-req"
  | "nak"
  | "restart"
  | "new-ip";

export interface DhcpTwoNakState {
  mode: "two" | "nak";
  step: TwoNakStep;
}

export function describe(s: DhcpTwoNakState): string {
  switch (s.step) {
    case "discover":
      return "PC 가 두 서버가 있는 망에 DISCOVER 를 브로드캐스트";
    case "offers":
      return "서버 A 는 .100, 서버 B 는 .150 을 각각 OFFER 로 제안";
    case "request":
      return "PC 가 옵션 54 에 서버 A 를 적어 REQUEST 를 망 전체로 브로드캐스트";
    case "clear-b":
      return "옵션 54 를 본 서버 B 가 자기 제안을 비우고 주소를 반납";
    case "ack-a":
      return "서버 A 가 임대를 기록하고 ACK 로 192.0.2.100 확정";
    case "boot":
      return "카페 주소 198.51.100.23 을 기억한 노트북이 회사 망에 접속";
    case "init-req":
      return "DISCOVER 없이 옵션 50 만 채운 INIT-REBOOT REQUEST 브로드캐스트";
    case "nak":
      return "회사 서버가 wrong network 까닭의 NAK 를 브로드캐스트, 옛 주소 삭제";
    case "restart":
      return "INIT 상태로 내려와 DISCOVER 를 처음부터 다시 브로드캐스트";
    case "new-ip":
      return "회사 망 주소 192.0.2.100 을 새로 받아 통신 시작";
  }
}

const TWO_FRAMES: readonly { state: DhcpTwoNakState; ko: string; en: string }[] = [
  {
    state: { mode: "two", step: "discover" },
    ko: "풀이 겹치지 않는 서버 A, B 가 있는 망에 DISCOVER 를 외친다.",
    en: "The PC broadcasts DISCOVER onto a LAN with servers A and B.",
  },
  {
    state: { mode: "two", step: "offers" },
    ko: "서버 A 는 .100, 서버 B 는 .150 으로 각자 OFFER 를 보낸다.",
    en: "Server A offers .100 and server B offers .150 from disjoint pools.",
  },
  {
    state: { mode: "two", step: "request" },
    ko: "PC 는 서버 A 를 고르고 옵션 54 를 채워 REQUEST 를 브로드캐스트한다.",
    en: "The PC picks A and broadcasts REQUEST with option 54 set to server A.",
  },
  {
    state: { mode: "two", step: "clear-b" },
    ko: "옵션 54 를 읽은 서버 B 는 뽑히지 않았음을 알고 제안을 비운다.",
    en: "Server B reads option 54, sees it was not picked, and clears its offer.",
  },
  {
    state: { mode: "two", step: "ack-a" },
    ko: "서버 A 가 임대를 기록하고 ACK 를 보내 192.0.2.100 이 확정된다.",
    en: "Server A records the lease and sends ACK to confirm 192.0.2.100.",
  },
];

const NAK_FRAMES: readonly { state: DhcpTwoNakState; ko: string; en: string }[] = [
  {
    state: { mode: "nak", step: "boot" },
    ko: "카페 주소 198.51.100.23 을 기억한 노트북이 회사 망에서 켜진다.",
    en: "A laptop remembering cafe IP 198.51.100.23 wakes on the office LAN.",
  },
  {
    state: { mode: "nak", step: "init-req" },
    ko: "DISCOVER 를 건너뛰고 옵션 50 만 채운 REQUEST 를 브로드캐스트한다.",
    en: "Skipping DISCOVER, it broadcasts REQUEST with option 50 and no option 54.",
  },
  {
    state: { mode: "nak", step: "nak" },
    ko: "회사 서버가 브로드캐스트 NAK 를 보내고 노트북은 옛 주소를 버린다.",
    en: "The office server broadcasts NAK (wrong network) and the laptop drops it.",
  },
  {
    state: { mode: "nak", step: "restart" },
    ko: "INIT 상태로 돌아간 노트북이 DISCOVER 를 처음부터 브로드캐스트한다.",
    en: "Back in INIT, the laptop starts over by broadcasting DISCOVER.",
  },
  {
    state: { mode: "nak", step: "new-ip" },
    ko: "새 DORA 절차를 거쳐 회사 망의 192.0.2.100 을 받아 쓴다.",
    en: "A fresh DORA handshake grants 192.0.2.100 on the office network.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<DhcpTwoNakState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "두 서버 경쟁" : "Two servers",
      frames: TWO_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "옛 주소와 NAK" : "Old IP & NAK",
      frames: NAK_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
