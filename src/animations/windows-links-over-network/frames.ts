// 네트워크 너머의 링크 (OS-025, CASE-768): 공유 폴더 속의 정션은 서버가 풀고, 심볼릭 링크는 적힌 것을 돌려받아 내 컴퓨터가 푼다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Kind = "junction" | "symlink";
export type Machine = "me" | "server";
export type Route = "L2L" | "L2R" | "R2L" | "R2R";

export interface VisitState {
  view: "visit";
  kind: Kind;
  /** 공유 폴더 안 링크의 이름과 거기에 적힌 것 */
  link: string;
  written: string;
  /** 서버 쪽의 대상 폴더 */
  folder: string;
  phase: "ready" | "asked" | "followed" | "returned" | "told" | "worked" | "refused";
  bar: string;
  mine: string;
  note: string | null;
}
export interface RouteState {
  view: "routes";
  route: Route | "all";
  bar: string;
  note: string | null;
}
export type NetLinkState = VisitState | RouteState;

const SHARE = String.raw`\\server\share`;

/** 서버의 공유 폴더 안에 있는 링크를 내 컴퓨터에서 열 때, 누가 풀고 어느 컴퓨터의 무엇이 되나 */
export const resolve = (
  kind: Kind,
  written: string,
): { by: Machine; machine: Machine; path: string } => {
  if (kind === "junction") return { by: "server", machine: "server", path: written };
  if (written.startsWith("\\\\")) return { by: "me", machine: "server", path: written };
  if (/^[A-Z]:\\/i.test(written)) return { by: "me", machine: "me", path: written };
  return { by: "me", machine: "server", path: `${SHARE}\\${written}` };
};

/** 심볼릭 링크를 따라갈지 정하는 네 가지 설정의 처음 값 (fsutil behavior query symlinkevaluation) */
export const DEFAULTS: Record<Route, boolean> = { L2L: true, L2R: true, R2L: false, R2R: false };
export const routeOf = (link: Machine, target: Machine): Route =>
  link === "me" ? (target === "me" ? "L2L" : "L2R") : target === "me" ? "R2L" : "R2R";

export const describe = (s: NetLinkState): string =>
  s.view === "routes"
    ? [s.bar, s.route, s.note ?? "all four"].join(" | ")
    : [s.bar, `${s.link} -> ${s.written}`, s.phase, s.mine, s.note ?? "-"].join(" | ");

