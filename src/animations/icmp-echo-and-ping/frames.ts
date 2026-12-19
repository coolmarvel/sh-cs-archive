// ping: Echo 와 Echo Reply 왕복, 리눅스 핑 소켓과 식별자(NET-010).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type PingStep =
  "send" | "hop" | "reply" | "back" | "done" | "p-open" | "p-alloc" | "p-send" | "p-demux";

export interface IcmpPingState {
  mode: "rtt" | "sock";
  step: PingStep;
}

export function describe(s: IcmpPingState): string {
  switch (s.step) {
    case "send":
      return "A 가 유형 8 Echo Request 를 TTL 64, DF 켬, 식별자 28200 으로 전송";
    case "hop":
      return "라우터 R1, R2 를 지나며 TTL 이 64 에서 62 로 감소해 B 에 도착";
    case "reply":
      return "B 가 주소를 맞바꾸고 유형 0, 새 TTL 64, 체크섬 0x68e5 로 Echo Reply 생성";
    case "back":
      return "Echo Reply 도 R2, R1 을 지나며 TTL 이 64 에서 62 로 감소";
    case "done":
      return "A 가 TTL 62 응답을 받고 되돌아온 보낸 시각으로 왕복 시간 계산";
    case "p-open":
      return "일반 사용자 ping 둘이 ping_group_range 허용으로 핑 소켓 열기";
    case "p-alloc":
      return "커널 ping.c 가 로컬 포트 28201 과 28202 를 골라 Echo 식별자에 기록";
    case "p-send":
      return "두 Echo 요청이 각각 식별자 28201, 28202 를 싣고 B 로 전송";
    case "p-demux":
      return "돌아온 Echo Reply 를 식별자로 갈라 각 ping 프로세스에 전달";
  }
}

const RTT_FRAMES: readonly { state: IcmpPingState; ko: string; en: string }[] = [
  {
    state: { mode: "rtt", step: "send" },
    ko: "A 가 84B Echo 요청(유형 8, DF 켬, TTL 64)을 보낸다.",
    en: "A sends an 84-byte Echo Request (Type 8, DF on, TTL 64).",
  },
  {
    state: { mode: "rtt", step: "hop" },
    ko: "R1 과 R2 를 지나며 TTL 이 64 에서 63, 62 로 줄어 B 에 닿는다.",
    en: "Crossing R1 and R2 lowers TTL from 64 to 62 before reaching B.",
  },
  {
    state: { mode: "rtt", step: "reply" },
    ko: "B 는 유형을 0 으로 바꾸고 체크섬이 0x0800 커진 응답을 TTL 64 로 만든다.",
    en: "B sets Type 0 (checksum +0x0800), fresh TTL 64, and echoes the 56 B data.",
  },
  {
    state: { mode: "rtt", step: "back" },
    ko: "응답도 R2 와 R1 을 지나며 TTL 이 64 에서 62 로 줄어든다.",
    en: "On the way back across R2 and R1, reply TTL drops from 64 to 62.",
  },
  {
    state: { mode: "rtt", step: "done" },
    ko: "A 는 TTL 62 응답을 받고 되돌아온 시각으로 왕복 시간을 찍는다.",
    en: "A receives TTL 62 and computes RTT from the echoed timestamp.",
  },
];

const SOCK_FRAMES: readonly { state: IcmpPingState; ko: string; en: string }[] = [
  {
    state: { mode: "sock", step: "p-open" },
    ko: "특권 없는 ping 둘이 원시 소켓 대신 리눅스 핑 소켓을 연다.",
    en: "Two unprivileged ping processes open Linux ping sockets instead of raw.",
  },
  {
    state: { mode: "sock", step: "p-alloc" },
    ko: "커널이 28201, 28202 번호를 배정해 Echo 식별자 칸에 직접 넣는다.",
    en: "The kernel assigns ports 28201 and 28202 and writes them into Echo ID.",
  },
  {
    state: { mode: "sock", step: "p-send" },
    ko: "두 요청은 서로 다른 식별자 28201, 28202 를 달고 B 에 도착한다.",
    en: "Both Echo Requests travel to B carrying distinct IDs 28201 and 28202.",
  },
  {
    state: { mode: "sock", step: "p-demux" },
    ko: "돌아온 응답은 커널이 식별자로 갈라 알맞은 ping 에 넘겨 준다.",
    en: "The kernel demultiplexes returning Echo Replies by ID to each ping.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpPingState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "ping 왕복" : "ping round trip",
      frames: RTT_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "핑 소켓 식별자" : "Ping socket ID",
      frames: SOCK_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
