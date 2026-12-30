// 모두가 같은 지도를 갖는다: 링크 상태 (NET-020, RFC 2328 1.1). 라우터마다 제 둘레만 적은 쪽지를 모두에게 퍼뜨리고,
// 쪽지를 이어 만든 같은 지도 위에서 저마다 가장 싼 길을 셈한다. 비용과 결과는 FRR 10.3 의 OSPF 로 잰 네 대와 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const NAMES = ["A", "B", "C", "D"] as const;
export type Name = (typeof NAMES)[number];
export type Place = Name | "net";

/** 선과 그 비용. 네트워크는 D 에 붙어 있다 */
export const LINKS: readonly { ends: readonly [Name, Place]; cost: number }[] = [
  { ends: ["A", "B"], cost: 10 },
  { ends: ["A", "C"], cost: 1 },
  { ends: ["B", "D"], cost: 1 },
  { ends: ["C", "D"], cost: 3 },
  { ends: ["D", "net"], cost: 1 },
];

/** 끊긴 선이 없을 때 그 라우터에 붙은 선들. 쪽지에 적는 것이 이것이다 */
export const around = (name: Name, broken: readonly string[] = []) =>
  LINKS.filter((l) => l.ends.includes(name) && !broken.includes(l.ends.join(""))).map((l) => ({
    to: (l.ends[0] === name ? l.ends[1] : l.ends[0]) as Place,
    cost: l.cost,
  }));

export interface Reach {
  cost: number;
  /** 바로 앞의 곳 */
  prev: Place | null;
}

/** 쪽지를 이은 지도에서 가장 싼 길. 확정한 차례대로 돌려준다 */
export function shortest(root: Name, broken: readonly string[] = []): [Place, Reach][] {
  const open = new Map<Place, Reach>([[root, { cost: 0, prev: null }]]);
  const done: [Place, Reach][] = [];
  while (open.size) {
    const [at, reach] = [...open].reduce((a, b) => (b[1].cost < a[1].cost ? b : a));
    open.delete(at);
    done.push([at, reach]);
    if (at === "net") continue;
    for (const { to, cost } of around(at, broken)) {
      const next = reach.cost + cost;
      if (done.some(([p]) => p === to) || (open.get(to)?.cost ?? Infinity) <= next) continue;
      open.set(to, { cost: next, prev: at });
    }
  }
  return done;
}

/** root 에서 그곳으로 가는 길. root 부터 적는다 */
export function pathTo(tree: readonly [Place, Reach][], goal: Place): Place[] {
  const path: Place[] = [];
  for (let at: Place | null = goal; at; at = tree.find(([p]) => p === at)?.[1].prev ?? null)
    path.unshift(at);
  return path;
}

export interface MapState {
  view: "notes" | "count" | "break";
  /** 라우터마다 갖고 있는 쪽지. 값은 그 쪽지의 번호(판) */
  notes: Readonly<Record<Name, Readonly<Partial<Record<Name, number>>>>>;
  /** 지금 오가는 쪽지: 누가 쓴 것이 어디서 어디로 */
  sent: readonly { by: Name; from: Name; to: Name; twice?: boolean }[];
  /** 지금 쪽지를 쓰는 라우터 */
  writing: readonly Name[];
  broken: readonly string[];
  /** 셈하는 라우터와 지금까지 확정한 곳 */
  root: Name | null;
  tree: readonly [Place, Reach][];
  /** 진하게 그릴 길 */
  path: readonly Place[];
  /** 쪽지를 모두 이어 온 지도가 되었나 */
  whole: boolean;
}

