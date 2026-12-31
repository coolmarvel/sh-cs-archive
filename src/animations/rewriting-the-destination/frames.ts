// 받는 주소를 고쳐 넘기기 (NET-022): 갈 때 받는 쪽을 서버로 고쳤으니, 올 때 보낸 쪽을 되돌려야 한다. 그래서 답도 장비를 지나야 한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const CLIENT = "198.51.100.7:40001";
export const SERVICE = "203.0.113.10:80";
export const INSIDE = "10.0.0.1:40001";
export const S1 = "10.0.0.11:80";

export interface Packet {
  from: string;
  to: string;
}
export type Spot = "client" | "lb" | "s1" | "r";

export interface HopState {
  /** 지금 패킷이 있는 곳과 하는 일 */
  at: Spot;
  kind: "ask" | "answer" | "refuse";
  packet: Packet | null;
  /** 이번 단계에 장비가 고친 칸 */
  changed: readonly (keyof Packet)[];
  /** 서버의 답이 나가는 길이 다른 라우터 R 인가 */
  side: boolean;
  /** 답이 나가는 길을 보인다 */
  route: boolean;
  /** 손님이 답을 보고 내린 판정 */
  verdict: "taken" | "refused" | null;
  /** 서버에 남은 접속 기록 */
  log: readonly string[];
}

/** 장비가 서버로 넘길 때 고치는 것. both 면 보낸 쪽도 제 주소로 */
export const forward = (p: Packet, both: boolean): Packet => ({
  from: both ? INSIDE : p.from,
  to: S1,
});
/** 장비가 답을 되돌릴 때 고치는 것 */
export const restore = (): Packet => ({ from: SERVICE, to: CLIENT });
/** 받은 것에 답하면 두 칸이 자리를 바꾼다 */
export const answerTo = (p: Packet): Packet => ({ from: p.to, to: p.from });
/** 손님은 제가 보낸 곳에서 온 답만 받는다 */
export const accepts = (p: Packet) => p.from === SERVICE && p.to === CLIENT;

