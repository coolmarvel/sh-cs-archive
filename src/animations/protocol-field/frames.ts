// Protocol 칸 (NET-004): 받는 컴퓨터의 IP 가 번호를 보고 알맹이를 TCP, UDP, ICMP 가운데 하나에게 넘긴다.
// 번호로 처리기를 고르는 switch 하나다. 번호는 IANA 프로토콜 번호 목록의 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Upper = "TCP" | "UDP" | "ICMP";

/** 받는 쪽 IP 의 switch. 번호 -> 넘겨받을 곳 */
export const HANDLERS: ReadonlyMap<number, Upper> = new Map([
  [6, "TCP"],
  [17, "UDP"],
  [1, "ICMP"],
]);

export interface Arrival {
  id: "a" | "b" | "c";
  protocol: number;
  state: "queued" | "read" | "delivered";
}

export interface ProtocolState {
  packets: readonly Arrival[];
  /** 지금 IP 가 다루는 패킷 */
  now: Arrival["id"] | null;
  /** 아래의 셋과 그 번호를 소개하는 단계 */
  naming: boolean;
}

export const handler = (p: Arrival): Upper => {
  const upper = HANDLERS.get(p.protocol);
  if (!upper) throw new Error(`모르는 번호 ${p.protocol}`);
  return upper;
};

export function describe(s: ProtocolState): string {
  const list = [...HANDLERS].map(([n, name]) => `${n} ${name}`).join(", ");
  const packets = s.packets
    .map((p) => {
      if (p.state === "queued") return "unread";
      return `${p.protocol} ${p.state === "read" ? "is" : "went to"} ${handler(p)}`;
    })
    .join(" | ");
  return s.naming ? `${packets} | list: ${list}` : packets;
}

export function scenarios(locale: Locale): Scenario<ProtocolState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<ProtocolState>[] = [];
  let packets: Arrival[] = [
    { id: "a", protocol: 6, state: "queued" },
    { id: "b", protocol: 17, state: "queued" },
    { id: "c", protocol: 1, state: "queued" },
  ];
  const step = (
    id: Arrival["id"] | null,
    state: Arrival["state"] | null,
    ko: string,
    en: string,
    naming = false,
  ) => {
    packets = packets.map((p) => (p.id === id && state ? { ...p, state } : p));
    frames.push({ state: { packets, now: id, naming }, caption: say(ko, en) });
  };
  step(
    null,
    null,
    "받는 컴퓨터에 패킷 셋이 왔습니다. IP 헤더 뒤에 무엇이 들었는지는 아직 모릅니다.",
    "Three packets have reached this computer. What follows each IP header is not known yet.",
  );
  step(
    null,
    null,
    "아래 셋은 이 컴퓨터의 TCP, UDP, ICMP 입니다. 번호는 IANA 의 목록에서 왔습니다.",
    "Below are TCP, UDP and ICMP on this computer. Their numbers come from the list kept by IANA.",
    true,
  );
  step(
    "a",
    "read",
    "IP 가 첫 패킷의 Protocol 칸을 읽습니다. 6 은 TCP 의 번호입니다.",
    "IP reads the Protocol field of the first packet. 6 is the number of TCP.",
  );
  step(
    "a",
    "delivered",
    "IP 헤더를 떼고 나머지를 TCP 에게 넘깁니다.",
    "It removes the IP header and hands the rest to TCP.",
  );
  step("b", "read", "둘째는 17 입니다. UDP 의 번호입니다.", "The second says 17, which is UDP.");
  step(
    "b",
    "delivered",
    "이번에는 UDP 에게 갑니다. IP 는 속을 읽지 않았습니다.",
    "This one goes to UDP. IP never looked inside.",
  );
  step(
    "c",
    "read",
    "셋째는 1, ICMP 입니다. ping 의 응답이 이렇게 옵니다.",
    "The third says 1, ICMP. The answer to a ping arrives like this.",
  );
  step(
    "c",
    "delivered",
    "ICMP 도 IP 에 실려 왔습니다. 똑같이 헤더를 떼고 넘깁니다.",
    "ICMP came inside IP too, so the header comes off and it is handed over the same way.",
  );
  step(
    null,
    null,
    "IP 는 속을 열지 않고, 헤더의 숫자 하나로 셋을 모두 제자리에 넘겼습니다.",
    "Without opening anything, IP placed all three by one number in each header.",
  );
  return [{ label: say("번호로 나누기", "Sort by number"), frames }];
}
