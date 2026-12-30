// URL 의 조각 (NET-018, CASE-716). 조각은 parts.ts 가 자르고 채운다. 주소 203.0.113.10 은 예시용으로 비워 둔 주소다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { FILL, PARTS, cut, join, workBetween, type Part, type Pieces, type Work } from "./parts";

export const ADDRESS = "203.0.113.10";
/** 바꾼 호스트의 주소 */
export const OTHER = "203.0.113.20";
export const FULL = "https://www.example.com:443/memo/list?q=tree&page=2#top";
export const TYPED = "Example.com";
export const OPEN = "https://www.example.com/memo/list?page=2#top";
/** 열린 페이지에서 하나씩 바꿔 보는 URL */
export const CHANGED = {
  fragment: OPEN.replace("#top", "#end"),
  query: OPEN.replace("page=2", "page=3"),
  host: OPEN.replace("www.", "blog."),
} as const;

export interface UrlState {
  pieces: Pieces;
  /** 뜻을 이미 말한 조각: 색을 켠다 */
  told: readonly Part[];
  /** 이번에 보는 조각: 흰 테 */
  lit: readonly Part[];
  /** 주소창에 친 글자. 있으면 조각 위에 적는다 */
  typed: string | null;
  /** 선 위의 말 */
  talk: { on: "dns" | "web"; text: string; back?: boolean; part: Part | "page" } | null;
  /** 웹 서버와 이어져 있나 */
  open: boolean;
  /** 이미 열린 페이지에서 조각을 바꿔 보는 중인가 */
  swap: boolean;
  /** 마지막 표: 바꾼 조각과 다시 할 일 */
  table: readonly { part: keyof typeof CHANGED; work: Work }[] | null;
}

