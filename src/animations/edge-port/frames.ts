// 엣지 포트와 BPDU 가드 (NET-017, CASE-715). 포트의 상태는 timer.ts 의 시각대로, 물음의 수는 3초 간격으로 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { FORWARD_DELAY, phaseAt, type Phase } from "../stp-waiting/timer";

/** PC 가 답을 못 받으면 다시 묻는 간격(초). 실험에 쓴 DHCP 클라이언트의 설정이다 */
export const RETRY = 3;
/** t 초까지 물은 횟수. 꽂자마자 한 번 묻는다 */
export const askedBy = (t: number) => Math.floor(t / RETRY) + 1;
/** 실험에서 잰 값: 꽂은 뒤 주소를 받을 때까지(초)와 물은 횟수 (2026-12-30). 그냥 둔 포트는 802.1D(리눅스 브리지), 엣지 포트는 RSTP(Open vSwitch) 세 번 가운데 가장 긴 것 */
export const MEASURED = {
  plain: { seconds: 33.2, asked: 12 },
  edge: { seconds: 0.06, asked: 1 },
} as const;
export const ADDRESS = "192.0.2.50";

export interface EdgeState {
  /** 포트에 꽂힌 것 */
  plugged: "pc" | "switch" | null;
  /** 스위치 너머: DHCP 서버, 또는 루트인 스위치 */
  beyond: "dhcp" | "root";
  /** 포트의 상태. edge 는 바로 여는 포트, off 는 가드가 끈 포트 */
  port: Phase | "edge" | "off";
  /** 꽂은 뒤 지난 시간(초) */
  clock: number | null;
  asked: number;
  /** 선 위의 말. at 은 지금 있는 선, lost 는 포트 앞에서 버려진 것 */
  word: { what: "ask" | "address" | "bpdu"; at: "near" | "far"; lost?: boolean } | null;
  address: boolean;
  /** 이 망의 루트 */
  root: 1 | 9;
  table: boolean;
}

