// TTL (NET-004, CASE-029): 패킷의 남은 수명이 라우터마다 1 줄고, 0 이 되면 버려지고 보낸 곳에 Time Exceeded 가 간다.
// 세 경우 모두 같은 forward() 를 돌린다. 자바로 치면 visit(node, depth - 1) 의 depth 다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const NODES = ["A", "R1", "R2", "R3", "B"] as const;
export type Node = (typeof NODES)[number];

export interface TtlState {
  at: Node;
  /** 이번 단계에 지나온 곳들 (마지막이 at). 제자리면 하나 */
  path: readonly Node[];
  ttl: number;
  /** 출발할 때의 값. 눈금의 끝이다 */
  start: number;
  fate: "going" | "arrived" | "dropped";
  /** 버린 라우터가 보낸 ICMP Time Exceeded 가 있는 곳 */
  notice: { at: Node; path: readonly Node[] } | null;
  /** R2 와 R3 이 서로를 다음 길로 알고 있다 */
  loop: boolean;
}

export function describe(s: TtlState): string {
  const fate = s.fate === "dropped" ? " dropped" : s.fate === "arrived" ? " arrived" : "";
  return `TTL ${s.ttl} at ${s.at}${fate}${s.notice ? ` | Time Exceeded at ${s.notice.at}` : ""}${s.loop ? " | loop R2 R3" : ""}`;
}

/** 한 홉: 다음 곳에서 1 을 줄인다. 목적지는 줄이지 않는다 */
export function forward(at: Node, ttl: number, next: (n: Node) => Node): { at: Node; ttl: number } {
  const to = next(at);
  return { at: to, ttl: to === "B" ? ttl : ttl - 1 };
}

const straight = (n: Node): Node => NODES[NODES.indexOf(n) + 1];
/** R3 이 B 로 가는 길을 R2 라고 잘못 알고 있다 */
const tangled = (n: Node): Node => (n === "R3" ? "R2" : straight(n));

export function scenarios(locale: Locale): Scenario<TtlState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const trip = (start: number, loop: boolean) => {
    const frames: Frame<TtlState>[] = [];
    const next = loop ? tangled : straight;
    let s: TtlState = {
      at: "A",
      path: ["A"],
      ttl: start,
      start,
      fate: "going",
      notice: null,
      loop,
    };
    const push = (change: Partial<TtlState>, ko: string, en: string) => {
      s = { ...s, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    /** hops 번 넘긴 뒤의 자리와 값. 0 이 되면 그 자리에서 멈춘다 */
    const hop = (hops: number, shown?: readonly Node[]): Partial<TtlState> => {
      let { at, ttl } = s;
      const path: Node[] = [at];
      for (let i = 0; i < hops && ttl > 0; i++) {
        ({ at, ttl } = forward(at, ttl, next));
        path.push(at);
      }
      return {
        at,
        ttl,
        path: shown ?? path,
        fate: at === "B" ? "arrived" : ttl === 0 ? "dropped" : "going",
      };
    };
    return { frames, push, hop };
  };

  const far = trip(64, false);
  far.push(
    {},
    "TTL 은 남은 수명입니다. RFC 1700 의 권장값이자 리눅스의 기본값인 64 로 떠납니다.",
    "The TTL is the life left. It starts at 64: the value RFC 1700 recommends, and the Linux default.",
  );
  far.push(
    far.hop(1),
    "R1 은 넘기기 전에 1 을 줄입니다. 아래 막대도 그만큼 줄어듭니다.",
    "R1 takes off 1 before it passes the packet on. The bar below shrinks with it.",
  );
  far.push(
    far.hop(1),
    "다음 라우터 R2 도 1 을 줄입니다.",
    "R2, the next router, takes off 1 as well.",
  );
  far.push(
    far.hop(1),
    "R3 까지 셋을 지나 61 이 되었습니다.",
    "After R3, the third router, it is 61.",
  );
  far.push(
    far.hop(1),
    "B 는 목적지라 그대로 받습니다. 64 에서 라우터 셋만큼 줄어 61 이 남았습니다.",
    "B is the destination and takes it as it is. 64 minus one for each of three routers is 61.",
  );

  const short = trip(2, false);
  short.push(
    {},
    "이번에는 일부러 2 로 보냅니다. B 까지는 라우터가 셋이라 모자랍니다.",
    "This time we send it with 2 on purpose. With three routers on the way, that is too few.",
  );
  short.push(short.hop(1), "R1 이 1 을 줄여 1 이 남았습니다.", "R1 takes off 1. One is left.");
  short.push(
    short.hop(1),
    "R2 에서 0 이 됩니다. 0 이면 넘기지 않고 버립니다.",
    "At R2 it becomes 0. At 0 the packet is dropped, not passed on.",
  );
  short.push(
    { path: ["R2"], notice: { at: "R2", path: ["R2"] } },
    "R2 는 시간 초과를 알리는 ICMP 메시지를 새로 만듭니다.",
    "R2 makes a new ICMP message: Time Exceeded.",
  );
  short.push(
    { notice: { at: "A", path: ["R2", "R1", "A"] } },
    "알림은 보낸 쪽 A 로 갑니다. 이제 A 는 R2 에서 버려졌음을 압니다.",
    "The report goes to the sender, A. Now A knows that its packet died at R2.",
  );

  const round = trip(64, true);
  round.push(
    {},
    "R3 이 길을 잘못 알고 있습니다. B 로 갈 것을 R2 로 돌려보냅니다.",
    "R3 has a wrong route: it sends packets for B back to R2.",
  );
  round.push(
    round.hop(2),
    "R1 을 지나 R2 에 왔습니다. 라우터 둘을 지나 62 입니다.",
    "Past R1, now at R2. After two routers it is 62.",
  );
  round.push(
    round.hop(1),
    "R3 이 받습니다. 다음 길은 R2 입니다.",
    "R3 takes it. Its next hop is R2.",
  );
  round.push(
    round.hop(1),
    "R2 는 다시 R3 으로 보냅니다. 맴돌기 시작했습니다.",
    "R2 sends it to R3 again. It has started going in circles.",
  );
  round.push(
    round.hop(59, ["R2", "R3", "R2", "R3", "R2", "R3"]),
    "59번을 더 오가니 1 이 남았습니다. 돌수록 줄기만 합니다.",
    "After 59 more hops, 1 is left. Every round only lowers it.",
  );
  round.push(
    round.hop(1),
    "64번째 홉인 R2 에서 0 이 되어 버려집니다.",
    "At R2, its 64th hop, it reaches 0 and is dropped.",
  );
  round.push(
    { path: ["R2"], notice: { at: "A", path: ["R2", "R1", "A"] } },
    "R2 가 A 에게 시간 초과를 알립니다. TTL 이 없었다면 끝없이 돌았습니다.",
    "R2 reports Time Exceeded to A. Without a TTL the packet would have circled forever.",
  );
  return [
    { label: say("도착", "Arrives"), frames: far.frames },
    { label: say("수명이 모자라면", "Runs out"), frames: short.frames },
    { label: say("길이 꼬이면", "A loop"), frames: round.frames },
  ];
}
