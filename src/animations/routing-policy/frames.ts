// 짧은 길보다 먼저 보는 것: 정책 (NET-020, RFC 4271 9.1.1, RFC 7908 3). 고객, 피어, 상위 사업자의 차례를 값으로 적고 번호 수보다 먼저 본다.
// 고른 길과 알린 이웃은 FRR 10.3 의 BGP 로 잰 것과 같다.
import type { Path } from "../path-vector/frames";
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 위에서부터 놓는 차례 */
export const KINDS = ["provider", "peer", "customer"] as const;
export type Kind = (typeof KINDS)[number];

/** 이웃마다 들은 길과 적어 둔 값 */
export const ROUTES: Readonly<Record<Kind, { path: readonly number[]; value: number }>> = {
  provider: { path: [64504, 64505], value: 100 },
  peer: { path: [64503, 64505], value: 200 },
  customer: { path: [64502, 64506, 64505], value: 300 },
};

/** 값이 큰 길, 값이 같으면 번호가 적은 길 */
export function choose<T extends { path: readonly number[]; value: number }>(routes: readonly T[]) {
  return [...routes].sort((a, b) => b.value - a.value || a.path.length - b.path.length)[0];
}

/** 그 이웃에게서 배운 길을 알려 줄 이웃들 */
export const tellTo = (learned: Kind): Kind[] =>
  learned === "customer" ? ["provider", "peer"] : ["customer"];

/** 셋째 시나리오: 나와 주인이 저마다 들은 길과 값 */
export const MINE: readonly { path: Path; value: number }[] = [
  { path: [64502, 64504], value: 100 },
  { path: [64503, 64505, 64504], value: 200 },
];
export const THEIRS: readonly { path: Path; value: number }[] = [
  { path: [64502, 64501], value: 100 },
  { path: [64505, 64503, 64501], value: 100 },
];

export interface PolicyState {
  view: "lanes" | "star" | "ring";
  /** 이웃 옆에 적는 것 */
  note: "none" | "count" | "money" | "value";
  cut: readonly Kind[];
  picked: Kind | null;
  learned: Kind | null;
  told: readonly Kind[];
  /** 알리지 말아야 했는데 실수로 알린 이웃 */
  wrong: Kind | null;
  /** 그 이웃의 패킷이 나를 지나가고 있다 */
  leak: boolean;
  go: boolean;
  back: boolean;
}

