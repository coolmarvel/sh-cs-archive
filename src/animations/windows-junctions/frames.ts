// 정션 (OS-025, CASE-765): 폴더 자리에 놓고 전체 경로 하나를 적어 둔 표지판.
// 경로를 앞에서부터 짚다가 정션을 만나면, 거기까지를 적힌 경로로 바꾸고 남은 것을 붙여 처음부터 다시 짚는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Rewriting } from "./rewrite";
import { SEP, rename, split, walk, type Tree } from "./walk";

export interface PathState extends Rewriting {
  view: "path";
  bar: string;
  /** 정션 자신의 명단. 보이지 않으면 null */
  list: string | null;
}
export interface MoveState {
  view: "move";
  bar: string;
  tree: Tree;
  /** 방금 바뀐 것의 경로 */
  hot: string | null;
  tried: string | null;
  note: string | null;
}
export type JunctionState = PathState | MoveState;

export const OLD = String.raw`C:\lab\work`;
export const NEW = String.raw`C:\lab\moved`;
/** 이 볼륨에 하나뿐인 정션 */
export const linkOf = (tree: Tree): { path: string; to: string } => {
  for (const [path, node] of Object.entries(tree))
    if (node.kind === "junction") return { path, to: node.to };
  throw new Error("정션이 없다");
};
/** 연 파일이 누구의 것이었나. 열지 못했으면 none */
export const outcome = ({ tree, tried }: MoveState): "mine" | "other" | "none" | null => {
  if (tried === null) return null;
  const { end } = walk(tree, tried);
  return end?.kind === "file" ? end.owner : "none";
};

export const describe = (s: JunctionState): string => {
  if (s.view === "path")
    return [
      s.phase,
      s.asked,
      `${s.at}: ${s.to}`,
      ...(s.changed ? [s.changed] : []),
      ...(s.list ? [s.list] : []),
    ].join(" | ");
  const items = Object.entries(s.tree).map(
    ([path, node]) =>
      path + ("to" in node ? ` = ${node.to}` : node.kind === "file" ? ` ${node.owner}` : ""),
  );
  return [s.bar, ...items, `${s.tried ?? "nothing"}: ${outcome(s) ?? "not opened"}`].join(" | ");
};

const p = String.raw;
const SHORT: Tree = {
  [p`C:\lab`]: { kind: "folder" },
  [p`C:\lab\short`]: { kind: "junction", to: p`C:\data\docs` },
  [p`C:\data`]: { kind: "folder" },
  [p`C:\data\docs`]: { kind: "folder" },
  [p`C:\data\docs\in.txt`]: { kind: "file", owner: "mine" },
};
const LEGACY = p`C:\Documents and Settings`;
const USERS: Tree = {
  [LEGACY]: { kind: "junction", to: p`C:\Users` },
  [p`C:\Users`]: { kind: "folder" },
  [p`C:\Users\Public`]: { kind: "folder" },
  [p`C:\Users\Public\a.txt`]: { kind: "file", owner: "mine" },
};

