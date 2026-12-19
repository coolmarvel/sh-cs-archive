// 재조립, 구멍, 조각 손실(NET-012): 목적지 4필드 재조립과 구멍 채우기, 가운데/첫 조각 손실 시한.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type ReasmStep =
  | "rtr-pass"
  | "got-f1"
  | "got-f3"
  | "got-f2"
  | "deliver"
  | "loss-drop"
  | "loss-hole"
  | "loss-expire"
  | "loss-icmp"
  | "loss-first";

export interface ReasmState {
  mode: "holes" | "loss";
  step: ReasmStep;
  filled: number;
}

export function describe(s: ReasmState): string {
  switch (s.step) {
    case "rtr-pass":
      return "라우터는 조각을 맞추지 않고 그대로 넘김(RFC 1812 5.2.6절)";
    case "got-f1":
      return "B 가 4개 필드로 버퍼 생성: frag1(0..551) 채움, 끝 길이는 아직 모름";
    case "got-f3":
      return "순서 어긋난 frag3(1104..1479, MF=0) 도착: 전체 1480 확정, 구멍 552..1103";
    case "got-f2":
      return "frag2(552..1103)가 도착해 마지막 구멍을 채움";
    case "deliver":
      return "구멍이 0 이 되어 1480B 데이터그램 하나로 윗계층 전달 완료";
    case "loss-drop":
      return "가운데 조각 frag2(오프셋 69)가 B 입구에서 사라짐";
    case "loss-hole":
      return "B 는 frag1 과 frag3 을 받아 552..1103 구멍을 남긴 채 ipfrag_time 30초 대기";
    case "loss-expire":
      return "30초 만료: B 가 잘 받은 두 조각까지 전부 버림(ReasmTimeout +1)";
    case "loss-icmp":
      return "첫 조각이 있었으므로 B 가 576B Time Exceeded 코드 1 을 A 로 회신";
    case "loss-first":
      return "반면 첫 조각(오프셋 0)이 빠지면 INET_FRAG_FIRST_IN 거짓으로 ICMP 없이 폐기";
  }
}

const HOLE_FRAMES: readonly { state: ReasmState; ko: string; en: string }[] = [
  {
    state: { mode: "holes", step: "rtr-pass", filled: 0 },
    ko: "라우터는 조각을 맞추지 않고 그대로 넘긴다(RFC 1812 5.2.6절).",
    en: "Routers never reassemble fragments before forwarding (RFC 1812 5.2.6).",
  },
  {
    state: { mode: "holes", step: "got-f1", filled: 552 },
    ko: "B 가 frag1(0..551)을 채운다. MF=1 이라 전체 길이는 아직 모른다.",
    en: "B places frag1 (0..551). With MF=1, total length is still unknown.",
  },
  {
    state: { mode: "holes", step: "got-f3", filled: 928 },
    ko: "frag3(MF=0)이 먼저 와 전체 1480B 를 확정하고 552..1103 구멍을 적는다.",
    en: "frag3 (MF=0) arrives early, fixing total 1480 B and hole 552..1103.",
  },
  {
    state: { mode: "holes", step: "got-f2", filled: 1480 },
    ko: "frag2(552..1103)가 구멍을 메워 모든 바이트가 빈틈없이 채워진다.",
    en: "frag2 (552..1103) fills the hole so all 1480 bytes are complete.",
  },
  {
    state: { mode: "holes", step: "deliver", filled: 1480 },
    ko: "구멍이 사라진 순간에야 1480B 가 한 덩어리로 윗계층에 올라간다.",
    en: "Only when zero holes remain does the 1480 B datagram move upward.",
  },
];

const LOSS_FRAMES: readonly { state: ReasmState; ko: string; en: string }[] = [
  {
    state: { mode: "loss", step: "loss-drop", filled: 552 },
    ko: "가운데 조각 frag2(오프셋 69)가 가는 길에 사라진다.",
    en: "The middle fragment frag2 (offset 69) is dropped on the way.",
  },
  {
    state: { mode: "loss", step: "loss-hole", filled: 928 },
    ko: "B 는 552..1103 구멍을 둔 채 리눅스 ipfrag_time(30초) 동안 기다린다.",
    en: "B holds frag1 and frag3 with hole 552..1103 for Linux ipfrag_time (30 s).",
  },
  {
    state: { mode: "loss", step: "loss-expire", filled: 0 },
    ko: "30초가 지나면 B 는 잘 받은 두 조각까지 통째로 버린다.",
    en: "After 30 s, B discards even the two fragments that arrived intact.",
  },
  {
    state: { mode: "loss", step: "loss-icmp", filled: 0 },
    ko: "첫 조각이 있었으므로 첫 조각을 담은 Time Exceeded 코드 1 을 보낸다.",
    en: "Because frag 0 arrived, B sends Time Exceeded code 1 quoting frag 0.",
  },
  {
    state: { mode: "loss", step: "loss-first", filled: 0 },
    ko: "첫 조각(오프셋 0)을 잃었다면 ICMP 없이 카운터만 올리고 조용히 버린다.",
    en: "If frag 0 was lost, Linux bumps counters and drops silently without ICMP.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<ReasmState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "구멍 채우기와 완성" : "Filling holes",
      frames: HOLE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "가운데 vs 첫 조각 손실" : "Middle vs first loss",
      frames: LOSS_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
