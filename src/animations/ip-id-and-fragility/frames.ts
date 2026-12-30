// 16비트 ID 고갈과 조각화의 약점(NET-012): RFC 4963 ID 겹침, RFC 6864 원자 데이터그램, RFC 8900 방화벽, ECMP.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type FragileStep =
  | "leftover"
  | "wrap"
  | "corrupt"
  | "atomic"
  | "frag1-ports"
  | "frag2-noports"
  | "fw-dilemma"
  | "ecmp-split";

export interface FragileState {
  mode: "idwrap" | "rfc8900";
  step: FragileStep;
}

export function describe(s: FragileState): string {
  switch (s.step) {
    case "leftover":
      return "첫 조각을 잃은 id 4201 의 뒤 조각이 목적지 버퍼에 30초간 남음";
    case "wrap":
      return "1 Gbps 에서는 16비트 ID 65,536개가 1초 안에 소진되어 번호가 한 바퀴 돔";
    case "corrupt":
      return "새 데이터그램의 첫 조각(id 4201)이 옛 뒤 조각과 잘못 이어 붙어 망가짐(RFC 4963)";
    case "atomic":
      return "RFC 6864 원자 데이터그램(DF=1, MF=0, off=0)은 쪼개지지 않아 ID 가 0 이어도 무관";
    case "frag1-ports":
      return "첫 조각(off 0)에만 TCP/UDP 출발, 도착 포트 헤더가 들어 있음";
    case "frag2-noports":
      return "둘째 조각(off > 0)에는 포트가 없고 IP 헤더 뒤 바로 페이로드가 이어짐";
    case "fw-dilemma":
      return "상태 없는 방화벽은 뒤 조각을 모두 허용하거나 모두 막는 딜레마에 빠짐(RFC 8900 3.4)";
    case "ecmp-split":
      return "ECMP 부하 분산기가 첫 조각은 5-튜플, 뒤 조각은 3-튜플로 해시해 다른 링크로 가름(3.5)";
  }
}

const WRAP_FRAMES: readonly { state: FragileState; ko: string; en: string }[] = [
  {
    state: { mode: "idwrap", step: "leftover" },
    ko: "첫 조각을 잃은 옛 패킷(id 4201)의 뒤 조각이 버퍼에 남아 있다.",
    en: "Trailing fragments of old id 4201 sit in the buffer after frag 0 was lost.",
  },
  {
    state: { mode: "idwrap", step: "wrap" },
    ko: "1 Gbps 로 1500B 를 보내면 16비트 ID 65,536개가 1초 안에 바닥난다.",
    en: "At 1 Gbps with 1500 B packets, all 65,536 16-bit IDs wrap in under 1 s.",
  },
  {
    state: { mode: "idwrap", step: "corrupt" },
    ko: "시한 안에 돌아온 새 id 4201 의 첫 조각이 옛 조각과 잘못 이어 붙는다.",
    en: "A new id 4201 wraps within timeout and stitches onto the stale piece.",
  },
  {
    state: { mode: "idwrap", step: "atomic" },
    ko: "DF=1 인 원자 데이터그램은 쪼개지지 않아 ID 가 0 이어도 된다(RFC 6864).",
    en: "Atomic datagrams (DF=1, MF=0, off=0) never split, so ID may be 0 (RFC 6864).",
  },
];

const FRAGILE_FRAMES: readonly { state: FragileState; ko: string; en: string }[] = [
  {
    state: { mode: "rfc8900", step: "frag1-ports" },
    ko: "TCP 와 UDP 포트 번호는 원래 데이터의 맨 앞인 첫 조각에만 들어 있다.",
    en: "TCP and UDP port headers appear only in the very first fragment.",
  },
  {
    state: { mode: "rfc8900", step: "frag2-noports" },
    ko: "둘째 조각부터는 포트 없이 IP 헤더 바로 뒤에 데이터가 이어진다.",
    en: "From fragment 2 onward, payload follows the IP header with no ports.",
  },
  {
    state: { mode: "rfc8900", step: "fw-dilemma" },
    ko: "포트 기반 상태 없는 방화벽은 뒤 조각을 다 열거나 다 막을 수밖에 없다.",
    en: "A stateless port firewall must either allow or drop all later fragments.",
  },
  {
    state: { mode: "rfc8900", step: "ecmp-split" },
    ko: "ECMP 는 첫 조각을 5-튜플, 뒤 조각을 3-튜플로 해시해 경로가 갈린다.",
    en: "ECMP hashes 5-tuple on frag 1 vs 3-tuple on frag 2, splitting one flow.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<FragileState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "16비트 ID 한 바퀴" : "16-bit ID wrap",
      frames: WRAP_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "포트 실종과 방화벽, ECMP" : "Missing ports & ECMP",
      frames: FRAGILE_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