export function describe(s: HopState): string {
  return [
    s.packet ? `${s.kind} at ${s.at} | ${s.packet.from} -> ${s.packet.to}` : `at ${s.at}`,
    s.changed.length ? `changed ${s.changed.join(" and ")}` : "",
    s.side ? `default route of s1 leads to R${s.route ? " (shown)" : ""}` : "",
    s.verdict ? `customer: ${s.verdict}` : "",
    s.log.length ? `log ${s.log.join(" ")}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<HopState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (side: boolean) => {
    const frames: Frame<HopState>[] = [];
    let s: HopState = {
      at: "client",
      kind: "ask",
      packet: null,
      changed: [],
      side,
      route: false,
      verdict: null,
      log: [],
    };
    return {
      frames,
      show: (change: Partial<HopState>, ko: string, en: string) => {
        s = { ...s, changed: [], route: false, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };
  const ask: Packet = { from: CLIENT, to: SERVICE };

  const both = run(false);
  let p = ask;
  both.show(
    { packet: p },
    "손님이 203.0.113.10 으로 보냅니다. 답도 그 주소에서 올 것으로 알고 기다립니다.",
    "The customer sends to 203.0.113.10, and waits for an answer from that same address.",
  );
  p = forward(p, false);
  both.show(
    { at: "lb", packet: p, changed: ["to"] },
    "장비가 s1 을 골랐습니다. 받는 쪽을 s1 의 주소 10.0.0.11 로 고칩니다.",
    "The balancer has picked s1. It changes the destination to s1's address, 10.0.0.11.",
  );
  both.show(
    { at: "s1" },
    "s1 은 제 주소로 온 것이라 받습니다. 보낸 쪽은 손님의 주소 그대로입니다.",
    "It is addressed to s1, so s1 takes it. The source is still the customer's address.",
  );
  p = answerTo(p);
  both.show(
    { packet: p, kind: "answer" },
    "s1 이 손님에게 답합니다. 보낸 쪽에는 제 주소 10.0.0.11 이 적힙니다.",
    "s1 answers the customer. The source is now s1's own address, 10.0.0.11.",
  );
  p = restore();
  both.show(
    { at: "lb", packet: p, changed: ["from"] },
    "답이 장비를 지납니다. 장비가 보낸 쪽을 203.0.113.10 으로 되돌립니다.",
    "The answer passes the balancer, which puts the source back to 203.0.113.10.",
  );
  both.show(
    { at: "client", verdict: accepts(p) ? "taken" : "refused" },
    "손님은 기다리던 주소에서 온 답이라 받습니다. s1 이 있는 줄은 모릅니다.",
    "It comes from the address the customer expected, so it is taken. It never hears of s1.",
  );

  const around = run(true);
  around.show(
    { at: "s1", route: true },
    "이번에는 s1 의 답이 나가는 길이 장비가 아닙니다. 다른 라우터 R 입니다.",
    "This time s1's answers do not leave through the balancer. They leave through a router, R.",
  );
  p = forward(ask, false);
  around.show(
    { at: "lb", packet: p, changed: ["to"] },
    "갈 때는 똑같습니다. 장비가 받는 쪽을 10.0.0.11 로 고쳐 넘깁니다.",
    "The way there is the same. The balancer changes the destination to 10.0.0.11.",
  );
  p = answerTo(p);
  around.show(
    { at: "r", packet: p, kind: "answer" },
    "s1 의 답은 R 로 나갑니다. R 은 고칠 것을 모르니 그대로 보냅니다.",
    "s1's answer leaves through R. R knows of nothing to change, so it passes it on as is.",
  );
  around.show(
    { at: "client", verdict: accepts(p) ? "taken" : "refused" },
    "손님이 보기에는 말을 건 적 없는 10.0.0.11 의 답입니다. 받지 않습니다.",
    "To the customer this is an answer from 10.0.0.11, a stranger. It is not accepted.",
  );
  around.show(
    { packet: answerTo(p), kind: "refuse" },
    "그래서 거절(RST)을 보냅니다. 다시 걸어도 똑같아 연결은 열리지 않습니다.",
    "So it sends a refusal (RST). Trying again ends the same way, and nothing ever opens.",
  );

  const full = run(true);
  p = forward(ask, true);
  full.show(
    { at: "lb", packet: p, changed: ["from", "to"] },
    "s1 의 기본 경로는 여전히 R 입니다. 이번에는 장비가 두 칸을 모두 고칩니다.",
    "s1's default route still leads to R. This time the balancer changes both fields.",
  );
  p = answerTo(p);
  full.show(
    { at: "s1", packet: p, kind: "answer" },
    "s1 에게는 장비가 말을 건 것입니다. 옆에 있는 장비에게 곧장 답합니다.",
    "To s1 it was the balancer that called. It answers the balancer next door directly.",
  );
  p = restore();
  full.show(
    { at: "lb", packet: p, changed: ["from", "to"] },
    "답이 장비로 돌아왔으니 두 칸을 모두 되돌릴 수 있습니다.",
    "The answer is back at the balancer, so both fields can be put back.",
  );
  full.show(
    { at: "client", verdict: accepts(p) ? "taken" : "refused" },
    "손님이 답을 받습니다. 어느 길로 나가는 서버든 뒤에 둘 수 있습니다.",
    "The customer takes the answer. Any server will do now, whatever its way out.",
  );
  full.show(
    { at: "s1", packet: null, verdict: null, log: Array(3).fill(INSIDE.split(":")[0]) },
    "대신 s1 의 기록에는 누가 와도 10.0.0.1 만 남습니다. 손님이 누구인지 모릅니다.",
    "The price: s1's log says 10.0.0.1 for everybody. It cannot tell who the customer is.",
  );

  return [
    { label: say("갈 때와 올 때", "There and back"), frames: both.frames },
    { label: say("답이 비켜 가면", "Answer goes around"), frames: around.frames },
    { label: say("두 칸을 다 고치면", "Both fields"), frames: full.frames },
  ];
}
