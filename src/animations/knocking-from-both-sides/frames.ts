// 양쪽에서 함께 두드리기 (NET-024): 공유기는 안에서 먼저 말을 건 상대만 들여보낸다. 둘이 서로 먼저 걸면 양쪽 문이 다 열린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Side = "a" | "b";
/** 바깥에서 보이는 주소. A 는 5000번, B 는 6000번에서 보낸다 */
export const OUTSIDE: Record<Side, string> = {
  a: "198.51.100.40:5000",
  b: "203.0.113.9:6000",
};
export const other = (s: Side): Side => (s === "a" ? "b" : "a");

/** 공유기의 표에서 이 장면에 필요한 것: 안에서 말을 건 상대 */
export class Gate {
  private readonly called = new Set<string>();
  call(peer: string): void {
    this.called.add(peer);
  }
  lets(peer: string): boolean {
    return this.called.has(peer);
  }
}

export interface Knock {
  /** A1 은 A 가 보낸 첫 패킷 */
  name: string;
  from: Side;
  /** 어느 쪽 공유기, 또는 어느 쪽 사람에게 있나 */
  at: { side: Side; inside: boolean };
  fate: "moving" | "dropped" | "in";
}
export interface KnockState {
  /** 소개해 주는 서버가 나오는 장면인가 */
  intro: boolean;
  /** S 가 본 바깥 주소와, S 가 알려 준 뒤인가 */
  seen: Partial<Record<Side, string>>;
  told: boolean;
  asking: Side | null;
  /** 공유기마다 들여보낼 상대 */
  table: Record<Side, string | null>;
  knock: Knock | null;
  /** 보낸 쪽마다 보낸 수와 상대에게 들어간 수 */
  sent: Record<Side, number>;
  got: Record<Side, number>;
  open: boolean;
}

