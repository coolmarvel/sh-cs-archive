// DHCP 임대와 타이머(NET-015): T1 유니캐스트 갱신과 서버 장애 시 T2 브로드캐스트 재바인딩.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type LeaseStep =
  | "bound"
  | "t1-req"
  | "t1-ack"
  | "extended"
  | "down"
  | "t1-retry"
  | "t2-bcast"
  | "b-ack"
  | "expire";

export interface DhcpLeaseState {
  mode: "t1" | "t2";
  step: LeaseStep;
  gauge: number;
  elapsed: string;
}

export function describe(s: DhcpLeaseState): string {
  switch (s.step) {
    case "bound":
      return "BOUND 상태, 임대 3600초 시작";
    case "t1-req":
      return "T1 1800초, RENEWING 상태로 서버 A 에게 유니캐스트 REQUEST 전송";
    case "t1-ack":
      return "서버 A 가 ACK 를 보내 임대 연장 확정";
    case "extended":
      return "새 임대 3600초 시작, T2 에 닿지 않고 유지";
    case "down":
      return "서버 A 장애 발생, 남은 임대 동안 기존 주소 유지";
    case "t1-retry":
      return "T1 유니캐스트 REQUEST 재시도, 서버 A 무응답";
    case "t2-bcast":
      return "T2 3150초, REBINDING 상태로 망 전체에 브로드캐스트 REQUEST";
    case "b-ack":
      return "기록을 공유한 서버 B 가 ACK 로 같은 주소 연장";
    case "expire":
      return "3600초 만료, 주소 반납 후 INIT 상태로 DISCOVER 재시작";
  }
}

const T1_FRAMES: readonly { state: DhcpLeaseState; ko: string; en: string }[] = [
  {
    state: { mode: "t1", step: "bound", gauge: 0.1, elapsed: "360s / 3600s" },
    ko: "서버 A 에게 3600초 동안 주소를 빌려 쓰고 있다.",
    en: "The PC is using 192.0.2.100 on a 3600-second lease from server A.",
  },
  {
    state: { mode: "t1", step: "t1-req", gauge: 0.5, elapsed: "1800s (T1)" },
    ko: "절반인 T1(1800초)에 서버 A 에게만 유니캐스트로 연장 요청한다.",
    en: "At T1 (1800 s), the PC enters RENEWING and unicasts REQUEST to server A.",
  },
  {
    state: { mode: "t1", step: "t1-ack", gauge: 0.5, elapsed: "1800s (ACK)" },
    ko: "서버 A 가 ACK 를 보내 새 3600초 임대를 확정한다.",
    en: "Server A replies with ACK to confirm a fresh 3600-second lease.",
  },
  {
    state: { mode: "t1", step: "extended", gauge: 0.08, elapsed: "0s -> 3600s" },
    ko: "타이머가 다시 돌아 T1, T2 가 뒤로 밀려 T2 를 볼 일이 없다.",
    en: "Timers reset from the request time, so the PC never reaches T2.",
  },
];

const T2_FRAMES: readonly { state: DhcpLeaseState; ko: string; en: string }[] = [
  {
    state: { mode: "t2", step: "down", gauge: 0.35, elapsed: "1260s / 3600s" },
    ko: "서버 A 가 꺼져도 임대가 남은 동안 PC 는 계속 통신한다.",
    en: "Server A goes down, yet the PC keeps working while time remains.",
  },
  {
    state: { mode: "t2", step: "t1-retry", gauge: 0.68, elapsed: "2450s (T1~T2)" },
    ko: "T1 뒤 서버 A 에게 유니캐스트로 계속 묻지만 답이 없다.",
    en: "After T1, unicast REQUEST retries to server A get no reply.",
  },
  {
    state: { mode: "t2", step: "t2-bcast", gauge: 0.875, elapsed: "3150s (T2)" },
    ko: "T2(87.5%)에 REBINDING 상태로 망 전체에 브로드캐스트한다.",
    en: "At T2 (87.5%), the PC enters REBINDING and broadcasts REQUEST.",
  },
  {
    state: { mode: "t2", step: "b-ack", gauge: 0.1, elapsed: "0s -> 3600s" },
    ko: "기록을 나눈 서버 B 가 ACK 를 보내 같은 주소가 끊김 없이 이어진다.",
    en: "Server B, sharing lease records, sends ACK so the IP continues.",
  },
  {
    state: { mode: "t2", step: "expire", gauge: 1, elapsed: "3600s (0s left)" },
    ko: "끝까지 답이 없으면 3600초에 주소를 내리고 DISCOVER 부터 다시 한다.",
    en: "If nobody answers by 3600 s, the PC drops the IP and restarts DISCOVER.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<DhcpLeaseState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "T1 갱신" : "T1 renewal",
      frames: T1_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "장애와 T2" : "Down & T2",
      frames: T2_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
