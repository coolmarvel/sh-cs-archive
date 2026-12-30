// 패킷마다 번갈아 보내면 느려지는 까닭 (NET-021): 두 길에 한 장씩 번갈아 실어 보내고, 받는 쪽은 이어진 데까지만 받았다고 답한다.
// 같은 답이 셋 겹치면 잃은 것으로 보고 다시 보내는 것은 RFC 5681 의 빠른 재전송이다. 시간의 칸은 이 장면의 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Road = "A" | "B";
export interface Packet {
  /** 흐름과 그 안의 번호. 흐름이 하나면 늘 1 */
  flow: 1 | 2;
  no: number;
  road: Road;
  sent: number;
  arrive: number;
  /** 잃은 줄 알고 다시 보낸 것 */
  again?: boolean;
}
export interface Got extends Packet {
  /** 이것을 받고 돌려준 답: 다음에 받고 싶은 번호 */
  ask: number;
  /** 앞의 답과 똑같은 답인가 */
  same: boolean;
}

/** 같은 답이 이만큼 겹치면 잃은 것으로 본다 (RFC 5681) */
export const SAME_LIMIT = 3;
const FAST = 2;
const LATE = 8;
/** 한 번에 보내는 양. 잃은 줄 알면 절반으로 줄인다 */
const WINDOW = 8;

/** 받은 차례대로 답을 매긴다 */
export function answers(got: readonly Packet[]): Got[] {
  const have = new Map<number, Set<number>>();
  const last = new Map<number, number>();
  return got.map((p) => {
    const seen = have.get(p.flow) ?? new Set<number>();
    have.set(p.flow, seen.add(p.no));
    let ask = 1;
    while (seen.has(ask)) ask++;
    const same = last.get(p.flow) === ask;
    last.set(p.flow, ask);
    return { ...p, ask, same };
  });
}

const inOrder = (packets: readonly Packet[]) =>
  [...packets].sort(
    (a, b) =>
      a.arrive - b.arrive || Number(a.again ?? false) - Number(b.again ?? false) || a.no - b.no,
  );

/** 여덟 장을 홀수는 A, 짝수는 B 로. 같은 답이 셋 겹치면 다시 보낸다 */
export function alternate(delay: Record<Road, number>): Packet[] {
  const packets: Packet[] = Array.from({ length: 8 }, (_, i) => {
    const road: Road = i % 2 ? "B" : "A";
    const sent = Math.floor(i / 2);
    return { flow: 1, no: i + 1, road, sent, arrive: sent + delay[road] };
  });
  let count = 0;
  for (const g of answers(inOrder(packets))) {
    count = g.same ? count + 1 : 0;
    if (count < SAME_LIMIT) continue;
    // 답은 빠른 길로 돌아오고, 다시 보내는 것도 빠른 길로 간다
    const sent = g.arrive + FAST;
    packets.push({ flow: 1, no: g.ask, road: "A", sent, arrive: sent + FAST, again: true });
    break;
  }
  return packets;
}

/** 여덟 장을 길 하나로 한 칸에 한 장씩 보내면 다 닿는 때 */
export const ONE_ROAD = 7 + FAST;

/** 흐름 둘을 넷씩. 흐름마다 길 하나만 쓴다 */
export const perFlow = (delay: Record<Road, number>, flows: readonly (1 | 2)[]): Packet[] =>
  flows.flatMap((flow) =>
    Array.from({ length: 4 }, (_, i) => {
      const road: Road = flow === 1 ? "A" : "B";
      return { flow, no: i + 1, road, sent: i, arrive: i + delay[road] };
    }),
  );

export interface OrderState {
  view: "same" | "late" | "flows";
  packets: readonly Packet[];
  now: number;
}

export const arrived = (s: OrderState): Got[] =>
  answers(inOrder(s.packets.filter((p) => p.arrive <= s.now)));
export const flying = (s: OrderState) =>
  s.packets.filter((p) => p.sent <= s.now && p.arrive > s.now);
export const resent = (s: OrderState) => s.packets.some((p) => p.again && p.sent <= s.now);
export const windowOf = (s: OrderState) => (resent(s) ? WINDOW / 2 : WINDOW);
/** 저보다 뒤의 번호가 먼저 닿은 패킷 */
export const overtaken = (s: OrderState) => {
  const got = arrived(s).filter((p) => !p.again);
  return got.filter((p, i) => got.slice(0, i).some((q) => q.flow === p.flow && q.no > p.no));
};
/** 이미 가진 것이 또 왔나 */
export const useless = (s: OrderState) => arrived(s).filter((p) => p.again);

