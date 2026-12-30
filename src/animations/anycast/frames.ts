// 같은 주소가 여러 곳에 (NET-021, RFC 4786): 서울과 런던이 같은 주소를 저마다 이웃에게 알린다. 고르는 일은 라우팅 표가 한다.
// 표의 줄, 옮겨 가는 길, 끊기는 연결은 FRR 10.3 의 BGP 로 같은 모양을 만들어 잰 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ADDRESS = "203.0.113.1";
export const BLOCK = "203.0.113.0/24";
/** 두 곳은 번호도 같다 */
export const SITE = 64504;
export type Site = "seoul" | "london";
/** 손님 가의 네트워크와 손님 나의 네트워크 */
export type Net = 64502 | 64505;
export const NETS: readonly Net[] = [64502, 64505];

export interface Way {
  path: readonly number[];
  site: Site;
}

/** 두 곳이 알린 것이 이웃과 이웃의 이웃에게 닿은 뒤의 표. 짧은 길이 앞이다 */
export function tables(announcing: readonly Site[], linked = true): Record<Net, readonly Way[]> {
  const near: Record<Net, Site> = { 64502: "seoul", 64505: "london" };
  const hears = (n: Net) => announcing.includes(near[n]) && (n !== 64502 || linked);
  const build = (n: Net): Way[] => {
    const other = n === 64502 ? 64505 : 64502;
    return [
      ...(hears(n) ? [{ path: [SITE], site: near[n] }] : []),
      ...(hears(other) ? [{ path: [other, SITE], site: near[other] }] : []),
    ];
  };
  return { 64502: build(64502), 64505: build(64505) };
}

export interface AnycastState {
  tables: Record<Net, readonly Way[]>;
  /** 저마다 고른 길을 칠하나 */
  chosen: boolean;
  /** 지금 전하는 소식: 두 곳이 이웃에게, 이웃끼리 */
  news: "sites" | "nets" | null;
  linked: boolean;
  /** 서버 프로그램이 멈춘 곳 */
  dead: Site | null;
  /** 손님이 보낸 것. to 는 닿은 곳, reply 는 돌아온 것 */
  asks: readonly { from: Net; to: Site; reply: "answer" | "reset" | "refused" | null }[];
  /** 손님 가가 열어 둔 연결을 기억하는 곳 */
  open: Site | null;
  done: boolean;
}

