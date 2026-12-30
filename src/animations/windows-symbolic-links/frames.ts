// 윈도우의 심볼릭 링크 (OS-025, CASE-766): 상대 경로도 적을 수 있는 대신, 만들 때 특권을 묻는다.
// 경로를 짚고 고쳐 쓰는 셈은 정션 레슨의 walk 를 함께 쓴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Rewriting } from "../windows-junctions/rewrite";
import { SEP, rename, split, walk, type Tree } from "../windows-junctions/walk";

export interface PathState extends Rewriting {
  view: "path";
  bar: string;
}
export type Name = "j" | "s";
export interface PairState {
  view: "pair";
  bar: string;
  /** 명령이 아니라 사람이 하는 일이다 */
  plain: boolean;
  tree: Tree;
  /** 따라가 보는 링크. 아직이면 null */
  tried: Name | null;
  note: string | null;
}
export interface RightState {
  view: "right";
  bar: string;
  admin: boolean;
  developer: boolean;
  /** 폴더에 있는 이름들과 만들려는 이름 */
  names: readonly string[];
  wants: string | null;
  /** 특권을 묻지 않음, 묻는 중, 표에 없음, 표에 있음, 개발자 모드라 넘어감 */
  asks: "none" | "asking" | "no" | "yes" | "waived";
  note: string | null;
}
export type SymlinkState = PathState | PairState | RightState;

const p = String.raw;
export const LAB = p`C:\lab`;
export const WORK = p`C:\lab\work`;
export const PRIVILEGE = "SeCreateSymbolicLinkPrivilege";
/** 보통 창의 표에 적힌 특권은 이 다섯이 전부였다 (윈도우 10 22H2) */
export const STANDARD = [
  "SeShutdownPrivilege",
  "SeChangeNotifyPrivilege",
  "SeUndockPrivilege",
  "SeIncreaseWorkingSetPrivilege",
  "SeTimeZonePrivilege",
] as const;
/** 관리자 창의 표에는 스무 개 넘게 더 있다. 이 레슨에 필요한 것과 앞에서 본 것만 적는다 */
export const ELEVATED = [
  "SeShutdownPrivilege",
  "SeChangeNotifyPrivilege",
  "SeBackupPrivilege",
  "SeTakeOwnershipPrivilege",
  PRIVILEGE,
] as const;
/** 심볼릭 링크를 만들 수 있나. 하드 링크와 정션에는 묻지 않는다 */
export const allowed = ({ admin, developer }: Pick<RightState, "admin" | "developer">): boolean =>
  (admin ? ELEVATED : STANDARD).some((name) => name === PRIVILEGE) || developer;

/** 링크 j 와 s 가 놓인 폴더 */
export const homeOf = (tree: Tree, name: Name): string => {
  const path = Object.keys(tree).find((one) => split(one).length === 4 && one.endsWith(SEP + name));
  if (!path) throw new Error(`${name} 가 없다`);
  return split(path).slice(0, -1).join(SEP);
};
/** 링크 하나를 따라 in.txt 를 연 결과: 짚은 마지막 경로와 열렸는지 */
export const follow = (tree: Tree, name: Name): { path: string; opens: boolean } => {
  const { paths, end } = walk(tree, [homeOf(tree, name), name, "in.txt"].join(SEP));
  return { path: paths[paths.length - 1], opens: end !== null };
};

