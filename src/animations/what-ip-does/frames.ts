// IP 가 하는 일 (NET-004): A 가 패킷 셋을 B 에게 보낸다. 패킷마다 따로 길을 고르고, 순서가 바뀌고, 하나는 사라진다.
// IP 는 패킷 하나를 다음 곳으로 넘길 뿐이다. 자바로 치면 보냈는지만 알려 주고 도착은 모르는 boolean send(packet) 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Place = "A" | "R1" | "R2" | "R3" | "R4" | "B";

export interface Packet {
  /** 보낸 차례. 다시 보낸 것은 같은 번호에 again 이 붙는다 */
  n: 1 | 2 | 3;
  again: boolean;
  at: Place;
  /** 이번 단계에 지나온 자리들 (마지막이 at) */
  path: readonly Place[];
  state: "waiting" | "reading" | "moving" | "arrived" | "lost";
}

export interface IpState {
  /** 라우터와 두 길을 소개하는 단계 */
  naming: boolean;
  packets: readonly Packet[];
  /** B 에 도착한 차례 */
  arrived: readonly number[];
  /** 오지 않은 것을 B 쪽 빈자리로 보인다 */
  missing: boolean;
}

export function describe(s: IpState): string {
  const where = s.packets.map((p) =>
    p.state === "lost" ? `${p.n} lost at ${p.at}` : `${p.n}${p.again ? " again" : ""} at ${p.at}`,
  );
  return `${s.naming ? "routers R1 to R4, two paths | " : ""}${where.join(", ")} | B has ${s.arrived.join(" ") || "nothing"}`;
}

export function scenarios(locale: Locale): Scenario<IpState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<IpState>[] = [];
  const arrived: number[] = [];
  let packets: Packet[] = ([1, 2, 3] as const).map((n) => ({
    n,
    again: false,
    at: "A",
    path: ["A"],
    state: "waiting",
  }));
  let missing = false;
  const push = (ko: string, en: string, naming = false) =>
    frames.push({
      state: { naming, packets: packets.map((p) => ({ ...p })), arrived: [...arrived], missing },
      caption: say(ko, en),
    });
  /** 패킷 하나를 path 를 따라 옮긴다. 나머지는 제자리에 쉰다 */
  const move = (n: number, path: readonly Place[], state: Packet["state"]) => {
    packets = packets.map((p) => {
      if (p.n !== n)
        return { ...p, path: [p.at], state: p.state === "reading" ? "moving" : p.state };
      return { ...p, at: path[path.length - 1], path, state };
    });
    if (state === "arrived") arrived.push(n);
  };

  push(
    "A 가 B 에게 패킷 셋을 보냅니다. 번호는 보낸 차례를 알려고 우리가 붙였습니다.",
    "A has three packets for B. The numbers are ours, to show the order they were sent in.",
  );
  push(
    "사이에 있는 R1 부터 R4 는 라우터입니다. 길은 R2 쪽과 R3 쪽, 둘입니다.",
    "R1 to R4 in between are routers. There are two paths: one by R2, one by R3.",
    true,
  );
  move(1, ["A", "R1"], "reading");
  push(
    "첫 패킷이 R1 에 닿습니다. 라우터는 속을 보지 않고 겉, 곧 IP 헤더만 읽습니다.",
    "The first packet reaches a router. It reads the IP header only, never the contents.",
  );
  move(1, ["R1", "R2"], "moving");
  push(
    "헤더에 적힌 받을 곳은 B 입니다. R1 이 R2 쪽을 골라 넘깁니다. 라우팅입니다.",
    "The header says it is for B. R1 picks the path by R2 and passes it on. That is routing.",
  );
  move(2, ["A", "R1", "R3"], "moving");
  push(
    "2번은 R3 쪽으로 갑니다. IP 는 패킷마다 따로 길을 고릅니다.",
    "Packet 2 goes by R3. IP chooses a path for every packet on its own.",
  );
  move(2, ["R3", "R4", "B"], "arrived");
  push(
    "2번이 1번보다 먼저 도착합니다. IP 는 순서를 맞춰 주지 않습니다.",
    "Packet 2 arrives before packet 1. IP does not keep the order.",
  );
  move(1, ["R2", "R4", "B"], "arrived");
  push(
    "1번도 R4 를 지나 도착합니다. B 에는 온 차례대로 쌓입니다.",
    "Packet 1 arrives through R4 as well. At B they pile up in the order they came.",
  );
  move(3, ["A", "R1", "R2"], "lost");
  push(
    "3번은 R2 에서 버려집니다. 내보낼 줄이 꽉 차서 세워 둘 자리가 없습니다.",
    "Packet 3 is dropped at R2: the outgoing queue is full and has no room for it.",
  );
  packets = packets.filter((p) => p.state !== "lost");
  missing = true;
  push(
    "IP 는 도착을 확인하지도, 다시 보내지도 않습니다. 3번의 자리는 비어 있습니다.",
    "IP neither confirms arrival nor sends again. The place of packet 3 stays empty.",
  );
  packets = [...packets, { n: 3, again: true, at: "A", path: ["A"], state: "waiting" }];
  move(3, ["A", "R1", "R3", "R4", "B"], "arrived");
  missing = false;
  push(
    "보라색 3번은 TCP 같은 윗계층이 빠진 것을 알고 다시 보낸 것입니다.",
    "The violet packet 3 was sent again by a higher layer, such as TCP, that noticed the gap.",
  );
  packets = packets.map((p) => ({ ...p, path: [p.at] }));
  push(
    "셋 다 왔습니다. IP 는 나르기만 했고, 확인하고 채우는 일은 윗계층이 했습니다.",
    "All three are here. IP only carried them; checking and filling the gap was done above it.",
  );
  return [{ label: say("패킷 셋 보내기", "Send three packets"), frames }];
}