export function describe(s: OrderState): string {
  const name = (p: Packet) =>
    `${s.view === "flows" ? `${p.flow}-` : ""}${p.no}${p.again ? "'" : ""}`;
  return [
    `t ${s.now}`,
    `on the way ${flying(s).map(name).join(" ") || "none"}`,
    `got ${
      arrived(s)
        .map((p) => `${name(p)}>${p.ask}`)
        .join(" ") || "none"
    }`,
    `window ${windowOf(s)}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<OrderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (view: OrderState["view"], first: readonly Packet[]) => {
    const frames: Frame<OrderState>[] = [];
    let packets = first;
    return {
      frames,
      only: (p: readonly Packet[]) => {
        packets = p;
      },
      show: (now: number, ko: string, en: string) => {
        frames.push({ state: { view, packets, now }, caption: say(ko, en) });
      },
    };
  };

  const same = run("same", alternate({ A: FAST, B: FAST }));
  same.show(
    0,
    "길 둘을 다 쓰려고 패킷을 한 장씩 번갈아 보냅니다. 홀수는 A, 짝수는 B 입니다.",
    "To use both paths, packets take turns: odd numbers go by A, even numbers by B.",
  );
  same.show(
    2,
    "두 길이 똑같이 걸리면 1 과 2 가 나란히 닿습니다. 답은 다음에 받을 번호입니다.",
    "Both paths take equally long, so 1 and 2 land together. Each reply names the next one wanted.",
  );
  same.show(
    4,
    "뒤의 것도 보낸 차례대로 닿습니다. 답의 번호도 하나씩 커집니다.",
    "The rest land in the order they were sent, and the replies count up one by one.",
  );
  same.show(
    5,
    `여덟 장이 5칸 만에 다 닿았습니다. 길 하나였다면 ${ONE_ROAD}칸이 걸렸을 것입니다.`,
    `All eight are in after 5 ticks. With one path it would have taken ${ONE_ROAD}.`,
  );

  const late = run("late", alternate({ A: FAST, B: LATE }));
  late.show(
    0,
    "이번에는 B 쪽이 네 배 오래 걸립니다. 보내는 방법은 똑같습니다.",
    "This time B takes four times as long. The way of sending is the same.",
  );
  late.show(
    2,
    "1 이 닿았습니다. 받은 쪽은 다음에 2 를 달라고 답합니다. 2 는 아직 B 에 있습니다.",
    "1 lands, and the reply asks for 2 next. Number 2 is still on B.",
  );
  late.show(
    3,
    "3 이 먼저 왔습니다. 2 가 없으니 이번에도 2 를 달라고 답합니다.",
    "3 arrives first. Number 2 is not here, so the reply asks for 2 once more.",
  );
  late.show(
    5,
    "5 와 7 도 먼저 왔습니다. 2 를 달라는 똑같은 답이 세 번 겹쳤습니다.",
    "5 and 7 are here before it as well. The same reply, asking for 2, has now come three extra times.",
  );
  late.show(
    7,
    "보낸 쪽은 2 를 잃었다고 보고 다시 보냅니다. 막힌 줄 알고 보내는 양도 줄입니다.",
    "The sender takes 2 for lost and sends it again. Fearing a jam, it also sends less at a time.",
  );
  late.show(
    8,
    "그제야 늦던 2 가 닿습니다. 잃은 것은 하나도 없었습니다. 뒤바뀌었을 뿐입니다.",
    "Only now does the late 2 land. Nothing had been lost. It was just out of order.",
  );
  late.show(
    11,
    "다시 보낸 2 는 이미 있는 것이라 버립니다. 헛일을 하고 속도만 줄었습니다.",
    "The second 2 is a duplicate and is thrown away. Wasted work, and a slower sender.",
  );

  const delay = { A: FAST, B: LATE };
  const flows = run("flows", perFlow(delay, [1, 2]));
  flows.show(
    0,
    "이번에는 흐름마다 길을 정합니다. 흐름 1 은 A 로만, 흐름 2 는 B 로만 갑니다.",
    "Now each flow gets its own path. Flow 1 goes only by A, flow 2 only by B.",
  );
  flows.show(
    3,
    "한 흐름의 패킷은 앞지르지 못합니다. 앞서간 것이 늘 먼저 닿습니다.",
    "Packets of one flow cannot overtake each other. The one ahead always lands first.",
  );
  flows.show(
    11,
    "B 가 늦어도 두 흐름 모두 차례대로 닿았습니다. 길도 둘 다 썼습니다.",
    "B is slower, yet both flows arrived in order. And both paths were used.",
  );
  flows.only(perFlow(delay, [1]));
  flows.show(
    3,
    "흐름이 하나뿐이면 B 는 놉니다. 라우터는 이쪽을 고릅니다. 뒤바뀌는 것보다 낫습니다.",
    "With a single flow, B sits idle. Routers accept that. It beats arriving out of order.",
  );

  return [
    { label: say("똑같이 걸리면", "Equal delay"), frames: same.frames },
    { label: say("한쪽이 늦으면", "One path is late"), frames: late.frames },
    { label: say("흐름마다 나누면", "One path per flow"), frames: flows.frames },
  ];
}
