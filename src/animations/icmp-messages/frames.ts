// ICMP 메시지와 오류 규칙(NET-010): 오류 메시지 내부 인용 구조와 오류 회신 금지 5원칙.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type IcmpMsgStep =
  "send" | "drop" | "quote" | "arrive" | "query" | "err-on-err" | "bcast" | "frag";

export interface IcmpMsgState {
  mode: "error" | "forbid";
  step: IcmpMsgStep;
}

export function describe(s: IcmpMsgState): string {
  switch (s.step) {
    case "send":
      return "A 가 TTL 2 패킷을 보내 R1 이 TTL 1 로 줄여 R2 에 전달";
    case "drop":
      return "R2 가 TTL 1 이하 패킷을 버리고 Time Exceeded 생성 시작";
    case "quote":
      return "R2 가 새 TTL 64 와 원래 패킷 앞부분(TTL 1)을 담아 112B 오류 생성";
    case "arrive":
      return "A 가 TTL 63 으로 오류를 받아 담긴 헤더와 포트로 프로세스 매칭";
    case "query":
      return "Echo 는 질의 메시지라서 TTL 이 다하면 Time Exceeded 가 돌아옴";
    case "err-on-err":
      return "ICMP 오류 메시지에 대해서는 다시 오류를 보내지 않아 무한 순환 방지";
    case "bcast":
      return "브로드캐스트와 멀티캐스트 패킷에는 오류 회신 금지로 폭풍 방지";
    case "frag":
      return "첫 조각이 아닌 조각과 단일 호스트 아닌 출발지에도 오류 회신 금지";
  }
}

const ERROR_FRAMES: readonly { state: IcmpMsgState; ko: string; en: string }[] = [
  {
    state: { mode: "error", step: "send" },
    ko: "A 가 TTL 2 로 보낸 패킷이 R1 을 지나 TTL 1 로 R2 에 닿는다.",
    en: "A sends a TTL 2 packet; R1 lowers TTL to 1 and forwards it to R2.",
  },
  {
    state: { mode: "error", step: "drop" },
    ko: "R2 는 TTL 이 1 이하라 패킷을 버리고 오류 쪽지를 만든다.",
    en: "R2 drops the packet because TTL is 1 or less and builds an ICMP error.",
  },
  {
    state: { mode: "error", step: "quote" },
    ko: "바깥 TTL 은 64 로 새로 정하고, 안에 받은 원래 패킷(TTL 1)을 담는다.",
    en: "R2 sets a fresh outer TTL 64 and quotes the received packet (TTL 1).",
  },
  {
    state: { mode: "error", step: "arrive" },
    ko: "A 는 돌아온 오류 속 원래 헤더와 포트로 어느 요청인지 가린다.",
    en: "A reads the quoted header and ports to match the error to its socket.",
  },
];

const FORBID_FRAMES: readonly { state: IcmpMsgState; ko: string; en: string }[] = [
  {
    state: { mode: "forbid", step: "query" },
    ko: "Echo 는 질의 메시지라 TTL 이 다하면 Time Exceeded 가 돌아온다.",
    en: "Echo is a query, so an expired ping still triggers Time Exceeded.",
  },
  {
    state: { mode: "forbid", step: "err-on-err" },
    ko: "ICMP 오류 메시지 자체에는 오류를 보내지 않아 무한 되풀이를 막는다.",
    en: "Never send an ICMP error about an ICMP error to prevent infinite loops.",
  },
  {
    state: { mode: "forbid", step: "bcast" },
    ko: "브로드캐스트와 멀티캐스트 패킷에 오류를 막아 망 폭풍을 피한다.",
    en: "Suppressing errors on broadcasts and multicasts prevents LAN storms.",
  },
  {
    state: { mode: "forbid", step: "frag" },
    ko: "첫 조각이 아닌 조각과 호스트 하나가 아닌 출발지에도 보내지 않는다.",
    en: "Non-initial fragments and non-unicast sources also forbid ICMP errors.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpMsgState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "오류 메시지 속" : "Inside an error",
      frames: ERROR_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "오류 금지 규칙" : "No error storms",
      frames: FORBID_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