export function describe(s: MapState): string {
  return [
    NAMES.map(
      (n) =>
        `${n}:${
          NAMES.filter((k) => s.notes[n][k])
            .map((k) => `${k}${s.notes[n][k]}`)
            .join("") || "-"
        }`,
    ).join(" "),
    s.writing.length ? `${s.writing.join(", ")} write` : "",
    s.sent.map((m) => `${m.by}'s note ${m.from} to ${m.to}${m.twice ? " (again)" : ""}`).join(", "),
    s.broken.length ? `broken ${s.broken.join(", ")}` : "",
    s.root ? `${s.root} counts: ${s.tree.map(([p, r]) => `${p} ${r.cost}`).join(", ")}` : "",
    s.path.length ? `path ${s.path.join(" ")}` : "",
    s.whole ? "one map" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

type Notes = Record<Name, Partial<Record<Name, number>>>;
const own = (): Notes => ({ A: { A: 1 }, B: { B: 1 }, C: { C: 1 }, D: { D: 1 } });
const every = (): Notes => {
  const all = { A: 1, B: 1, C: 1, D: 1 };
  return { A: { ...all }, B: { ...all }, C: { ...all }, D: { ...all } };
};

export function scenarios(locale: Locale): Scenario<MapState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const blank = {
    sent: [],
    writing: [],
    broken: [],
    root: null,
    tree: [],
    path: [],
    whole: false,
  };

  const notes: Frame<MapState>[] = [];
  let held: Notes = own();
  const show = (change: Partial<MapState>, ko: string, en: string) =>
    notes.push({
      state: { view: "notes", ...blank, notes: held, ...change },
      caption: say(ko, en),
    });
  const give = (by: Name, to: Name) => {
    held = { ...held, [to]: { ...held[to], [by]: 1 } };
  };
  show(
    { writing: [...NAMES] },
    "라우터마다 제 둘레만 압니다. 붙어 있는 선과 그 비용을 저마다 쪽지에 적습니다.",
    "Each router knows only its own surroundings. It notes down its links and their costs.",
  );
  show(
    { writing: ["D"] },
    "D 의 쪽지를 따라가 봅시다. B 까지 1, C 까지 3, 10.4.0.0/24 까지 1 입니다.",
    "Follow D's note. It says: B at cost 1, C at cost 3, and 10.4.0.0/24 at cost 1.",
  );
  give("D", "B");
  give("D", "C");
  show(
    {
      sent: [
        { by: "D", from: "D", to: "B" },
        { by: "D", from: "D", to: "C" },
      ],
    },
    "D 는 쪽지를 이웃 B 와 C 에게 보냅니다. 둘은 적힌 그대로 갖습니다.",
    "D sends the note to its neighbors B and C. Both keep it exactly as written.",
  );
  give("D", "A");
  show(
    {
      sent: [
        { by: "D", from: "B", to: "A" },
        { by: "D", from: "C", to: "A", twice: true },
      ],
    },
    "B 와 C 는 적힌 것을 고치지 않고 A 에게 넘깁니다. 나중에 온 똑같은 쪽지는 버립니다.",
    "B and C hand it on to A without changing what it says. The second, identical copy is dropped.",
  );
  held = every();
  show(
    {},
    "A, B, C 의 쪽지도 이렇게 퍼집니다. 이제 넷이 모두 쪽지 네 장을 갖고 있습니다.",
    "The notes of A, B and C spread the same way. Now all four routers hold all four notes.",
  );
  show(
    { whole: true },
    "쪽지 네 장을 이으면 온 지도가 됩니다. 넷이 가진 지도는 모두 똑같습니다.",
    "Put the four notes together and you get the whole map. All four routers have the same one.",
  );

  const count: Frame<MapState>[] = [];
  const full = shortest("A");
  const upTo = (n: number, ko: string, en: string, path: readonly Place[] = []) =>
    count.push({
      state: { view: "count", ...blank, notes: every(), root: "A", tree: full.slice(0, n), path },
      caption: say(ko, en),
    });
  upTo(
    1,
    "A 가 제 지도를 놓고 저를 출발점으로 셈합니다. 싼 곳부터 하나씩 확정합니다.",
    "A counts on its own map, starting from itself. It settles the cheapest place first.",
  );
  upTo(
    2,
    "가장 가까운 곳은 비용 1 인 C 입니다. B 로 바로 가는 선은 10 이나 듭니다.",
    "The closest is C, at cost 1. The direct link to B would cost as much as 10.",
  );
  upTo(
    3,
    "C 를 지나면 D 까지 1 + 3 = 4 입니다. 다음으로 싼 곳은 D 입니다.",
    "Through C, D is at 1 + 3 = 4. That makes D the next cheapest.",
  );
  upTo(
    5,
    "D 에서 하나씩 더 가면 B 도, 네트워크도 5 입니다. B 는 돌아가는 쪽이 더 쌉니다.",
    "One step further from D, B and the network are both at 5. For B, the detour is cheaper.",
  );
  upTo(
    5,
    "표에는 첫걸음만 적습니다. 10.4.0.0/24 의 다음 홉은 C 입니다.",
    "Only the first step goes into the table. For 10.4.0.0/24 the next hop is C.",
    pathTo(full, "net"),
  );
  count.push({
    state: {
      view: "count",
      ...blank,
      notes: every(),
      root: "C",
      tree: shortest("C"),
      path: pathTo(shortest("C"), "net"),
    },
    caption: say(
      "C 도 같은 지도로 저를 출발점 삼아 셈합니다. 답이 서로 맞으니 길이 돌지 않습니다.",
      "C counts too, on the same map, starting from itself. The answers agree, so nothing loops.",
    ),
  });

  const cut: Frame<MapState>[] = [];
  const broken = ["CD"];
  let now: Notes = every();
  const change = (state: Partial<MapState>, ko: string, en: string) =>
    cut.push({
      state: { view: "break", ...blank, notes: now, ...state },
      caption: say(ko, en),
    });
  const renew = (by: Name, to: Name) => {
    now = { ...now, [to]: { ...now[to], [by]: 2 } };
  };
  change(
    { path: pathTo(full, "net"), root: "A", tree: full },
    "A 의 패킷은 C 와 D 를 지나 10.4.0.0/24 로 갑니다. 비용은 5 입니다.",
    "A's packets go through C and D to 10.4.0.0/24, at cost 5.",
  );
  renew("C", "C");
  renew("D", "D");
  change(
    { broken, writing: ["C", "D"] },
    "C 와 D 사이가 끊겼습니다. 끊긴 것을 직접 본 둘이 쪽지를 새로 쓰고 번호를 올립니다.",
    "The link between C and D breaks. The two that see it write new notes with a higher number.",
  );
  renew("C", "A");
  renew("D", "B");
  change(
    {
      broken,
      sent: [
        { by: "C", from: "C", to: "A" },
        { by: "D", from: "D", to: "B" },
      ],
    },
    "새 쪽지가 남은 선으로 퍼집니다. 번호가 더 크니 받은 쪽은 옛 쪽지를 버립니다.",
    "The new notes spread over the links that are left. A higher number replaces the old note.",
  );
  renew("C", "B");
  renew("D", "A");
  change(
    {
      broken,
      sent: [
        { by: "D", from: "B", to: "A" },
        { by: "C", from: "A", to: "B" },
      ],
    },
    "A 와 B 도 서로에게 넘깁니다. 이제 A 도 D 가 직접 쓴 새 쪽지를 갖고 있습니다.",
    "A and B pass them to each other. Now A too holds the new note that D wrote itself.",
  );
  renew("D", "C");
  renew("C", "D");
  change(
    {
      broken,
      sent: [
        { by: "D", from: "A", to: "C" },
        { by: "C", from: "B", to: "D" },
      ],
    },
    "A 는 C 에게, B 는 D 에게도 넘깁니다. 넷의 지도가 다시 똑같아졌습니다.",
    "A passes one on to C, and B one to D. All four maps are the same again.",
  );
  const after = shortest("A", broken);
  change(
    { broken, root: "A", tree: after, path: pathTo(after, "net") },
    "A 는 고친 지도로 다시 셈합니다. B 를 지나 10 + 1 + 1 = 12 입니다.",
    "A counts again on the corrected map: through B, 10 + 1 + 1 = 12.",
  );
  change(
    { broken, path: pathTo(after, "net") },
    "거리를 전해 들은 라우터가 없으니 소문도 없습니다. 16 까지 셀 일이 생기지 않습니다.",
    "Nobody was told a distance, so there was no rumor. Counting up to 16 cannot happen.",
  );

  return [
    { label: say("쪽지 퍼뜨리기", "Spreading notes"), frames: notes },
    { label: say("저마다 셈하기", "Each one counts"), frames: count },
    { label: say("선이 끊기면", "When a link breaks"), frames: cut },
  ];
}