export function scenarios(locale: Locale): Scenario<NetLinkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const data = String.raw`C:\data`;
  const visit = (
    base: Pick<VisitState, "kind" | "link" | "written" | "folder">,
    phase: VisitState["phase"],
    mine: string,
    ko: string,
    en: string,
    note: string | null = null,
  ): Frame<NetLinkState> => ({
    state: {
      view: "visit",
      ...base,
      phase,
      mine,
      note,
      bar: phase === "ready" ? `> dir ${SHARE}` : `> type ${SHARE}\\${base.link}\\in.txt`,
    },
    caption: say(ko, en),
  });
  const docs = { kind: "junction", link: "docs", written: data, folder: data } as const;
  const link = { kind: "symlink", link: "link", written: data, folder: data } as const;
  const near = {
    kind: "symlink",
    link: "near",
    written: "v2",
    folder: String.raw`share\v2`,
  } as const;
  const off = say("꺼져 있어 따라가지 않는다", "switched off, so it is not followed");

  const route = (which: Route | "all", ko: string, en: string): Frame<NetLinkState> => ({
    state: {
      view: "routes",
      route: which,
      bar: "> fsutil behavior query symlinkevaluation",
      note:
        which === "all"
          ? null
          : DEFAULTS[which]
            ? say(`${which} 켜짐: 따라간다`, `${which} on: followed`)
            : say(`${which} 꺼짐: 따라가지 않는다`, `${which} off: not followed`),
    },
    caption: say(ko, en),
  });

  return [
    {
      label: say("정션은 서버가 푼다", "The server follows a junction"),
      frames: [
        visit(
          docs,
          "ready",
          say("여는 쪽", "the one opening"),
          String.raw`서버의 공유 폴더에 C:\data 라고 적힌 정션이 있습니다. C:\data 는 두 컴퓨터에 다 있습니다.`,
          String.raw`The shared folder on the server has a junction, docs, that says C:\data. Both computers have a C:\data.`,
        ),
        visit(
          docs,
          "asked",
          say("docs 를 청한다", "asks for docs"),
          "내 컴퓨터에서 docs 안의 파일을 청합니다. 경로는 그대로 서버로 갑니다.",
          "My computer asks for a file inside docs. The path goes to the server as it is.",
        ),
        visit(
          docs,
          "followed",
          say("기다린다", "waits"),
          String.raw`정션은 서버의 윈도우가 풉니다. 서버에서 읽으니 C: 는 서버의 드라이브입니다.`,
          "Windows on the server follows the junction. Read there, C: is the drive of the server.",
        ),
        visit(
          docs,
          "returned",
          say("내용을 받는다", "gets the content"),
          "서버가 제 폴더의 내용을 돌려줍니다. 내 컴퓨터는 링크를 풀 일이 없었습니다.",
          "The server sends back what is in its own folder. My computer never had to follow anything.",
          String.raw`${say("서버의", "opens")} C:\data ${say("가 열린다", "on the server")}`,
        ),
      ],
    },
    {
      label: say("심볼릭 링크는 내가 푼다", "I follow a symbolic link"),
      frames: [
        visit(
          link,
          "asked",
          say("link 를 청한다", "asks for link"),
          String.raw`이번에는 심볼릭 링크입니다. 적힌 것은 똑같이 C:\data 이고, 같은 방법으로 청합니다.`,
          String.raw`This time it is a symbolic link. It says C:\data just the same, and we ask in the same way.`,
        ),
        visit(
          link,
          "told",
          String.raw`${say("받은 글", "was told")} C:\data`,
          "서버는 심볼릭 링크를 따라가지 않습니다. 거기서 멈추고, 적힌 글을 그대로 돌려줍니다.",
          "The server does not follow symbolic links. It stops there and sends back what is written.",
        ),
        visit(
          link,
          "worked",
          say("제 C: 에서 찾는다", "looks on its own C:"),
          "이어서 푸는 것은 내 윈도우입니다. 여기서 읽으면 C: 는 서버가 아니라 내 드라이브입니다.",
          "It is my Windows that goes on from here. Read here, C: is my own drive, not that of the server.",
        ),
        visit(
          link,
          "refused",
          say("따라가지 않는다", "does not follow"),
          "남이 적은 글이 내 폴더를 열게 하는 셈입니다. 윈도우의 처음 값은 이것을 꺼 둡니다.",
          "Someone else's note would be opening my folders. By default, Windows keeps this switched off.",
          off,
        ),
        visit(
          near,
          "worked",
          String.raw`${say("받은 글", "was told")} v2`,
          "상대 경로가 적힌 링크라면 풀어도 같은 서버의 공유 폴더 안입니다.",
          "With a relative path in the link, the result is still inside the same share on the server.",
        ),
        visit(
          near,
          "refused",
          say("따라가지 않는다", "does not follow"),
          "그래도 열리지 않습니다. 서버의 링크가 서버를 가리키는 것도 처음에는 꺼져 있습니다.",
          "It does not open either. A link on a server that points to a server is switched off at first too.",
          off,
        ),
      ],
    },
    {
      label: say("네 갈래의 처음 값", "The four kinds and their defaults"),
      frames: [
        route(
          "L2L",
          "윈도우는 링크가 있는 곳과 대상이 있는 곳으로 네 갈래를 나눕니다. 둘 다 내 컴퓨터면 켜져 있습니다.",
          "Windows sorts links by where the link is and where its target is. Both on my computer: on.",
        ),
        route(
          "L2R",
          "내 컴퓨터의 링크가 서버를 가리키는 것도 켜져 있습니다. 내가 둔 링크를 내가 따라가는 것입니다.",
          "A link on my computer that points to a server is on too. I follow a link that I put there.",
        ),
        route(
          "R2R",
          "서버의 링크가 서버를 가리키면 꺼져 있습니다. 같은 공유 폴더 안이어도 그렇습니다.",
          "A link on a server that points to a server is off, even inside one and the same share.",
        ),
        route(
          "R2L",
          "서버의 링크가 내 컴퓨터를 가리켜도 꺼져 있습니다. 남이 둔 링크가 내 파일을 열게 하는 갈래입니다.",
          "A link on a server that points to my computer is off too. Others could make me open my own files.",
        ),
        route(
          "all",
          "링크가 내 컴퓨터에 있으면 따라가고, 서버에 있으면 따라가지 않는 것이 처음 값입니다.",
          "By default, links on my computer are followed and links on a server are not.",
        ),
      ],
    },
  ];
}