export function describe(s: EdgeState): string {
  return [
    `plugged ${s.plugged ?? "nothing"}`,
    `port ${s.port}`,
    `beyond ${s.beyond}`,
    ...(s.clock === null ? [] : [`${s.clock} s`]),
    ...(s.beyond === "dhcp"
      ? [`asked ${s.asked}`, s.address ? "has an address" : "no address"]
      : [`root ${s.root}`]),
    ...(s.word
      ? [`${s.word.what} on the ${s.word.at} cable${s.word.lost ? ", dropped" : ""}`]
      : []),
    ...(s.table ? ["table"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<EdgeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(first: Partial<EdgeState>) {
    const frames: Frame<EdgeState>[] = [];
    let now: EdgeState = {
      plugged: "pc",
      beyond: "dhcp",
      port: "edge",
      clock: null,
      asked: 0,
      word: null,
      address: false,
      root: 1,
      table: false,
      ...first,
    };
    return {
      frames,
      show: (next: Partial<EdgeState>, ko: string, en: string) => {
        now = { ...now, word: null, ...next };
        frames.push({ state: now, caption: say(ko, en) });
      },
    };
  }
  /** 그냥 둔 포트의 t 초: 상태와 물은 횟수 */
  const at = (t: number) => ({ clock: t, port: phaseAt(0, t), asked: askedBy(t) });

  const plain = story({ port: "listening", clock: 0 });
  plain.show(
    {},
    "PC 를 꽂습니다. 스위치는 여기에도 고리가 있을지 모른다고 보고 듣기부터 시작합니다.",
    "A PC is plugged in. The switch cannot rule out a ring here either, so it starts listening.",
  );
  plain.show(
    { ...at(0), word: { what: "ask", at: "near", lost: true } },
    "PC 는 바로 주소를 달라고 묻습니다. 듣기 상태의 포트는 데이터를 버립니다.",
    "The PC asks for an address right away. A listening port throws data away.",
  );
  plain.show(
    { ...at(FORWARD_DELAY), word: { what: "ask", at: "near", lost: true } },
    "15초, 배우기입니다. 3초마다 다시 물어 여섯 번째인데 이번에도 버려집니다.",
    "15 seconds: learning. It has asked every 3 seconds, six times now. Still thrown away.",
  );
  plain.show(
    { ...at(33), word: { what: "ask", at: "far" } },
    "30초에 전달이 되었습니다. 33초에 보낸 열두 번째 물음이 처음으로 서버에 닿습니다.",
    "At 30 seconds the port opened. The twelfth question, at 33 seconds, is the first through.",
  );
  plain.show(
    { clock: MEASURED.plain.seconds, address: true, word: { what: "address", at: "near" } },
    "꽂고 나서 33.2초 만에 주소를 받았습니다. 고리가 생길 수 없는 자리인데도 기다렸습니다.",
    "It got its address after 33.2 seconds, waiting in a spot where no ring could ever form.",
  );

  const edge = story({ plugged: null });
  edge.show(
    {},
    "사람이 이 포트에는 PC 만 꽂는다고 미리 정해 둡니다. 이런 포트가 엣지 포트입니다.",
    "Someone decides in advance that only a PC goes in this port. That makes it an edge port.",
  );
  edge.show(
    { plugged: "pc", clock: 0, asked: 1, word: { what: "ask", at: "far" } },
    "이번에는 꽂자마자 전달입니다. 첫 물음이 그대로 서버까지 갑니다.",
    "This time the port forwards as soon as the PC is in. The first question gets through.",
  );
  edge.show(
    { clock: MEASURED.edge.seconds, address: true, word: { what: "address", at: "near" } },
    "0.06초 만에 주소를 받았습니다. PC 너머에는 고리를 만들 스위치가 없으니 괜찮습니다.",
    "It has an address after 0.06 seconds. No switch sits beyond a PC, so no ring can form.",
  );
  edge.show(
    { table: true },
    "위는 802.1D, 아래는 RSTP 로 잰 것입니다. 시스코는 이 기능을 PortFast 라고 부릅니다.",
    "Measured with 802.1D above and with RSTP below. Cisco calls this feature PortFast.",
  );

  const guard = story({ plugged: "switch", beyond: "root" });
  guard.show(
    {},
    "그런데 누가 그 포트에 PC 대신 스위치를 꽂았습니다. 엣지 포트라 바로 열립니다.",
    "But then someone plugs a switch into that port instead. Being an edge port, it just opens.",
  );
  guard.show(
    { word: { what: "bpdu", at: "near" } },
    "꽂힌 스위치 S9 가 제가 루트라는 BPDU 를 보냅니다. PC 라면 보낼 리 없는 말입니다.",
    "The new switch, S9, sends a BPDU claiming to be the root. A PC would never say that.",
  );
  guard.show(
    { root: 9, port: "forwarding", word: { what: "bpdu", at: "far" } },
    "그냥 두면 보통 포트로 돌아가고, 우선순위가 더 낮은 S9 가 루트를 가져갑니다.",
    "Left alone, the port turns back into a normal one, and S9, set to a lower priority, wins.",
  );
  guard.show(
    { root: 1, port: "off", word: { what: "bpdu", at: "near", lost: true } },
    "BPDU 가드를 켜 두면 다릅니다. BPDU 를 받는 순간 포트를 끕니다. 루트는 그대로 S1 입니다.",
    "With BPDU guard on, the port shuts down the moment a BPDU arrives. S1 stays the root.",
  );
  guard.show(
    { plugged: "pc", port: "edge" },
    "스위치를 빼고 포트를 다시 켭니다. 엣지 포트와 BPDU 가드는 함께 쓰는 짝입니다.",
    "Remove the switch and turn the port on again. Edge ports and BPDU guard go together.",
  );

  return [
    { label: say("그냥 두면", "Left as is"), frames: plain.frames },
    { label: say("엣지 포트", "An edge port"), frames: edge.frames },
    { label: say("BPDU 가드", "BPDU guard"), frames: guard.frames },
  ];
}