export function describe(s: UrlState): string {
  return [
    ...(s.typed ? [`typed ${s.typed}`] : []),
    join(s.pieces),
    ...(s.lit.length ? [`now ${s.lit.join(" ")}`] : []),
    ...(s.talk ? [`${s.talk.on} ${s.talk.back ? "answers" : "gets"} ${s.talk.text}`] : []),
    s.open ? "connected" : "not connected",
    ...(s.table
      ? s.table.map(
          ({ part, work }) =>
            `${part}: ${
              Object.entries(work)
                .filter(([, on]) => on)
                .map(([name]) => name)
                .join(" ") || "nothing"
            }`,
        )
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<UrlState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(first: Partial<UrlState>) {
    const frames: Frame<UrlState>[] = [];
    let now: UrlState = {
      pieces: cut(FULL),
      told: [],
      lit: [],
      typed: null,
      talk: null,
      open: false,
      swap: false,
      table: null,
      ...first,
    };
    return {
      frames,
      get now() {
        return now;
      },
      show: (next: Partial<UrlState>, ko: string, en: string) => {
        now = { ...now, lit: [], talk: null, ...next };
        frames.push({ state: now, caption: say(ko, en) });
      },
    };
  }

  const where = story({});
  const { host, port, path, query } = where.now.pieces;
  const tell = (...lit: Part[]) => ({ lit, told: [...where.now.told, ...lit] });
  where.show(
    {},
    "URL 은 한 줄이지만 조각이 여섯입니다. 조각마다 쓰는 곳이 다릅니다.",
    "A URL is one line but six pieces, and each piece is used in a different place.",
  );
  where.show(
    tell("scheme"),
    "맨 앞은 스킴, 말하는 방법입니다. https 는 암호화해서 HTTP 로 말하라는 뜻입니다.",
    "First comes the scheme: how to talk. https means HTTP inside an encrypted connection.",
  );
  where.show(
    { ...tell("host"), talk: { on: "dns", text: host, part: "host" } },
    "호스트는 찾아갈 컴퓨터의 이름입니다. 이름만으로는 갈 수 없어 DNS 에 주소를 묻습니다.",
    "The host is the computer's name. A name is not enough to get there, so the browser asks DNS.",
  );
  where.show(
    { talk: { on: "dns", text: ADDRESS, back: true, part: "host" } },
    "DNS 가 주소를 알려 줍니다. 이제 어느 컴퓨터로 갈지 압니다. 주소는 예시입니다.",
    "DNS answers with an address, so the browser knows which computer. The address is an example.",
  );
  where.show(
    { ...tell("port"), open: true, talk: { on: "web", text: ADDRESS + port, part: "port" } },
    "포트는 그 컴퓨터에서 두드릴 문의 번호입니다. 주소와 443 을 합쳐 연결을 맺습니다.",
    "The port is the door to knock on at that computer. Address plus 443 makes the connection.",
  );
  where.show(
    { ...tell("path", "query"), talk: { on: "web", text: path + query, part: "path" } },
    "요청 줄에는 경로와 쿼리만 이어서 적습니다. 서버는 이것을 보고 무엇을 줄지 고릅니다.",
    "The request line carries just the path and the query. The server uses them to pick what to send.",
  );
  where.show(
    {
      ...tell("fragment"),
      talk: { on: "web", text: say("페이지", "page"), back: true, part: "page" },
    },
    "페이지가 왔습니다. # 뒤는 보낸 적이 없습니다. 브라우저가 top 자리를 찾아 보여 줍니다.",
    "The page is here. What follows # was never sent: the browser itself finds the spot named top.",
  );
  where.show(
    {},
    "앞의 셋은 어디로 어떻게 갈지, 다음 둘은 무엇을 달라고 할지, # 뒤는 받은 뒤 볼 자리입니다.",
    "The first three say where and how, the next two say what, and # says where to look afterwards.",
  );

  const fill = story({ pieces: cut(TYPED), typed: TYPED });
  fill.show(
    {},
    "주소창에 이만큼만 쳐도 페이지가 열립니다. 빈 조각을 브라우저가 채우기 때문입니다.",
    "This is all you type, and the page still opens. The browser fills in the empty pieces.",
  );
  const WHY: Record<string, [string, string]> = {
    host: [
      "호스트는 대문자와 소문자를 가리지 않습니다. 그래서 모두 소문자로 맞춥니다.",
      "A host reads the same in capitals or small letters, so it is all put in small letters.",
    ],
    scheme: [
      "스킴이 없으면 브라우저가 정합니다. 요즘 크롬은 https 를 먼저 해 봅니다.",
      "With no scheme, the browser decides. Chrome now tries https first.",
    ],
    port: [
      "포트가 없으면 스킴의 기본값을 씁니다. https 는 443, http 는 80 입니다.",
      "With no port, the scheme's default is used: 443 for https and 80 for http.",
    ],
    path: [
      "경로가 비면 / 하나로 봅니다. 요청 줄에는 경로가 꼭 있어야 합니다.",
      "An empty path counts as a single /. The request line has to have some path.",
    ],
  };
  for (const { part, fill: value } of FILL)
    fill.show(
      { pieces: { ...fill.now.pieces, [part]: value(fill.now.pieces) }, lit: [part] },
      ...WHY[part],
    );
  fill.show(
    { lit: PARTS.filter((part) => !fill.now.pieces[part]) },
    "쿼리와 프래그먼트는 없어도 됩니다. 빈 채로 둡니다.",
    "The query and the fragment may be missing. They stay empty.",
  );
  fill.show(
    { told: PARTS.filter((part) => fill.now.pieces[part]) },
    "친 글자와 완성된 URL 은 같은 곳입니다. 기본 포트는 안 적어도 같아 주소창에 안 보입니다.",
    "What you typed and the full URL lead to the same place. A default port adds nothing, so it stays hidden.",
  );

  const swap = story({
    pieces: cut(OPEN),
    swap: true,
    open: true,
  });
  swap.show(
    {},
    "이미 열린 페이지입니다. 서버와 연결도 되어 있습니다. 조각을 하나씩 바꿔 봅니다.",
    "This page is already open and connected. Let's change one piece at a time.",
  );
  swap.show(
    { pieces: cut(CHANGED.fragment), lit: ["fragment"] },
    "# 뒤만 바꾸면 아무것도 보내지 않습니다. 이미 받은 페이지 안에서 자리만 옮깁니다.",
    "Change only what follows # and nothing is sent. The browser just moves within the page.",
  );
  const next = cut(CHANGED.query);
  swap.show(
    {
      pieces: next,
      lit: ["query"],
      talk: { on: "web", text: next.path + next.query, part: "query" },
    },
    "쿼리나 경로를 바꾸면 요청을 새로 보냅니다. 연결은 열린 것을 그대로 씁니다.",
    "Change the query or the path and a new request goes out, on the connection already open.",
  );
  const other = cut(CHANGED.host);
  swap.show(
    {
      pieces: other,
      lit: ["host"],
      open: false,
      talk: { on: "dns", text: other.host, part: "host" },
    },
    "호스트를 바꾸면 다른 컴퓨터일 수 있습니다. 이름부터 다시 묻습니다.",
    "Change the host and it may be another computer, so the name has to be looked up again.",
  );
  swap.show(
    { lit: ["host"], open: true, talk: { on: "web", text: `${OTHER}:443`, part: "port" } },
    "받은 주소로 새로 연결합니다. 요청은 그다음입니다. 처음 온 곳과 똑같습니다.",
    "Then a new connection to the address it got, and only then the request, as on a first visit.",
  );
  swap.show(
    {
      pieces: cut(OPEN),
      table: (["fragment", "query", "host"] as const).map((part) => ({
        part,
        work: workBetween(cut(OPEN), cut(CHANGED[part])),
      })),
    },
    "뒤쪽만 바꾸는 링크일수록 다시 할 일이 적습니다. 앞쪽이 바뀌면 연결부터 새로 맺습니다.",
    "The later the piece a link changes, the less there is to redo. An early one costs a connection.",
  );

  return [
    { label: say("조각마다 갈 곳", "Where each goes"), frames: where.frames },
    { label: say("안 적은 조각", "Pieces left out"), frames: fill.frames },
    { label: say("하나만 바꾸면", "Changing one"), frames: swap.frames },
  ];
}