export function scenarios(locale: Locale): Scenario<JunctionState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  /** 한 볼륨에서 경로 하나를 따라가는 장면. 바꾼 경로는 셈해서 얻는다 */
  const along =
    (tree: Tree, full: string, list: string | null) =>
    (
      phase: PathState["phase"],
      asked: string | null,
      command: string,
      ko: string,
      en: string,
      note: string | null = null,
    ): Frame<JunctionState> => {
      const link = linkOf(tree);
      const paths = asked ? walk(tree, asked).paths : [];
      return {
        state: {
          view: "path",
          bar: `> ${command}`,
          full,
          at: split(link.path).length - 1,
          to: link.to,
          list,
          phase,
          asked: asked ?? link.path,
          changed: phase === "change" || phase === "open" ? paths[paths.length - 1] : null,
          note,
        },
        caption: say(ko, en),
      };
    };
  const folder = (
    tree: Tree,
    bar: string,
    { hot = null, tried = null }: { hot?: string | null; tried?: string | null },
    ko: string,
    en: string,
    note: string | null = null,
  ): Frame<JunctionState> => ({
    state: {
      view: "move",
      tree,
      bar: `> ${bar}`,
      hot,
      tried,
      note,
    },
    caption: say(ko, en),
  });

  const IN = p`C:\lab\short\in.txt`;
  const short = along(SHORT, IN, null);
  const OLD_FILE = `${LEGACY}${SEP}Public${SEP}a.txt`;
  const legacy = along(USERS, OLD_FILE, "Everyone:(DENY)(S,RD)");

  const made: Tree = {
    [p`C:\lab`]: { kind: "folder" },
    [OLD]: { kind: "folder" },
    [`${OLD}${SEP}data`]: { kind: "folder" },
    [`${OLD}${SEP}data${SEP}in.txt`]: { kind: "file", owner: "mine" },
    [`${OLD}${SEP}link`]: { kind: "junction", to: `${OLD}${SEP}data` },
  };
  const moved = rename(made, OLD, NEW);
  const again: Tree = {
    ...moved,
    [OLD]: { kind: "folder" },
    [`${OLD}${SEP}data`]: { kind: "folder" },
    [`${OLD}${SEP}data${SEP}in.txt`]: { kind: "file", owner: "other" },
  };
  const LINK = `${NEW}${SEP}link`;
  const fixed: Tree = { ...again, [LINK]: { kind: "junction", to: `${NEW}${SEP}data` } };
  const through = `${LINK}${SEP}in.txt`;

  return [
    {
      label: say("경로가 바뀌는 길", "How the path changes"),
      frames: [
        short(
          "made",
          null,
          p`mklink /j C:\lab\short C:\data\docs`,
          "정션 short 를 만듭니다. 폴더처럼 보이지만 속에는 경로 하나만 적혀 있습니다.",
          "A junction named short is made. It looks like a folder, but all it holds is one path.",
        ),
        short(
          "walk",
          IN,
          `type ${IN}`,
          "in.txt 를 엽니다. 윈도우는 경로를 앞에서부터 한 칸씩 짚어 갑니다.",
          "Now in.txt is opened. Windows goes through the path part by part, from the front.",
        ),
        short(
          "read",
          IN,
          `type ${IN}`,
          "short 에서 멈춥니다. 보통 폴더가 아니라 표지판이라, 적힌 경로를 읽습니다.",
          "It stops at short. This is not a plain folder but a signpost, so its path is read.",
        ),
        short(
          "change",
          IN,
          `type ${IN}`,
          "짚어 온 앞부분을 적힌 경로로 바꾸고, 남은 in.txt 를 그 뒤에 붙입니다.",
          "The part walked so far is replaced by that path, and the rest, in.txt, goes behind it.",
        ),
        short(
          "open",
          IN,
          `type ${IN}`,
          "바꾼 경로를 처음부터 다시 짚어 엽니다. 프로그램에는 청한 경로가 열린 것으로 보입니다.",
          "The new path is walked from the start and the file opens. The program sees the path it asked for.",
          say("열린다", "opens"),
        ),
      ],
    },
    {
      label: say("폴더째 옮기면", "Moving the whole folder"),
      frames: [
        folder(
          made,
          p`mklink /j work\link work\data`,
          { hot: `${OLD}${SEP}link` },
          "work 안에 data 로 가는 정션을 만듭니다. 짧게 쳐도 적히는 것은 전체 경로입니다.",
          "A junction to data is made inside work. Even if you type it short, the full path is stored.",
        ),
        folder(
          moved,
          "move work moved",
          { hot: LINK },
          "폴더째 이름을 바꿉니다. 정션도 따라왔지만 적힌 경로는 옛 자리 그대로입니다.",
          "The whole folder is renamed. The junction came along, but its path still names the old place.",
        ),
        folder(
          moved,
          p`type moved\link\in.txt`,
          { tried: through },
          "바로 옆에 data 가 있어도 보지 않습니다. 옛 자리에는 이제 아무것도 없습니다.",
          "Never mind the data right next to it: the junction leads to the old place, and nothing is there.",
          say("지정된 경로를 찾을 수 없습니다.", "The system cannot find the path specified."),
        ),
        folder(
          again,
          p`type moved\link\in.txt`,
          { hot: `${OLD}${SEP}data`, tried: through },
          "누가 옛 자리에 같은 이름의 폴더를 만들었습니다. 이번에는 열리는데, 남의 파일입니다.",
          "Someone has made a folder with the old name. Now a file does open, but it is not yours.",
          say("남의 파일이 열렸다", "someone else's file opened"),
        ),
        folder(
          fixed,
          p`rd moved\link & mklink /j moved\link moved\data`,
          { hot: LINK, tried: through },
          "정션을 지우고 지금 자리에서 다시 만듭니다. 이제 옆의 data 로 갑니다.",
          "The junction is deleted and made again at the new place. Now it leads to the data next to it.",
          say("내 파일이 열린다", "your own file opens"),
        ),
      ],
    },
    {
      label: say("옛 이름을 위한 정션", "A junction for an old name"),
      frames: [
        legacy(
          "made",
          null,
          `dir /al C:${SEP}`,
          "윈도우가 만들어 둔 정션입니다. 사용자 폴더의 옛 이름이 지금의 C:\\Users 를 가리킵니다.",
          "Windows made this one itself. The old name of the user folder points to today's C:\\Users.",
        ),
        legacy(
          "read",
          OLD_FILE,
          `type "${OLD_FILE}"`,
          "옛 경로만 아는 프로그램이 파일을 엽니다. 정션을 만나 적힌 경로를 읽습니다.",
          "A program that only knows the old path opens a file. It meets the junction and its path is read.",
        ),
        legacy(
          "open",
          OLD_FILE,
          `type "${OLD_FILE}"`,
          "앞부분이 C:\\Users 로 바뀌어, 지금 자리의 파일이 열립니다.",
          "The front turns into C:\\Users, and the file at today's place opens.",
          say("열린다", "opens"),
        ),
        legacy(
          "refused",
          LEGACY,
          `dir "${LEGACY}"`,
          "그런데 목록을 보려고 하면 없다고만 합니다. 정션 자신의 명단이 모두에게 막아 두었습니다.",
          "Yet its listing comes back as not found. The junction's own list denies listing to everyone.",
          say("파일을 찾을 수 없습니다.", "File Not Found"),
        ),
        legacy(
          "open",
          `${LEGACY}${SEP}Public`,
          `dir "${LEGACY}${SEP}Public"`,
          "한 칸 더 들어간 경로면 목록이 보입니다. 지나가기만 할 때는 그 명단에 걸리지 않습니다.",
          "One folder further in, the listing shows. Just passing through, you are not stopped by that list.",
          say("목록이 보인다", "the listing shows"),
        ),
      ],
    },
  ];
}
