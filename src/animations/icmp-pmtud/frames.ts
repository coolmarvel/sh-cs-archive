// 경로 MTU 발견(PMTUD, NET-010): DF 켜진 1500B 패킷, R1 의 Frag Needed(1400), 커널 캐시와 로컬 거절, 1400B 성공.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type PmtudStep = "send1500" | "frag" | "cache" | "refuse" | "send1400" | "reply1400";

export interface IcmpPmtudState {
  step: PmtudStep;
}

export function describe(s: IcmpPmtudState): string {
  switch (s.step) {
    case "send1500":
      return "A 가 DF 를 켠 1500B Echo 요청(-M do -s 1472)을 전송";
    case "frag":
      return "R1 이 MTU 1400 링크에 못 실어 버리고 다음 홉 MTU 1400 의 Frag Needed(3, 4) 회신";
    case "cache":
      return "A 커널이 경로 캐시에 mtu 1400(600초 유효)을 기록";
    case "refuse":
      return "같은 1500B 요청을 다시 치면 A 커널이 보내기 전에 Message too large 로 거절";
    case "send1400":
      return "크기를 1400B(-s 1372)로 줄이면 가운데 1400 링크를 통과해 B 에 도착";
    case "reply1400":
      return "B 의 1400B Echo Reply 가 A 에 ttl=62 로 돌아와 왕복 성공";
  }
}

const FRAMES: readonly { state: IcmpPmtudState; ko: string; en: string }[] = [
  {
    state: { step: "send1500" },
    ko: "A 가 DF 를 켠 1500B 요청(-s 1472)을 보낸다. 가운데 링크는 MTU 1400 이다.",
    en: "A sends a 1500-byte DF packet (-s 1472); the middle link has MTU 1400.",
  },
  {
    state: { step: "frag" },
    ko: "R1 이 버리고 다음 홉 MTU 1400 을 적은 576B Frag Needed(3, 4)를 보낸다.",
    en: "R1 drops it and returns 576 B Frag Needed (3, 4) carrying Next-Hop MTU 1400.",
  },
  {
    state: { step: "cache" },
    ko: "A 커널은 10.0.3.10 경로 캐시에 mtu 1400(만료 600초)을 기억한다.",
    en: "A's kernel caches mtu 1400 (expires 600 s) on the route to 10.0.3.10.",
  },
  {
    state: { step: "refuse" },
    ko: "같은 1500B 명령을 다시 치면 A 커널이 내보내기 전에 거절한다.",
    en: "Running the same 1500-byte command fails locally: sendmsg: Message too large.",
  },
  {
    state: { step: "send1400" },
    ko: "1400B(-s 1372)로 줄여 보내면 1400 링크를 넘어 B 까지 닿는다.",
    en: "Shrinking to 1400 bytes (-s 1372) fits the 1400 link and reaches B.",
  },
  {
    state: { step: "reply1400" },
    ko: "B 의 Echo Reply 가 ttl=62 로 돌아와 경로 MTU 발견이 마무리된다.",
    en: "B's Echo Reply returns with ttl=62, completing Path MTU Discovery.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<IcmpPmtudState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "경로 MTU 찾기" : "Path MTU discovery",
      frames: FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