export const describe = (s: SymlinkState): string => {
  if (s.view === "path")
    return [s.bar, s.phase, s.asked, s.to, ...(s.changed ? [s.changed] : [])].join(" | ");
  if (s.view === "pair") {
    const links = (["j", "s"] as const).map((name) => {
      const { path, opens } = follow(s.tree, name);
      return `${homeOf(s.tree, name)}${SEP}${name}: ${path} ${opens ? "opens" : "not found"}`;
    });
    return [s.bar, ...links, `tried ${s.tried ?? "nothing"}`].join(" | ");
  }
  return [
    s.bar,
    s.admin ? "administrator" : "standard",
    ...(s.developer ? ["developer mode"] : []),
    s.names.join(" "),
    s.asks,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<SymlinkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const LINK = `${WORK}${SEP}link`;
  const IN = `${LINK}${SEP}in.txt`;
  const missing = say(
    "지정된 경로를 찾을 수 없습니다.",
    "The system cannot find the path specified.",
  );
  const base: Tree = {
    [LAB]: { kind: "folder" },
    [`${LAB}${SEP}data`]: { kind: "folder" },
    [`${LAB}${SEP}data${SEP}in.txt`]: { kind: "file", owner: "mine" },
    [WORK]: { kind: "folder" },
  };
  const from = (
    to: string,
    phase: PathState["phase"],
    command: string,
    ko: string,
    en: string,
    note: string | null = null,
  ): Frame<SymlinkState> => {
    const tree: Tree = { ...base, [LINK]: { kind: "symlink", to } };
    const { paths, missing: gone } = walk(tree, IN);
    const changed = phase === "made" || phase === "read" ? null : paths[paths.length - 1];
    return {
      state: {
        view: "path",
        bar: `${LAB}> ${command}`,
        full: IN,
        asked: phase === "made" ? LINK : IN,
        at: split(LINK).length - 1,
        to,
        changed,
        phase,
        lost: phase === "lost" && gone ? split(gone).length - 1 : undefined,
        note,
      },
      caption: say(ko, en),
    };
  };

  const start: Tree = {
    [LAB]: { kind: "folder" },
    [WORK]: { kind: "folder" },
    [`${WORK}${SEP}data`]: { kind: "folder" },
    [`${WORK}${SEP}data${SEP}in.txt`]: { kind: "file", owner: "mine" },
    [`${WORK}${SEP}j`]: { kind: "junction", to: `${WORK}${SEP}data` },
    [`${WORK}${SEP}s`]: { kind: "symlink", to: "data" },
  };
  const moved = rename(start, WORK, p`C:\lab\moved`);
  const apart: Tree = rename(
    rename(
      { ...start, [p`C:\lab\other`]: { kind: "folder" } },
      p`C:\lab\work\j`,
      p`C:\lab\other\j`,
    ),
    p`C:\lab\work\s`,
    p`C:\lab\other\s`,
  );
  const pair = (
    tree: Tree,
    bar: string,
    tried: Name | null,
    ko: string,
    en: string,
    note: string | null = null,
    plain = false,
  ): Frame<SymlinkState> => ({
    state: { view: "pair", tree, bar: plain ? bar : `> ${bar}`, plain, tried, note },
    caption: say(ko, en),
  });

  const right = (
    state: Omit<RightState, "view" | "bar">,
    bar: string,
    ko: string,
    en: string,
  ): Frame<SymlinkState> => ({
    state: { view: "right", bar: `> ${bar}`, ...state },
    caption: say(ko, en),
  });
  const window = { admin: false, developer: false, note: null };

  return [
    {
      label: say("상대 경로를 세는 곳", "Where a relative path is counted from"),
      frames: [
        from(
          "data",
          "made",
          p`mklink /d work\link data`,
          "옆의 data 를 가리키려고 work 안에 링크를 만듭니다. 친 글자 data 가 그대로 적힙니다.",
          "Meaning the data next door, a link is made inside work. What was typed, data, is stored as it is.",
        ),
        from(
          "data",
          "read",
          p`type work\link\in.txt`,
          "in.txt 를 엽니다. link 에서 멈춰 읽으니 드라이브가 없습니다. 상대 경로입니다.",
          "Now in.txt is opened. At link, Windows stops and reads: no drive letter, so a relative path.",
        ),
        from(
          "data",
          "change",
          p`type work\link\in.txt`,
          "이때는 link 한 칸만 바뀝니다. 앞의 C:\\lab\\work 는 그대로 남습니다.",
          "Then only the one part, link, is replaced. The front, C:\\lab\\work, stays as it was.",
        ),
        from(
          "data",
          "lost",
          p`type work\link\in.txt`,
          "work 안에는 data 가 없습니다. 명령을 친 자리가 아니라 링크가 놓인 폴더에서 셉니다.",
          "There is no data in work. The count starts at the link's own folder, not where you typed the command.",
          missing,
        ),
        from(
          p`..\data`,
          "made",
          p`rd work\link & mklink /d work\link ..\data`,
          "링크가 놓인 work 에서 본 경로로 다시 적습니다. 점 둘은 한 칸 위를 뜻합니다.",
          "The link is made again with the path as seen from work. Two dots mean one folder up.",
        ),
        from(
          p`..\data`,
          "change",
          p`type work\link\in.txt`,
          "link 를 떼고 한 칸 위로 올라가 data 를 붙입니다. work 가 빠지고 C:\\lab 이 남습니다.",
          "Drop link, go up one folder and add data. So work falls away and C:\\lab is left.",
        ),
        from(
          p`..\data`,
          "open",
          p`type work\link\in.txt`,
          "이번에는 옆의 data 에 닿아 열립니다. 상대 경로는 늘 링크의 자리에서 본 길입니다.",
          "This time it reaches the data next door. A relative path is always the way as seen from the link.",
          say("열린다", "opens"),
        ),
      ],
    },
    {
      label: say("무엇을 옮기나", "What gets moved"),
      frames: [
        pair(
          start,
          say(
            "한 폴더에 정션 j 와 심볼릭 링크 s 를 둔다",
            "a junction j and a symbolic link s, side by side",
          ),
          null,
          "둘 다 옆의 data 를 가리킵니다. j 에는 전체 경로가, s 에는 data 만 적혀 있습니다.",
          "Both point to the data next to them. In j the full path is stored, in s only the word data.",
          null,
          true,
        ),
        pair(
          moved,
          "move work moved",
          null,
          "폴더째 이름을 바꿉니다. 셋이 함께 왔고, 링크에 적힌 글자는 둘 다 그대로입니다.",
          "The whole folder is renamed. All three came along, and the text in both links is unchanged.",
        ),
        pair(
          moved,
          p`type moved\j\in.txt`,
          "j",
          "j 는 적힌 대로 옛 자리를 찾습니다. 거기에는 이제 아무것도 없습니다.",
          "As written, j goes to the old place. Nothing is there any more.",
          missing,
        ),
        pair(
          moved,
          p`type moved\s\in.txt`,
          "s",
          "s 의 data 는 s 가 놓인 폴더에서 셉니다. 함께 옮겨 온 data 가 열립니다.",
          "The data in s is counted from the folder s is in. The data that came along opens.",
          say("열린다", "opens"),
        ),
        pair(
          apart,
          say(
            "처음으로 돌아가, 링크 둘만 other 로 옮긴다",
            "from the start again: only the two links go to other",
          ),
          null,
          "이번에는 링크만 다른 폴더로 옮깁니다. data 는 제자리에 남았습니다.",
          "This time only the links are moved to another folder. The data stayed where it was.",
          null,
          true,
        ),
        pair(
          apart,
          p`type other\j\in.txt`,
          "j",
          "이번에는 j 가 통합니다. 전체 경로는 어디에서 읽어도 같은 자리입니다.",
          "Now j works. A full path means the same place, wherever it is read.",
          say("열린다", "opens"),
        ),
        pair(
          apart,
          p`type other\s\in.txt`,
          "s",
          "s 는 other 안에서 data 를 찾다가 실패합니다. 상대 경로는 대상과 함께 옮길 때 맞습니다.",
          "Now s looks for data inside other and fails. A relative path fits when link and target move together.",
          missing,
        ),
      ],
    },
    {
      label: say("만들 때 묻는 특권", "The privilege to make one"),
      frames: [
        right(
          { ...window, names: ["j"], wants: null, asks: "none", note: say("만들어졌다", "made") },
          "mklink /j j data",
          "보통 창에서 정션을 만듭니다. 정션과 하드 링크에는 특권을 묻지 않습니다.",
          "In a normal window, a junction is made. For junctions and hard links, no privilege is asked for.",
        ),
        right(
          { ...window, names: ["j"], wants: "s", asks: "asking" },
          "mklink /d s data",
          "심볼릭 링크는 다릅니다. 이 창의 표에 만들 특권이 적혀 있는지 봅니다.",
          "A symbolic link is different. Windows looks for the privilege to make one in this window's token.",
        ),
        right(
          {
            ...window,
            names: ["j"],
            wants: "s",
            asks: "no",
            note: say(
              "이 작업을 수행할 수 있는 권한이 없습니다.",
              "You do not have sufficient privilege to perform this operation.",
            ),
          },
          "mklink /d s data",
          "다섯 줄 가운데 그 특권이 없습니다. 링크는 만들어지지 않습니다.",
          "It is not among the five lines. The link is not made.",
        ),
        right(
          {
            ...window,
            admin: true,
            names: ["j", "s"],
            wants: null,
            asks: "yes",
            note: say("만들어졌다", "made"),
          },
          "mklink /d s data",
          "관리자 권한으로 연 창의 표에는 그 특권이 있습니다. 같은 명령이 통합니다.",
          "The token of a window run as administrator has that privilege. The same command works.",
        ),
        right(
          {
            ...window,
            developer: true,
            names: ["j", "s", "t"],
            wants: null,
            asks: "waived",
            note: say("만들어졌다", "made"),
          },
          "mklink /d t data",
          "개발자 모드를 켜 두면 보통 창에서도 만들어집니다. 표에 특권이 없어도 넘어갑니다.",
          "With Developer Mode on, a normal window can make one too, even without the privilege in its token.",
        ),
        right(
          {
            ...window,
            names: ["j", "s", "t"],
            wants: null,
            asks: "none",
            note: say("열린다", "opens"),
          },
          p`type s\in.txt`,
          "만들어 둔 링크를 따라가는 데는 특권이 필요 없습니다. 만들 때 한 번만 묻습니다.",
          "Following a link that exists takes no privilege. The question is asked only once, when it is made.",
        ),
      ],
    },
  ];
}