export function describe(s: KnockState): string {
  if (s.intro)
    return [
      `S has seen A ${s.seen.a ?? "?"}, B ${s.seen.b ?? "?"}`,
      s.asking ? `${s.asking.toUpperCase()} asks` : "",
      s.told ? "both are told" : "",
    ]
      .filter(Boolean)
      .join(" | ");
  const k = s.knock;
  return [
    `tables: A ${s.table.a ?? "-"}, B ${s.table.b ?? "-"}`,
    k
      ? `${k.name} at ${k.at.inside ? k.at.side.toUpperCase() : `${k.at.side.toUpperCase()}'s router`} ${k.fate}`
      : "",
    `let in: A ${s.got.a}/${s.sent.a}, B ${s.got.b}/${s.sent.b}`,
    s.open ? "open both ways" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<KnockState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (intro: boolean) => {
    const frames: Frame<KnockState>[] = [];
    const gate: Record<Side, Gate> = { a: new Gate(), b: new Gate() };
    let s: KnockState = {
      intro,
      seen: {},
      told: false,
      asking: null,
      table: { a: null, b: null },
      knock: null,
      sent: { a: 0, b: 0 },
      got: { a: 0, b: 0 },
      open: false,
    };
    const show = (change: Partial<KnockState>, ko: string, en: string) => {
      s = { ...s, asking: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    const more = (from: Side, times: number) => ({ ...s.sent, [from]: s.sent[from] + times });
    return {
      frames,
      show,
      /** 한쪽이 상대의 바깥 주소로 보낸다. 제 공유기의 표에 상대가 적힌다 */
      leave: (from: Side, ko: string, en: string, times = 1) => {
        const to = OUTSIDE[other(from)];
        gate[from].call(to);
        const sent = more(from, times);
        const name = `${from.toUpperCase()}${sent[from]}`;
        show(
          {
            sent,
            table: { ...s.table, [from]: to },
            knock: { name, from, at: { side: from, inside: false }, fate: "moving" },
          },
          ko,
          en,
        );
      },
      /** 상대의 공유기에 닿는다. 표에 있으면 들어가고 없으면 버려진다 */
      arrive: (from: Side, ko: string, en: string, times = 0) => {
        const side = other(from);
        const sent = more(from, times);
        const name = `${from.toUpperCase()}${sent[from]}`;
        const pass = gate[side].lets(OUTSIDE[from]);
        show(
          {
            sent,
            knock: { name, from, at: { side, inside: pass }, fate: pass ? "in" : "dropped" },
            got: pass ? { ...s.got, [from]: s.got[from] + 1 } : s.got,
          },
          ko,
          en,
        );
      },
    };
  };

  const meet = run(true);
  meet.show(
    {},
    "A 와 B 는 서로의 바깥 주소를 모릅니다. 둘이 함께 아는 것은 서버 S 뿐입니다.",
    "A and B do not know each other's outside address. All they share is a server, S.",
  );
  meet.show(
    { asking: "a", seen: { a: OUTSIDE.a } },
    "A 가 S 에게 말을 겁니다. S 에게는 A 의 바깥 주소가 보입니다.",
    "A talks to S, and S sees A's outside address.",
  );
  meet.show(
    { asking: "b", seen: { a: OUTSIDE.a, b: OUTSIDE.b } },
    "B 도 S 에게 말을 겁니다. S 는 이제 두 사람의 바깥 주소를 압니다.",
    "B talks to S as well. S now knows the outside address of both.",
  );
  meet.show(
    { told: true },
    "S 가 서로에게 상대의 바깥 주소를 알려 줍니다. 이제 어디로 보낼지 압니다.",
    "S tells each of them the other's outside address. Now they know where to send.",
  );

  const lone = run(false);
  lone.leave(
    "a",
    "A 만 B 의 바깥 주소로 보냅니다. A 의 공유기는 표에 B 를 적습니다.",
    "Only A sends, to B's outside address. A's router writes B into its table.",
  );
  lone.arrive(
    "a",
    "B 의 공유기에 닿았습니다. 표에 A 가 없으니 조용히 버립니다.",
    "It reaches B's router. A is not in that table, so it is silently dropped.",
  );
  lone.arrive(
    "a",
    "A 가 또 보냅니다. B 가 A 에게 말을 건 적이 없으니 이번에도 버려집니다.",
    "A sends another. B has never called A, so this one is dropped too.",
    1,
  );
  lone.arrive(
    "a",
    "다섯 번째도 같습니다. B 는 누가 두드렸는지조차 모릅니다.",
    "The fifth meets the same end. B does not even know somebody knocked.",
    3,
  );

  const pair = run(false);
  pair.leave(
    "a",
    "A 가 먼저 두드립니다. A 의 공유기 표에 B 가 적힙니다.",
    "A knocks first. B goes into the table of A's router.",
  );
  pair.arrive(
    "a",
    "A1 은 B 의 공유기에서 버려집니다. 그래도 A 쪽 표의 줄은 남아 있습니다.",
    "A1 is dropped at B's router. But the row in the table of A's router stays.",
  );
  pair.leave(
    "b",
    "이번에는 B 가 A 의 바깥 주소로 보냅니다. B 의 공유기 표에 A 가 적힙니다.",
    "Now B sends to A's outside address. A goes into the table of B's router.",
  );
  pair.arrive(
    "b",
    "A 의 공유기는 표에서 B 를 찾습니다. A 가 건 말의 답으로 보고 들여보냅니다.",
    "A's router finds B in its table. It takes B1 for an answer to A, and lets it in.",
  );
  pair.arrive(
    "a",
    "A 가 한 번 더 보냅니다. 이제 B 쪽 표에도 A 가 있어 들어갑니다.",
    "A sends once more. By now A is in B's table too, so A2 gets in.",
    1,
  );
  pair.show(
    { open: true, knock: null },
    "양쪽 표에 서로가 적혔습니다. 이제 S 를 거치지 않고 둘이 곧장 주고받습니다.",
    "Each is now in the table of the other's router. From here on they talk directly, without S.",
  );

  return [
    { label: say("소개받기", "Introductions"), frames: meet.frames },
    { label: say("한쪽만 두드리면", "Only one knocks"), frames: lone.frames },
    { label: say("양쪽에서 두드리면", "Both knock"), frames: pair.frames },
  ];
}
