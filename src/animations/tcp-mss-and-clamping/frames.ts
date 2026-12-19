// TCP MSS, 경로 MTU, MSS 고정(NET-012): DF + Frag Needed -> MSS 축소와 라우터 TCPMSS 고정 비교.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MssStep =
  | "syn-1460"
  | "seg-1500"
  | "frag-need"
  | "mss-536"
  | "three-segs"
  | "clamp-syn"
  | "clamp-r1"
  | "clamp-synack"
  | "clamp-data";

export interface MssState {
  mode: "pmtud" | "clamp";
  step: MssStep;
}

export function describe(s: MssState): string {
  switch (s.step) {
    case "syn-1460":
      return "A 와 B 가 양 끝 MTU 1500 만 보고 SYN 에서 MSS 1460 을 서로 알림";
    case "seg-1500":
      return "A 가 1460B 데이터를 담은 1500B DF=1 TCP 세그먼트를 R1 로 전송";
    case "frag-need":
      return "R1 이 576 링크 앞에서 버리고 mtu=576 Frag Needed 를 A 로 회신";
    case "mss-536":
      return "A 커널이 경로 MTU 576, MSS 536(타임스탬프 있으면 TCP_MAXSEG 524)으로 축소";
    case "three-segs":
      return "A 가 576, 576, 428B 세 세그먼트(모두 off=0, MF=0)로 나눠 조각화 없이 전달";
    case "clamp-syn":
      return "A 가 MSS 1460 을 담은 SYN 을 보냄(가운데 576 링크를 아직 모름)";
    case "clamp-r1":
      return "R1 의 iptables TCPMSS --clamp-mss-to-pmtu 가 지나가는 SYN 의 MSS 를 536 으로 덮어씀";
    case "clamp-synack":
      return "B 의 SYN-ACK(1460)도 R1 을 지나며 536 으로 고정돼 양 끝이 536 에 합의";
    case "clamp-data":
      return "첫 세그먼트부터 536B 로 나가 Frag Needed 0개, ICMP 차단 망에서도 안전";
  }
}

const PMTUD_FRAMES: readonly { state: MssState; ko: string; en: string }[] = [
  {
    state: { mode: "pmtud", step: "syn-1460" },
    ko: "A 와 B 는 각자 1500 링크만 보고 SYN 에 MSS 1460 을 적는다.",
    en: "Seeing only their 1500 links, A and B advertise MSS 1460 in SYN.",
  },
  {
    state: { mode: "pmtud", step: "seg-1500" },
    ko: "A 가 1460B 데이터를 담은 1500B 세그먼트(DF=1)를 보낸다.",
    en: "A sends a 1500 B TCP segment (1460 B data, DF=1) toward B.",
  },
  {
    state: { mode: "pmtud", step: "frag-need" },
    ko: "R1 이 MTU 576 링크 앞에서 버리고 mtu=576 Frag Needed 를 돌려준다.",
    en: "R1 drops it at the 576 link and returns Frag Needed (mtu=576).",
  },
  {
    state: { mode: "pmtud", step: "mss-536" },
    ko: "A 가 경로 MTU 를 576, MSS 를 536(576 - 40)으로 낮춘다.",
    en: "A lowers Path MTU to 576 and MSS to 536 (576 - 40).",
  },
  {
    state: { mode: "pmtud", step: "three-segs" },
    ko: "세 세그먼트(576, 576, 428B) 모두 오프셋 0 인 온전한 패킷으로 통과한다.",
    en: "Three segments (576, 576, 428 B) pass unsplit, all with offset 0.",
  },
];

const CLAMP_FRAMES: readonly { state: MssState; ko: string; en: string }[] = [
  {
    state: { mode: "clamp", step: "clamp-syn" },
    ko: "A 가 처음에 보낸 SYN 에는 여전히 MSS 1460 이 실려 있다.",
    en: "A's outgoing SYN still proposes MSS 1460 based on its 1500 link.",
  },
  {
    state: { mode: "clamp", step: "clamp-r1" },
    ko: "R1 의 TCPMSS 규칙이 지나가는 SYN 의 MSS 를 576 - 40 = 536 으로 고친다.",
    en: "R1's TCPMSS rule rewrites the passing SYN's MSS to 576 - 40 = 536.",
  },
  {
    state: { mode: "clamp", step: "clamp-synack" },
    ko: "B 의 SYN-ACK 도 R1 이 536 으로 고쳐 양쪽이 연결 시점에 합의한다.",
    en: "R1 clamps B's SYN-ACK to 536 too, fixing both sides at handshake.",
  },
  {
    state: { mode: "clamp", step: "clamp-data" },
    ko: "처음부터 작은 세그먼트만 오가 Frag Needed 0개로 블랙홀을 피한다.",
    en: "Small segments flow from byte 1 with 0 Frag Needed, avoiding black holes.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<MssState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "DF + Frag Needed" : "DF + Frag Needed",
      frames: PMTUD_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "라우터 TCPMSS 고정" : "Router MSS clamp",
      frames: CLAMP_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
