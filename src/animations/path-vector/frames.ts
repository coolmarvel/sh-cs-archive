// 네트워크 사이의 길: 경로 벡터 (NET-020, RFC 4271 9.1.2). 소식에 지나온 네트워크의 번호를 모두 적고, 제 번호가 보이면 버린다.
// 고른 길, 버린 소식, 끊긴 뒤의 길은 FRR 10.3 의 BGP 로 잰 다섯 네트워크와 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ME = 64501;
export const OWNER = 64504;
export type Asn = 64501 | 64502 | 64503 | 64504 | 64505;
export type Path = readonly Asn[];

/** 이웃한 네트워크들 */
export const LINKS: readonly (readonly [Asn, Asn])[] = [
  [64501, 64502],
  [64502, 64504],
  [64501, 64503],
  [64503, 64505],
  [64505, 64504],
];

/** 전할 때는 앞에 제 번호를 붙인다 */
export const pass = (from: Asn, path: Path): Path => [from, ...path];
/** 제 번호가 들어 있으면 저를 거쳐 온 소식이다 */
export const loops = (at: Asn, path: Path) => path.includes(at);
/** 번호가 적은 길. 같으면 먼저 들은 길 */
export const shortest = (paths: readonly Path[]): Path | undefined =>
  paths.reduce<Path | undefined>((a, b) => (a && a.length <= b.length ? a : b), undefined);

export interface Message {
  from: Asn;
  to: Asn;
  /** null 이면 그 길이 없어졌다는 소식 */
  path: Path | null;
  refused?: boolean;
}

export interface PathState {
  view: "map" | "inside";
  /** 네트워크마다 들은 길. 첫 번호가 알려 준 이웃이다 */
  heard: Readonly<Partial<Record<Asn, readonly Path[]>>>;
  sent: readonly Message[];
  cut: boolean;
  /** 패킷이 지나는 네트워크들. 떠나는 곳부터 */
  packet: Path;
  /** 안쪽을 볼 때: 무엇을 세고 있나 */
  count?: "numbers" | "upper" | "lower" | "all";
}

