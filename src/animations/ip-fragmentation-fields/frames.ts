// 조각 나누기와 8바이트 오프셋(NET-012): 1500B -> MTU 576 분할과 조각 재분할.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type FragFieldStep =
  | "send-1500"
  | "calc-552"
  | "split-3"
  | "hex-check"
  | "reasm-ok"
  | "host-split"
  | "r1-resplit"
  | "mf-keep"
  | "all-8";

export interface FragFieldState {
  mode: "split576" | "resplit";
  step: FragFieldStep;
}

export function describe(s: FragFieldState): string {
  switch (s.step) {
    case "send-1500":
      return "A 가 DF 를 끈 1500B ICMP Echo(ID 33661, 데이터 1480B)를 R1 로 전송";
    case "calc-552":
      return "R1 이 576 - 20 = 556 을 8 의 배수로 내려 조각당 최대 데이터 552B 계산";
    case "split-3":
      return "R1 이 1480B 를 552, 552, 376 으로 나눠 전체 572, 572, 396B 세 조각 생성";
    case "hex-check":
      return "깃발과 오프셋 16비트: 2000(MF, 0), 2045(MF, 69), 008a(끝, 138)";
    case "reasm-ok":
      return "B 가 세 조각을 받아 1480B 로 재조립 완료(IpFragCreates 3, IpReasmOKs 1)";
    case "host-split":
      return "A 가 4000B 요청을 1500 링크에 맞춰 오프셋 0, 185, 370 세 조각으로 분할";
    case "r1-resplit":
      return "R1 이 둘째 조각(1500B, 오프셋 185, MF=1)을 576 링크에 맞춰 다시 셋으로 분할";
    case "mf-keep":
      return "원래 조각의 MF 가 1 이므로 R1 이 만든 셋째 396B 조각(오프셋 323)도 MF=1 유지";
    case "all-8":
      return "B 는 누가 언제 쪼갰는지 몰라도 8조각의 ID 와 오프셋만으로 4000B 재조립";
  }
}

const SPLIT_FRAMES: readonly { state: FragFieldState; ko: string; en: string }[] = [
  {
    state: { mode: "split576", step: "send-1500" },
    ko: "A 가 DF=0 인 1500B 패킷(데이터 1480B, ID 33661)을 보낸다.",
    en: "A sends a 1500 B DF=0 packet (1480 B data, ID 33661).",
  },
  {
    state: { mode: "split576", step: "calc-552" },
    ko: "R1 은 576 - 20 = 556 을 8 의 배수로 내려 조각당 552B 로 정한다.",
    en: "R1 rounds 576 - 20 = 556 down to a multiple of 8: 552 B per fragment.",
  },
  {
    state: { mode: "split576", step: "split-3" },
    ko: "1480B 가 552 + 552 + 376 으로 나뉘어 572, 572, 396B 조각이 된다.",
    en: "1480 B splits into 552 + 552 + 376, giving 572, 572 and 396 B pieces.",
  },
  {
    state: { mode: "split576", step: "hex-check" },
    ko: "오프셋 칸은 8B 단위라 0, 69, 138 이고 tcpdump 는 0, 552, 1104 로 찍는다.",
    en: "Offset fields hold 0, 69 and 138 (8-byte units); tcpdump prints bytes.",
  },
  {
    state: { mode: "split576", step: "reasm-ok" },
    ko: "B 가 같은 ID 의 세 조각을 모아 1480B 를 복원한다(FragCreates 3).",
    en: "B gathers all three pieces with the same ID and restores 1480 B.",
  },
];

const RESPLIT_FRAMES: readonly { state: FragFieldState; ko: string; en: string }[] = [
  {
    state: { mode: "resplit", step: "host-split" },
    ko: "A 가 4000B 를 1500 링크에 맞춰 오프셋 0, 185, 370 으로 먼저 쪼갠다.",
    en: "A first splits 4000 B for MTU 1500 at offset fields 0, 185 and 370.",
  },
  {
    state: { mode: "resplit", step: "r1-resplit" },
    ko: "R1 이 둘째 조각(오프셋 185, MF=1)을 576 에 맞춰 다시 셋으로 나눈다.",
    en: "R1 splits fragment 2 (offset 185, MF=1) into three more pieces for 576.",
  },
  {
    state: { mode: "resplit", step: "mf-keep" },
    ko: "원래 조각 뒤에 데이터가 더 있어 셋째 396B(오프셋 323)도 MF=1 이다.",
    en: "Because more data follows, even the third 396 B piece keeps MF=1.",
  },
  {
    state: { mode: "resplit", step: "all-8" },
    ko: "B 에는 총 8조각이 닿고, ID 와 이어진 오프셋만으로 4000B 를 맞춘다.",
    en: "All 8 pieces reach B, which reassembles 4000 B from ID and offsets alone.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<FragFieldState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "1500B -> 576 링크" : "1500B over MTU 576",
      frames: SPLIT_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "조각을 또 쪼개기" : "Splitting again",
      frames: RESPLIT_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
