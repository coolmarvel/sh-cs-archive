// ICMP 오류 속도 제한(NET-010): 상대별 6개 토큰 버킷과 Echo Reply / Frag Needed 예외.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type RateStep =
  "full" | "burst" | "drop" | "refill" | "off" | "m-mask" | "m-lim" | "m-echo" | "m-frag";

export interface IcmpRateState {
  mode: "bucket" | "exempt";
  step: RateStep;
  tokens: number;
}

export function describe(s: IcmpRateState): string {
  switch (s.step) {
    case "full":
      return "처음 보는 상대 A 의 토큰 버킷은 6개로 가득 찬 채 시작";
    case "burst":
      return "닫힌 포트 20개 요청 중 처음 6개(40000~40005)가 토큰을 다 써 즉시 회신";
    case "drop":
      return "토큰이 0 이 되어 나머지 14개 오류 회신 차단, IcmpOutRateLimitHost 14";
    case "refill":
      return "약 3.5초 쉬면 1초에 하나씩 토큰이 다시 차 다음 요청에 응답 가능";
    case "off":
      return "icmp_ratelimit 을 0 으로 끄면 20개 모두 Port Unreachable 회신";
    case "m-mask":
      return "기본 icmp_ratemask 6168(0x1818)은 유형 3, 4, 11, 12 네 비트를 켠다";
    case "m-lim":
      return "Port Unreachable(3)과 Time Exceeded(11)는 마스크에 걸려 제한됨";
    case "m-echo":
      return "Echo Reply(유형 0)는 마스크에 없어 속도 제한을 받지 않음";
    case "m-frag":
      return "Frag Needed(3, 4)는 PMTU 발견 보호를 위해 커널 icmp.c 가 제한 예외 처리";
  }
}

const BUCKET_FRAMES: readonly { state: IcmpRateState; ko: string; en: string }[] = [
  {
    state: { mode: "bucket", step: "full", tokens: 6 },
    ko: "처음 보는 상대 A 의 토큰 버킷은 6개로 가득 차 시작한다.",
    en: "A new peer starts with a full 6-token bucket (XRLIM_BURST_FACTOR 6).",
  },
  {
    state: { mode: "bucket", step: "burst", tokens: 0 },
    ko: "닫힌 UDP 포트 20개를 치면 처음 6개는 토큰을 써 즉시 답한다.",
    en: "Hitting 20 closed UDP ports drains all 6 tokens for the first 6 replies.",
  },
  {
    state: { mode: "bucket", step: "drop", tokens: 0 },
    ko: "버킷이 비어 남은 14개는 막히고 IcmpOutRateLimitHost 14 가 쌓인다.",
    en: "With 0 tokens left, 14 errors are suppressed (IcmpOutRateLimitHost 14).",
  },
  {
    state: { mode: "bucket", step: "refill", tokens: 4 },
    ko: "약 3.5초 지나면 초당 1개씩 토큰이 다시 차서 일부 응답이 재개된다.",
    en: "Waiting ~3.5 s refills tokens at 1 per second so replies resume.",
  },
  {
    state: { mode: "bucket", step: "off", tokens: 6 },
    ko: "icmp_ratelimit 을 0 으로 끄면 20개 모두 Port Unreachable 이 온다.",
    en: "Setting icmp_ratelimit to 0 disables limiting so all 20 replies go out.",
  },
];

const EXEMPT_FRAMES: readonly { state: IcmpRateState; ko: string; en: string }[] = [
  {
    state: { mode: "exempt", step: "m-mask", tokens: 6 },
    ko: "기본 마스크 6168(0x1818)은 유형 3, 4, 11, 12 를 제한 대상으로 묶는다.",
    en: "Default mask 6168 (0x1818) sets bits for types 3, 4, 11, and 12.",
  },
  {
    state: { mode: "exempt", step: "m-lim", tokens: 0 },
    ko: "Port Unreachable(3, 3)과 Time Exceeded(11, 0)는 토큰 버킷에 걸린다.",
    en: "Port Unreachable (3, 3) and Time Exceeded (11, 0) obey the token bucket.",
  },
  {
    state: { mode: "exempt", step: "m-echo", tokens: 6 },
    ko: "Echo Reply(유형 0)는 비트마스크에 없어 traceroute -I 끝은 막히지 않는다.",
    en: "Echo Reply (Type 0) is outside the mask, so traceroute -I is not limited.",
  },
  {
    state: { mode: "exempt", step: "m-frag", tokens: 6 },
    ko: "Frag Needed(3, 4)는 경로 MTU 발견을 지키려 커널이 따로 예외 처리한다.",
    en: "Frag Needed (3, 4) is explicitly exempted in icmp.c to protect PMTUD.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpRateState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "토큰 버킷 (6개)" : "Token bucket (6)",
      frames: BUCKET_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "마스크와 예외" : "Mask & exempt",
      frames: EXEMPT_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