export function describe(s: AnycastState): string {
  const list = (n: Net) => s.tables[n].map((w) => w.path.join(" ")).join(" / ") || "none";
  return [
    `64502: ${list(64502)}`,
    `64505: ${list(64505)}`,
    s.chosen ? "chosen" : "",
    s.news ? `news from ${s.news}` : "",
    s.linked ? "" : "seoul link cut",
    s.dead ? `${s.dead} server stopped` : "",
    s.open ? `connection open at ${s.open}` : "",
    ...s.asks.map((a) => `${a.from} to ${a.to}${a.reply ? `, ${a.reply}` : ""}`),
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<AnycastState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const both: readonly Site[] = ["seoul", "london"];
  const run = (start: Partial<AnycastState>) => {
    const frames: Frame<AnycastState>[] = [];
    let s: AnycastState = {
      tables: tables(both),
      chosen: true,
      news: null,
      linked: true,
      dead: null,
      asks: [],
      open: null,
      done: false,
      ...start,
    };
    return {
      frames,
      /** 손님의 물음이 닿는 곳: 표의 첫 줄 */
      to: (n: Net) => s.tables[n][0].site,
      show: (change: Partial<AnycastState>, ko: string, en: string) => {
        s = { ...s, news: null, asks: [], ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const near = run({ tables: { 64502: [], 64505: [] }, chosen: false });
  near.show(
    {},
    `서울과 런던에 서버를 하나씩 두고, 둘 다 ${ADDRESS} 이라는 같은 주소를 줍니다.`,
    `One server in Seoul, one in London, and both get the same address, ${ADDRESS}.`,
  );
  const direct = tables(both);
  near.show(
    { news: "sites", tables: { 64502: [direct[64502][0]], 64505: [direct[64505][0]] } },
    "두 곳이 저마다 이웃 네트워크에 알립니다. 이 주소로 가는 것은 나에게 보내라는 소식입니다.",
    "Each site tells the network next door: send anything for this address to me.",
  );
  near.show(
    { news: "nets", tables: direct },
    "이웃끼리도 전합니다. 하나를 더 거친 길이라 번호가 하나 늘었습니다.",
    "The neighbors pass it on to each other. One network longer, one number longer.",
  );
  near.show(
    { chosen: true },
    "저마다 번호가 적은 길을 고릅니다. 64502 는 서울, 64505 는 런던입니다.",
    "Each picks the path with fewer numbers: Seoul for 64502, London for 64505.",
  );
  near.show(
    {
      asks: [
        { from: 64502, to: near.to(64502), reply: "answer" },
        { from: 64505, to: near.to(64505), reply: "answer" },
      ],
      done: true,
    },
    "두 손님이 같은 주소로 물었는데 답한 곳은 다릅니다. 고른 것은 손님이 아니라 길입니다.",
    "Two customers ask the same address and different places answer. The routes chose, not they.",
  );

  const cut = run({ open: "seoul" });
  cut.show(
    { asks: [{ from: 64502, to: cut.to(64502), reply: "answer" }] },
    "손님 가가 서울의 서버와 TCP 연결을 열어 두었습니다. 이 연결은 서울만 기억합니다.",
    "Customer A has a TCP connection open with Seoul. Only Seoul remembers it.",
  );
  cut.show(
    { linked: false, tables: tables(both, false) },
    "서울로 가는 선이 끊겼습니다. 64502 의 표에는 런던으로 가는 길만 남습니다.",
    "The link to Seoul breaks. Only the path to London is left in 64502's table.",
  );
  cut.show(
    { asks: [{ from: 64502, to: cut.to(64502), reply: "reset" }], open: null },
    "이어서 보낸 조각은 런던에 닿습니다. 런던은 모르는 연결이라 끊으라고(RST) 답합니다.",
    "The next segment lands in London, which has never seen this connection and answers RST.",
  );
  cut.show(
    { asks: [{ from: 64502, to: cut.to(64502), reply: "answer" }], done: true },
    "새로 물으면 런던이 답합니다. 한 번 묻고 답하면 끝나는 일은 끊긴 줄도 모릅니다.",
    "A fresh question gets its answer from London. One question, one answer: nobody notices.",
  );

  const dead = run({ dead: "seoul" });
  dead.show(
    {},
    "이번에는 서울의 서버 프로그램만 멈췄습니다. 라우터는 멀쩡해서 계속 알리고 있습니다.",
    "This time only the server program in Seoul stops. Its router is fine and keeps announcing.",
  );
  dead.show(
    { asks: [{ from: 64502, to: dead.to(64502), reply: "refused" }] },
    "손님 가의 물음은 여전히 서울로 갑니다. 받을 프로그램이 없다는 거절만 돌아옵니다.",
    "Customer A's question still goes to Seoul. No program is there, so only a refusal comes back.",
  );
  dead.show(
    { tables: tables(["london"]) },
    "그래서 서버가 아프면 알리던 것도 거두게 합니다. 서울로 가는 길이 표에서 사라집니다.",
    "So a sick server must also stop the announcement. The path to Seoul leaves the tables.",
  );
  dead.show(
    { asks: [{ from: 64502, to: dead.to(64502), reply: "answer" }], done: true },
    "다시 물으면 런던이 답합니다. 손님 나는 처음부터 끝까지 런던에 묻고 있었습니다.",
    "Asked again, London answers. Customer B was asking London all along.",
  );

  return [
    { label: say("가까운 쪽으로", "Closest one"), frames: near.frames },
    { label: say("선이 끊기면", "Link breaks"), frames: cut.frames },
    { label: say("서버만 멈추면", "Server stops"), frames: dead.frames },
  ];
}