export function describe(s: PathState): string {
  if (s.view === "inside") return `inside, counting ${s.count ?? "nothing"}`;
  const heard = Object.entries(s.heard);
  return [
    heard.length ? "" : "nobody but 64504 knows the way",
    ...heard.map(([n, paths]) => `${n}: ${paths.map((p) => p.join(" ")).join(" / ")}`),
    ...s.sent.map(
      (m) =>
        `${m.from} to ${m.to}: ${m.path?.join(" ") ?? "withdrawn"}${m.refused ? " (refused)" : ""}`,
    ),
    s.cut ? "64502-64504 cut" : "",
    s.packet.length ? `packet ${s.packet.join(" ")}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<PathState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const player = (start: PathState["heard"]) => {
    const frames: Frame<PathState>[] = [];
    let heard = start;
    let cut = false;
    return {
      frames,
      cut: () => {
        cut = true;
      },
      learn: (at: Asn, path: Path) => {
        heard = { ...heard, [at]: [...(heard[at] ?? []), path] };
      },
      forget: (at: Asn, via: Asn) => {
        heard = { ...heard, [at]: (heard[at] ?? []).filter((p) => p[0] !== via) };
      },
      best: (at: Asn) => shortest(heard[at] ?? []) ?? [],
      show: (change: Partial<PathState>, ko: string, en: string) =>
        frames.push({
          state: { view: "map", heard, sent: [], cut, packet: [], ...change },
          caption: say(ko, en),
        }),
    };
  };

  const pile = player({});
  const tell = (p: typeof pile, from: Asn, to: Asn): Message => {
    const path = pass(from, from === OWNER ? [] : p.best(from));
    const refused = loops(to, path);
    if (!refused) p.learn(to, path);
    return { from, to, path, refused };
  };
  pile.show(
    {},
    "203.0.113.0/24 는 64504 의 네트워크입니다. 나머지는 가는 길을 아직 모릅니다.",
    "203.0.113.0/24 belongs to 64504. The others do not know the way yet.",
  );
  pile.show(
    { sent: [tell(pile, OWNER, 64502), tell(pile, OWNER, 64505)] },
    "주인 64504 가 두 이웃에게 알립니다. 소식에는 제 번호를 적습니다.",
    "The owner, 64504, tells its two neighbors. It writes its own number on the news.",
  );
  pile.show(
    { sent: [tell(pile, 64502, ME)] },
    "64502 가 나에게 전하면서 앞에 제 번호를 붙입니다. 이제 번호가 둘입니다.",
    "64502 passes it to me and puts its own number in front. Now there are two numbers.",
  );
  pile.show(
    { sent: [tell(pile, 64505, 64503)] },
    "다른 쪽도 같습니다. 64505 가 제 번호를 붙여 64503 에게 전합니다.",
    "The other side does the same. 64505 adds its number and tells 64503.",
  );
  pile.show(
    { sent: [tell(pile, 64503, ME)] },
    "64503 도 제 번호를 붙여 나에게 전합니다. 이 길에는 번호가 셋입니다.",
    "64503 adds its number too and tells me. This path has three numbers.",
  );
  pile.show(
    {},
    "나는 둘 다 적어 두고 번호가 적은 길을 씁니다. 64502 쪽입니다.",
    "I keep both and use the one with fewer numbers: the way through 64502.",
  );
  pile.show(
    { packet: pass(ME, pile.best(ME)) },
    "패킷은 소식이 온 길을 거꾸로 갑니다. 적힌 차례대로 64502, 64504 입니다.",
    "Packets go back the way the news came, in the order written: 64502, then 64504.",
  );

  const mine = player(pile.frames[pile.frames.length - 1].state.heard);
  mine.show(
    {},
    "나는 64502 쪽 길을 쓰고 있습니다. 고른 길은 이웃에게 다시 알립니다.",
    "I am using the way through 64502. A path I choose is told on to my neighbors.",
  );
  mine.show(
    { sent: [tell(mine, ME, 64502)] },
    "64502 는 받은 길에서 제 번호를 봅니다. 저를 거쳐 온 소식이니 버립니다.",
    "64502 finds its own number in the path. The news came through itself, so it is dropped.",
  );
  mine.cut();
  mine.forget(64502, OWNER);
  mine.show(
    {},
    "64502 와 주인 사이가 끊깁니다. 버려 둔 덕분에 64502 는 헛된 길에 속지 않습니다.",
    "64502 loses its link to the owner. Having dropped that news, it has no false way to believe.",
  );
  mine.forget(ME, 64502);
  mine.show(
    { sent: [{ from: 64502, to: ME, path: null }] },
    "64502 는 그 길이 없어졌다고 알립니다. 나는 적어 둔 64503 쪽 길로 바꿉니다.",
    "64502 says that the path is gone. I switch to the way through 64503 that I had kept.",
  );
  mine.show(
    { sent: [tell(mine, ME, 64502)] },
    "바뀐 길을 64502 에게 알립니다. 이번에는 64502 가 없으니 받아들입니다.",
    "I tell 64502 the new path. This time 64502 is not in it, so the path is accepted.",
  );
  mine.show(
    { packet: pass(64502, mine.best(64502)) },
    "64502 의 패킷은 나를 거쳐 돌아갑니다. 지나온 번호가 다 적혀 있어 맴돌지 않습니다.",
    "Packets from 64502 go around through me. With every number written down, nothing circles.",
  );

  const inside: Frame<PathState>[] = [];
  const look = (count: PathState["count"], ko: string, en: string) =>
    inside.push({
      state: { view: "inside", heard: {}, sent: [], cut: false, packet: [], count },
      caption: say(ko, en),
    });
  look(
    undefined,
    "번호 하나는 회사나 통신사 하나의 네트워크입니다. 안에는 라우터가 여럿일 수 있습니다.",
    "One number stands for the network of one company or carrier. It may hold many routers.",
  );
  look(
    "numbers",
    "위쪽 길에는 번호가 둘, 아래쪽 길에는 셋 적혀 옵니다. 나는 위쪽을 씁니다.",
    "The upper path arrives with two numbers, the lower one with three. I use the upper one.",
  );
  look(
    "upper",
    "그런데 위쪽으로 간 패킷은 64502 안에서만 라우터 넷을 지납니다.",
    "Yet a packet on the upper way passes four routers inside 64502 alone.",
  );
  look(
    "lower",
    "번호가 하나 더 많은 아래쪽은 사이의 라우터가 둘뿐입니다.",
    "The lower way has one more number, but only two routers in between.",
  );
  look(
    "all",
    "번호 수는 지나는 네트워크의 수입니다. 안에 라우터가 몇 대인지는 적혀 오지 않습니다.",
    "Counting numbers counts networks. How many routers are inside is not written in the news.",
  );

  return [
    { label: say("번호가 쌓인다", "Numbers pile up"), frames: pile.frames },
    { label: say("내 번호가 보이면", "Seeing yourself"), frames: mine.frames },
    { label: say("번호와 라우터 수", "Numbers, routers"), frames: inside },
  ];
}
