// 라우팅 표의 줄은 누가 적나 (NET-020). 카드에 주소를 붙이면, 사람이 적으면, 이웃이 알려 주면 줄이 생긴다.
// 같은 목적지를 여럿이 알려 주면 우선값(관리 거리)이 가장 작은 하나만 표에 들어가고, 목적지가 다르면 긴 접두사가 먼저다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { networkOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

/** 줄을 적은 쪽 */
export type Writer = "card" | "hand" | "ospf" | "rip";

export interface Row {
  net: string;
  len: number;
  /** 다음 홉. 직접 닿으면 null */
  hop: "B" | "C" | null;
  by: Writer;
  /** 우선값. 작을수록 먼저 (FRR 의 처음 값: 연결 0, 정적 1, OSPF 110, RIP 120) */
  pref: number;
  /** 알려 주던 소식이 끊겼나 */
  gone?: boolean;
}

export interface GrowState {
  view: "grow";
  rows: readonly Row[];
  /** 방금 적은 줄 */
  fresh: string | null;
  /** 이번에 일한 쪽 */
  now: Writer | null;
}

export interface PickState {
  view: "pick";
  /** 같은 목적지로 가는 길을 알려 주는 쪽들 */
  offers: readonly Row[];
  /** 우선값을 보이나 */
  prefs: boolean;
  /** 방금 바뀐 쪽 */
  changed: Writer | null;
  decided: boolean;
}

export interface MatchState {
  view: "match";
  rows: readonly Row[];
  dst: string | null;
  /** 맞는 줄을 가려냈나, 골라서 보냈나 */
  step: "come" | "match" | "sent" | null;
}

export type SourceState = GrowState | PickState | MatchState;

export const name = (r: Row) => `${r.net}/${r.len}`;
const row = (net: string, len: number, by: Writer, pref: number, hop: Row["hop"] = null): Row => ({
  net,
  len,
  by,
  pref,
  hop,
});

/** 같은 목적지의 길 가운데 표에 넣을 하나: 우선값이 가장 작은 것 */
export const best = (offers: readonly Row[]): Row | undefined =>
  offers
    .filter((r) => !r.gone)
    .reduce<Row | undefined>((a, b) => (a && a.pref <= b.pref ? a : b), undefined);

export const fits = (r: Row, dst: string) => networkOf(toInt(dst), r.len) === toInt(r.net);

/** 패킷이 따를 줄: 맞는 줄 가운데 접두사가 가장 긴 것. 우선값은 보지 않는다 */
export const follow = (rows: readonly Row[], dst: string): Row | undefined =>
  rows
    .filter((r) => fits(r, dst))
    .reduce<Row | undefined>((a, b) => (a && a.len >= b.len ? a : b), undefined);

const text = (r: Row) => `${name(r)} ${r.hop ? `via ${r.hop}` : "direct"} (${r.by} ${r.pref})`;