export function describe(s: PolicyState): string {
  if (s.view === "ring")
    return ["two ends", s.go ? "going" : "", s.back ? "coming back" : ""]
      .filter(Boolean)
      .join(", ");
  if (s.view === "star")
    return [
      s.learned ? `learned from ${s.learned}` : "nothing told yet",
      s.told.length ? `told ${s.told.join(", ")}` : "",
      s.wrong ? `${s.wrong} by mistake` : "",
      s.leak ? "leak" : "",
    ]
      .filter(Boolean)
      .join(", ");
  return [
    `noting ${s.note}`,
    s.cut.length ? `cut ${s.cut.join(", ")}` : "",
    s.picked ? `picked ${s.picked}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

export function scenarios(locale: Locale): Scenario<PolicyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const blank: PolicyState = {
    view: "lanes",
    note: "none",
    cut: [],
    picked: null,
    learned: null,
    told: [],
    wrong: null,
    leak: false,
    go: false,
    back: false,
  };
  const reel = (view: PolicyState["view"]) => {
    const frames: Frame<PolicyState>[] = [];
    return {
      frames,
      show: (change: Partial<PolicyState>, ko: string, en: string) =>
        frames.push({ state: { ...blank, view, ...change }, caption: say(ko, en) }),
    };
  };
  const best = (cut: readonly Kind[]) =>
    choose(KINDS.filter((k) => !cut.includes(k)).map((k) => ({ ...ROUTES[k], kind: k }))).kind;

  const money = reel("lanes");
  money.show(
    {},
    "203.0.113.0/24 로 가는 길을 세 이웃에게서 들었습니다. 어느 쪽으로도 갈 수 있습니다.",
    "Three neighbors told me a way to 203.0.113.0/24. Any of them would get there.",
  );
  money.show(
    { note: "count" },
    "번호 수만 보면 고객 쪽이 셋으로 가장 깁니다. 피어와 상위 쪽은 둘입니다.",
    "By count alone the customer's path is the longest, with three. The other two have two.",
  );
  money.show(
    { note: "money" },
    "그런데 세 이웃은 돈을 주고받는 사이가 저마다 다릅니다.",
    "But money moves differently with each of the three neighbors.",
  );
  money.show(
    { note: "value" },
    "돈을 받는 쪽이 먼저, 안 받는 쪽이 다음, 내는 쪽이 끝입니다. 그 차례를 값으로 적습니다.",
    "Earning comes first, free second, paying last. I write that order down as values.",
  );
  money.show(
    { note: "value", picked: best([]) },
    "길을 고를 때 이 값을 번호 수보다 먼저 봅니다. 가장 긴 고객 쪽이 뽑힙니다.",
    "This value is looked at before the count. The customer's path wins, though it is longest.",
  );
  money.show(
    { note: "value", cut: ["customer"], picked: best(["customer"]) },
    "고객 쪽이 끊기면 다음 값인 피어 쪽으로 갑니다.",
    "If the customer's way breaks, the next value is used: the peer.",
  );
  money.show(
    { note: "value", cut: ["customer", "peer"], picked: best(["customer", "peer"]) },
    "피어 쪽까지 끊기면 그제야 내가 돈을 내는 상위 쪽을 씁니다.",
    "Only when the peer's way breaks too do I use the provider, the one that I pay.",
  );

  const tell = reel("star");
  tell.show(
    {},
    "이번에는 알리는 쪽입니다. 길을 알려 주면 그 이웃의 패킷이 나를 지나갈 수 있습니다.",
    "Now the telling side. If I tell a neighbor about a way, its packets may pass through me.",
  );
  tell.show(
    { learned: "customer", told: tellTo("customer") },
    "고객에게서 배운 길은 모두에게 알립니다. 고객에게 가는 패킷은 고객이 값을 냅니다.",
    "A way learned from a customer is told to all. The customer pays for packets that reach it.",
  );
  tell.show(
    { learned: "provider", told: tellTo("provider") },
    "상위에게서 배운 길은 고객에게만 알립니다. 피어에게는 말하지 않습니다.",
    "A way learned from the provider is told only to customers. The peer hears nothing.",
  );
  tell.show(
    { learned: "provider", told: [...tellTo("provider"), "peer"], wrong: "peer" },
    "실수로 피어에게도 알렸다고 합시다. 피어는 이 길을 믿습니다.",
    "Suppose I tell the peer by mistake. The peer believes it.",
  );
  tell.show(
    { learned: "provider", leak: true },
    "피어의 패킷이 나를 지나 상위로 갑니다. 받는 돈은 없고 상위에 낼 돈만 늡니다.",
    "The peer's packets cross me to the provider. I earn nothing and pay the provider more.",
  );
  tell.show(
    { learned: "peer", told: tellTo("peer") },
    "그래서 피어에게서 배운 길도 고객에게만 알립니다. 돈을 내는 이웃이 없는 길은 열지 않습니다.",
    "So a way learned from the peer also goes only to customers. No payer, no passage.",
  );

  const both = reel("ring");
  both.show(
    {},
    "나는 64503 쪽에 값 200 을 적었습니다. 주인 64504 는 두 쪽 모두 처음 값 100 입니다.",
    "I gave the way through 64503 a value of 200. The owner, 64504, left both at 100.",
  );
  both.show(
    { go: true },
    "내 패킷은 값이 큰 64503 쪽으로 나갑니다. 번호가 하나 많아도 그렇습니다.",
    "My packets leave by 64503, which has the bigger value, though that path is longer.",
  );
  both.show(
    { back: true },
    "주인은 내 값을 모릅니다. 두 값이 같으니 번호가 적은 64502 쪽으로 답을 보냅니다.",
    "The owner does not know my values. Its two are equal, so it answers by 64502, the shorter one.",
  );
  both.show(
    { go: true, back: true },
    "가는 길과 오는 길이 다릅니다. 저마다 제 규칙으로 고르니 드문 일이 아닙니다.",
    "The way there and the way back differ. Each side picks by its own rules, so this is common.",
  );

  return [
    { label: say("값을 먼저 본다", "Value first"), frames: money.frames },
    { label: say("누구에게 알리나", "Whom to tell"), frames: tell.frames },
    { label: say("가는 길, 오는 길", "There and back"), frames: both.frames },
  ];
}
