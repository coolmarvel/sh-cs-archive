// 충돌(ARP Probe + DECLINE)과 가짜 서버 방어(DHCP snooping) (NET-015).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type ConflictStep =
  "ack" | "probe" | "reply" | "decline" | "next-ip" | "s-disc" | "s-rogue" | "s-drop" | "s-safe";

export interface DhcpConflictState {
  mode: "decline" | "rogue";
  step: ConflictStep;
}

export function describe(s: DhcpConflictState): string {
  switch (s.step) {
    case "ack":
      return "서버가 192.0.2.100 을 ACK 로 주지만 고정 IP 기기가 이미 사용 중";
    case "probe":
      return "PC 가 보낸 IP 0.0.0.0 으로 ARP Probe 를 보내 충돌 여부 확인";
    case "reply":
      return "고정 IP 기기가 ARP 응답을 보내 주소 충돌이 발견됨";
    case "decline":
      return "PC 가 DECLINE 을 브로드캐스트하고 서버가 .100 을 제외, 10초 이상 대기";
    case "next-ip":
      return "다시 DISCOVER 를 보내 다음 주소 192.0.2.101 을 안전하게 받음";
    case "s-disc":
      return "PC 가 스위치를 거쳐 망 전체에 DISCOVER 를 브로드캐스트";
    case "s-rogue":
      return "비신뢰 포트의 가짜 공유기가 악성 게이트웨이와 DNS 로 OFFER 전송";
    case "s-drop":
      return "스위치의 DHCP snooping 이 비신뢰 포트에서 온 OFFER 를 차단";
    case "s-safe":
      return "신뢰 포트의 진짜 서버가 보낸 OFFER 만 PC 에 정상 전달";
  }
}

const DECLINE_FRAMES: readonly { state: DhcpConflictState; ko: string; en: string }[] = [
  {
    state: { mode: "decline", step: "ack" },
    ko: "서버가 .100 을 확정했지만 다른 기기가 손으로 적어 쓰고 있다.",
    en: "The server confirms .100, unaware a static host already uses it.",
  },
  {
    state: { mode: "decline", step: "probe" },
    ko: "주소를 걸기 전에 보낸 IP 를 0.0.0.0 으로 비워 ARP Probe 를 보낸다.",
    en: "Before applying the IP, the PC sends an ARP Probe with sender 0.0.0.0.",
  },
  {
    state: { mode: "decline", step: "reply" },
    ko: "고정 IP 기기가 자기 MAC 으로 답해 주소 충돌이 드러난다.",
    en: "The static host replies with its MAC, exposing the address conflict.",
  },
  {
    state: { mode: "decline", step: "decline" },
    ko: "PC 가 DECLINE 을 브로드캐스트하면 서버는 .100 을 빼고 10초 이상 쉰다.",
    en: "The PC broadcasts DECLINE; the server excludes .100 and waits >= 10 s.",
  },
  {
    state: { mode: "decline", step: "next-ip" },
    ko: "다시 DISCOVER 를 보내 충돌 없는 다음 주소 .101 을 받는다.",
    en: "After waiting, DISCOVER restarts and receives the clean IP .101.",
  },
];

const ROGUE_FRAMES: readonly { state: DhcpConflictState; ko: string; en: string }[] = [
  {
    state: { mode: "rogue", step: "s-disc" },
    ko: "PC 가 스위치를 통해 DISCOVER 를 브로드캐스트한다.",
    en: "The PC broadcasts DISCOVER across the access switch.",
  },
  {
    state: { mode: "rogue", step: "s-rogue" },
    ko: "누가 꽂은 가짜 공유기가 엉뚱한 게이트웨이와 DNS 로 OFFER 를 보낸다.",
    en: "A rogue router on an untrusted port sends a fake OFFER with its own GW.",
  },
  {
    state: { mode: "rogue", step: "s-drop" },
    ko: "DHCP snooping 이 비신뢰 포트에서 온 OFFER 를 스위치에서 버린다.",
    en: "DHCP snooping drops the OFFER arriving from the untrusted port.",
  },
  {
    state: { mode: "rogue", step: "s-safe" },
    ko: "신뢰 포트의 진짜 서버가 보낸 OFFER 만 통과해 PC 가 안전하게 받는다.",
    en: "Only the real server's OFFER on the trusted port reaches the PC.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<DhcpConflictState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "충돌과 DECLINE" : "ARP conflict",
      frames: DECLINE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "가짜 서버 막기" : "Rogue defense",
      frames: ROGUE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