export function describe(s: SourceState): string {
  if (s.view === "grow") return s.rows.length ? s.rows.map(text).join(", ") : "empty table";
  if (s.view === "match") {
    const hit = s.dst && s.step === "sent" ? follow(s.rows, s.dst) : undefined;
    return [
      s.rows.map(text).join(", "),
      s.dst && `to ${s.dst}`,
      s.dst && s.step === "match" && `fits ${s.rows.filter((r) => fits(r, s.dst ?? "")).length}`,
      hit && `sent to ${hit.hop}`,
    ]
      .filter(Boolean)
      .join(" | ");
  }
  const win = s.decided ? best(s.offers) : undefined;
  return [
    s.offers
      .map((r) => `${r.by}${s.prefs ? ` ${r.pref}` : ""} ${r.gone ? "gone" : `via ${r.hop}`}`)
      .join(", "),
    `table: ${win ? `${win.by} via ${win.hop}` : "empty"}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<SourceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const grow: Frame<SourceState>[] = [];
  let rows: readonly Row[] = [];
  const write = (r: Row | null, now: Writer | null, ko: string, en: string) => {
    if (r) rows = [...rows, r];
    grow.push({
      state: { view: "grow", rows, fresh: r && name(r), now },
      caption: say(ko, en),
    });
  };
  write(
    null,
    null,
    "라우터 A 를 막 켰습니다. 표에는 아직 한 줄도 없습니다.",
    "Router A has just been switched on. Its table has no rows yet.",
  );
  write(
    row("10.0.12.0", 24, "card", 0),
    "card",
    "카드에 10.0.12.1/24 를 붙이면 그 네트워크의 줄이 저절로 생깁니다.",
    "Give a card the address 10.0.12.1/24, and the row for that network appears by itself.",
  );
  write(
    row("10.0.13.0", 24, "card", 0),
    "card",
    "둘째 카드도 같습니다. 직접 닿는 네트워크는 이렇게 적힙니다.",
    "The same goes for the second card. Networks it touches directly get in like this.",
  );
  write(
    row("10.9.0.0", 24, "hand", 1, "B"),
    "hand",
    "떨어진 네트워크는 사람이 적을 수 있습니다. 10.9.0.0/24 는 B 에게 넘깁니다.",
    "A network further away can be written in by hand. 10.9.0.0/24 is handed to B.",
  );
  write(
    row("10.4.0.0", 24, "ospf", 110, "C"),
    "ospf",
    "이웃 라우터가 알려 준 곳도 적힙니다. 10.4.0.0/24 는 C 에게 넘깁니다.",
    "What a neighbor router tells gets in as well. 10.4.0.0/24 is handed to C.",
  );
  rows = rows.filter((r) => r.by !== "ospf");
  write(
    null,
    "ospf",
    "C 너머가 끊겨 그 소식이 사라지면, 배운 줄도 표에서 사라집니다.",
    "When the way beyond C breaks and that news is gone, the learned row leaves the table.",
  );
  write(
    null,
    "hand",
    "사람이 적은 줄은 그대로입니다. B 너머가 끊겨도 A 는 모릅니다.",
    "The row written by hand stays. If the way beyond B breaks, A does not notice.",
  );

  const pick: Frame<SourceState>[] = [];
  let offers: readonly Row[] = [
    row("10.9.0.0", 24, "hand", 1, "B"),
    row("10.9.0.0", 24, "ospf", 110, "C"),
    row("10.9.0.0", 24, "rip", 120, "C"),
  ];
  const offer = (
    prefs: boolean,
    decided: boolean,
    changed: Writer | null,
    ko: string,
    en: string,
  ) =>
    pick.push({
      state: { view: "pick", offers, prefs, decided, changed },
      caption: say(ko, en),
    });
  offer(
    false,
    false,
    null,
    "10.9.0.0/24 로 가는 길을 셋이 알려 줍니다. 표에는 하나만 들어갑니다.",
    "Three of them know a way to 10.9.0.0/24. Only one gets into the table.",
  );
  offer(
    true,
    false,
    null,
    "알려 준 쪽마다 우선값이 정해져 있습니다. 작을수록 먼저 믿습니다.",
    "Each source has a preference value. The smaller it is, the more it is trusted.",
  );
  offer(
    true,
    true,
    null,
    "사람이 적은 줄이 1 로 가장 작습니다. B 쪽 길이 표에 들어갑니다.",
    "The row written by hand has the smallest, 1. The way through B gets into the table.",
  );
  offers = offers.map((r) => (r.by === "hand" ? { ...r, pref: 200 } : r));
  offer(
    true,
    true,
    "hand",
    "그 줄의 우선값을 200 으로 바꿉니다. 이제 OSPF 의 110 이 가장 작습니다.",
    "Change the value of that row to 200. Now the 110 of OSPF is the smallest.",
  );
  const lose = (by: Writer) => offers.map((r) => (r.by === by ? { ...r, gone: true } : r));
  offers = lose("ospf");
  offer(
    true,
    true,
    "ospf",
    "OSPF 의 소식이 끊기면, 기다리던 RIP 의 길이 들어갑니다.",
    "When the news from OSPF stops, the way from RIP, which has been waiting, gets in.",
  );
  offers = lose("rip");
  offer(
    true,
    true,
    "rip",
    "RIP 도 끊기면 200 짜리 줄이 들어갑니다. 평소에는 쉬는 예비 길입니다.",
    "When RIP stops too, the row with 200 gets in. It is a spare way that usually rests.",
  );

  const match: Frame<SourceState>[] = [];
  const both: readonly Row[] = [
    row("10.0.0.0", 8, "hand", 1, "B"),
    row("10.9.0.0", 24, "rip", 120, "C"),
  ];
  const look = (dst: string | null, step: MatchState["step"], ko: string, en: string) =>
    match.push({ state: { view: "match", rows: both, dst, step }, caption: say(ko, en) });
  look(
    null,
    null,
    "이번에는 두 줄의 목적지가 다릅니다. 견줄 것이 없으니 둘 다 표에 있습니다.",
    "This time the two rows have different destinations. Nothing to compare: both are in.",
  );
  look(
    "10.9.0.1",
    "come",
    "10.9.0.1 로 가는 패킷이 왔습니다. 두 줄에 모두 맞는 주소입니다.",
    "A packet for 10.9.0.1 arrives. The address fits both rows.",
  );
  look(
    "10.9.0.1",
    "sent",
    "우선값이 120 이라도 더 자세한 /24 가 이깁니다. 패킷은 C 로 갑니다.",
    "The more specific /24 wins, even with a value of 120. The packet goes to C.",
  );
  look(
    "10.8.0.1",
    "come",
    "이번에는 10.8.0.1 로 가는 패킷입니다. /24 에는 맞지 않습니다.",
    "Now a packet for 10.8.0.1. It does not fit the /24.",
  );
  look(
    "10.8.0.1",
    "sent",
    "남은 /8 을 따라 B 로 갑니다. 우선값은 목적지가 똑같을 때만 견줍니다.",
    "The /8 is left, so it goes to B. The values are compared only for the same destination.",
  );

  return [
    { label: say("줄이 생기는 법", "How rows appear"), frames: grow },
    { label: say("여럿이 알릴 때", "Several sources"), frames: pick },
    {
      label: say("긴 접두사 먼저", "Longer comes first"),
      frames: match,
    },
  ];
}
