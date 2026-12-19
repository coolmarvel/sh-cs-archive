// 리눅스 traceroute 의 UDP 탐침, Time Exceeded, Port Unreachable(NET-010).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type TraceStep = "t1-send" | "t1-r1" | "t2-send" | "t2-r2" | "t3-send" | "t3-b";

export interface IcmpTraceState {
  step: TraceStep;
}

export function describe(s: IcmpTraceState): string {
  switch (s.step) {
    case "t1-send":
      return "A 가 TTL 1, 도착 UDP 포트 33434 로 60B 탐침 전송";
    case "t1-r1":
      return "R1 이 TTL 1 탐침을 버리고 Time Exceeded(11, 0) 회신, 1홉 10.0.1.1 기록";
    case "t2-send":
      return "A 가 TTL 2, 포트 33435 탐침 전송, R1 을 지나 TTL 1 로 R2 에 도착";
    case "t2-r2":
      return "R2 가 버리고 Time Exceeded(11, 0) 회신, 2홉 10.0.2.2 기록";
    case "t3-send":
      return "A 가 TTL 3, 포트 33436 탐침 전송, R1 과 R2 를 지나 목적지 B 에 도착";
    case "t3-b":
      return "B 에 33436 포트가 닫혀 Port Unreachable(3, 3) 회신, 3홉 완료 후 종료";
  }
}

const FRAMES: readonly { state: IcmpTraceState; ko: string; en: string }[] = [
  {
    state: { step: "t1-send" },
    ko: "TTL 1, 닫혀 있을 UDP 포트 33434 로 60B 탐침을 보낸다.",
    en: "A sends a 60-byte UDP probe with TTL 1 to unlikely port 33434.",
  },
  {
    state: { step: "t1-r1" },
    ko: "R1 이 버리고 Time Exceeded(11, 0) 를 보내 1홉 10.0.1.1 이 드러난다.",
    en: "R1 drops it and returns Time Exceeded (11, 0), revealing hop 1 (10.0.1.1).",
  },
  {
    state: { step: "t2-send" },
    ko: "TTL 2, 포트 33435 탐침이 R1 을 넘어 TTL 1 로 R2 에 닿는다.",
    en: "TTL 2 to port 33435 crosses R1 and arrives at R2 with TTL 1.",
  },
  {
    state: { step: "t2-r2" },
    ko: "R2 가 내보내는 인터페이스 10.0.2.2 로 Time Exceeded 를 돌려준다.",
    en: "R2 replies Time Exceeded from exiting interface 10.0.2.2 (hop 2).",
  },
  {
    state: { step: "t3-send" },
    ko: "TTL 3, 포트 33436 탐침이 R1 과 R2 를 넘어 목적지 B 에 닿는다.",
    en: "TTL 3 to port 33436 crosses both routers and reaches destination B.",
  },
  {
    state: { step: "t3-b" },
    ko: "B 가 Port Unreachable(3, 3) 을 보내면 도착을 확인하고 멈춘다.",
    en: "B returns Port Unreachable (3, 3); traceroute records hop 3 and stops.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpTraceState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "traceroute 흐름" : "traceroute flow",
      frames: FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
