// 폴더의 줄이 아래로 내려가는 법 (OS-024, CASE-759): 폴더의 줄은 파일이 생길 때 베껴지고((I)), 열 때는 그 파일의 명단만 본다.
// (OI) 는 파일로, (CI) 는 하위 폴더로 내려간다. (IO) 는 자신에게 걸리지 않고, (NP) 는 한 층만이다. 결과는 윈도우 10 에서 icacls 로 찍어 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { aceText, type Ace } from "../windows-acl/ace";

export type Kind = "file" | "folder";
type Mark = "OI" | "CI" | "IO" | "NP";
const marked = ({ marks = "" }: Ace, mark: Mark) => marks.includes(`(${mark})`);
/** 이 물건에 걸리는 줄인가. (IO) 가 있으면 아래로 건네기만 한다 */
export const counts = (ace: Ace): boolean => !marked(ace, "IO");

/** 폴더의 줄 하나가 바로 아래의 것에 남기는 줄. 내려가지 않으면 null */
export function handDown(ace: Ace, kind: Kind): Ace | null {
  const copy: Ace = { ...ace, inherited: true, marks: "" };
  const files = marked(ace, "OI");
  const folders = marked(ace, "CI");
  const once = marked(ace, "NP");
  if (kind === "file") return files ? copy : null;
  if (folders) return once ? copy : { ...copy, marks: `${files ? "(OI)" : ""}(CI)` };
  return files && !once ? { ...copy, marks: "(OI)(IO)" } : null;
}
/** 폴더를 바꾼 뒤 파일의 명단을 다시 적는다: 직접 준 줄은 두고 물려받은 줄만 새로 베낀다 */
export const rewrite = (list: readonly Ace[], folder: readonly Ace[]): Ace[] => [
  ...list.filter(({ inherited }) => !inherited),
  ...folder.flatMap((ace) => handDown(ace, "file") ?? []),
];
/** 물려받기를 끊는다(/inheritance:d). 줄은 남기고 (I) 만 뗀다 */
export const cutOff = (list: readonly Ace[]): Ace[] =>
  list.map((ace) => ({ ...ace, inherited: false }));

export const TREE: readonly { name: string; kind: Kind; depth: number; parent: number | null }[] = [
  { name: "top", kind: "folder", depth: 0, parent: null },
  { name: "f.txt", kind: "file", depth: 1, parent: 0 },
  { name: "sub", kind: "folder", depth: 1, parent: 0 },
  { name: "g.txt", kind: "file", depth: 2, parent: 2 },
  { name: "deep", kind: "folder", depth: 2, parent: 2 },
  { name: "h.txt", kind: "file", depth: 3, parent: 4 },
];
/** 맨 위 폴더에 준 줄 하나가 나무의 자리마다 남기는 줄 */
export function reachDown(ace: Ace): readonly (Ace | null)[] {
  const lines: (Ace | null)[] = [];
  for (const { kind, parent } of TREE) {
    const above = parent === null ? null : lines[parent];
    lines.push(parent === null ? ace : above && handDown(above, kind));
  }
  return lines;
}

export interface CopyState {
  view: "copy";
  command: string;
  folder: readonly Ace[];
  /** null 이면 아직 만들지 않았다 */
  file: readonly Ace[] | null;
  /** 방금 적힌 줄 */
  fresh: readonly string[];
  /** 물려받기가 이어져 있나 */
  linked: boolean;
  said: string | null;
  /** 폴더의 명단은 보지 않는 단계 */
  aside: boolean;
}
export interface TreeState {
  view: "tree";
  marks: string;
}
export interface DoorState {
  view: "door";
  command: string;
  folder: readonly Ace[];
  file: readonly Ace[];
  /** 청한 것: box 의 목록 보기, 안의 파일 열기 */
  ask: "list" | "open" | null;
  answered: boolean;
}
export type InheritState = CopyState | TreeState | DoorState;

export const treeAce = (marks: string): Ace => ({ who: "Everyone", what: "R", marks });
export const has = (list: readonly Ace[], who: string): boolean =>
  list.some((ace) => ace.who === who && counts(ace));

export const describe = (s: InheritState): string => {
  if (s.view === "tree")
    return reachDown(treeAce(s.marks))
      .map(
        (ace, i) =>
          `${TREE[i].name} ${ace ? `${aceText(ace)}${counts(ace) ? "" : " passes on"}` : "none"}`,
      )
      .join(" | ");
  if (s.view === "copy")
    return [
      s.command,
      `share ${s.folder.map(aceText).join(" ")}`,
      `a.txt ${s.file ? s.file.map(aceText).join(" ") : "not there"}`,
      ...(s.linked ? [] : ["cut off"]),
      ...(s.said ? [s.said] : []),
    ].join(" | ");
  const list = s.ask === "list" ? s.folder : s.file;
  return [
    s.command,
    `box ${s.folder.map(aceText).join(" ")}`,
    `memo.txt ${s.file.map(aceText).join(" ")}`,
    ...(s.ask
      ? [`${s.ask}: ${s.answered ? (has(list, "lee") ? "yes" : "no") : "on the way"}`]
      : []),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<InheritState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const down = (who: string, what: string): Ace => ({ who, what, marks: "(OI)(CI)" });
  const users = down("Users", "RX");
  const kim = down("kim", "F");
  const lee: Ace = { who: "lee", what: "M" };

  const made = rewrite([], [users, kim]);
  const given = rewrite([lee, ...made], [users, kim]);
  const narrowed = rewrite(given, [kim]);
  const alone = cutOff(narrowed);
  const copy = (
    part: Pick<CopyState, "command" | "folder" | "file"> & Partial<CopyState>,
    ko: string,
    en: string,
  ): Frame<InheritState> => ({
    state: { view: "copy", fresh: [], linked: true, said: null, aside: false, ...part },
    caption: say(ko, en),
  });
  const tree = (marks: string, ko: string, en: string): Frame<InheritState> => ({
    state: { view: "tree", marks },
    caption: say(ko, en),
  });
  const box = [kim];
  const memo = rewrite([{ who: "lee", what: "R" }], box);
  const opens = say(String.raw`lee: C:\box\memo.txt 열기`, String.raw`lee: open C:\box\memo.txt`);
  const door = (part: Partial<DoorState>, ko: string, en: string): Frame<InheritState> => ({
    state: {
      view: "door",
      command: opens,
      folder: box,
      file: memo,
      ask: null,
      answered: false,
      ...part,
    },
    caption: say(ko, en),
  });

  return [
    {
      label: say("베껴 적은 줄", "Copied lines"),
      frames: [
        copy(
          { command: "icacls share", folder: [users, kim], file: null },
          "폴더 share 의 명단입니다. (OI)(CI) 는 안에 든 것에도 내려간다는 표시입니다.",
          "This is the list of the folder share. (OI)(CI) marks a line that goes down to what is inside.",
        ),
        copy(
          {
            command: String.raw`echo hi > share\a.txt`,
            folder: [users, kim],
            file: made,
            fresh: made.map(aceText),
          },
          "안에 a.txt 를 만듭니다. 폴더의 두 줄이 (I) 를 달고 a.txt 의 명단에 베껴집니다.",
          "a.txt is made inside. Both lines of the folder are copied to its list, marked with (I).",
        ),
        copy(
          {
            command: String.raw`lee: type share\a.txt`,
            folder: [users, kim],
            file: made,
            said: say("lee 가 읽는다", "lee can read it"),
            aside: true,
          },
          "Users 인 lee 가 a.txt 를 엽니다. 보는 것은 a.txt 의 명단이고 폴더의 명단이 아닙니다.",
          "lee, one of the Users, opens a.txt. What is read is the list of a.txt, not the folder's.",
        ),
        copy(
          {
            command: String.raw`icacls share\a.txt /grant lee:M`,
            folder: [users, kim],
            file: given,
            fresh: [aceText(lee)],
          },
          "a.txt 에만 lee 의 줄을 줍니다. 파일에 직접 준 줄에는 (I) 가 없습니다.",
          "A line for lee is given to a.txt alone. A line given to the file itself has no (I).",
        ),
        copy(
          {
            command: "icacls share /remove Users",
            folder: [kim],
            file: narrowed,
            fresh: narrowed.filter(({ inherited }) => inherited).map(aceText),
          },
          "폴더에서 Users 를 뺍니다. 명령이 아래의 (I) 줄도 다시 적습니다. 직접 준 줄은 남습니다.",
          "Users is removed from the folder. The command rewrites the (I) lines below; lee's line stays.",
        ),
        copy(
          {
            command: String.raw`icacls share\a.txt /inheritance:d`,
            folder: [kim],
            file: alone,
            fresh: [aceText(cutOff([narrowed[1]])[0])],
            linked: false,
          },
          "a.txt 에서 물려받기를 끊습니다. 줄은 그대로 남고 (I) 만 떨어집니다.",
          "Inheritance is switched off for a.txt. The lines stay, and only the (I) comes off.",
        ),
        copy(
          {
            command: 'icacls share /grant "Team:(OI)(CI)M"',
            folder: [down("Team", "M"), kim],
            file: alone,
            linked: false,
            said: say("a.txt 는 그대로", "a.txt stays as it is"),
          },
          "이제 폴더에 Team 을 더해도 a.txt 에는 오지 않습니다. 제 명단만 남았습니다.",
          "Now Team is added to the folder, and a.txt does not get it. It has only its own list.",
        ),
      ],
    },
    {
      label: say("어디까지 내려가나", "How far it goes"),
      frames: [
        tree(
          "",
          "Everyone 에게 읽기를 줍니다. 표시가 없으면 그 폴더에만 걸리고 안에는 내려가지 않습니다.",
          "Everyone gets reading. With no mark, the line counts for this folder only and goes nowhere.",
        ),
        tree(
          "(OI)(CI)",
          "(OI) 는 파일로, (CI) 는 하위 폴더로 내려간다는 표시입니다. 둘 다 있으면 끝까지 갑니다.",
          "(OI) sends the line to files, (CI) to subfolders. With both, it reaches everything below.",
        ),
        tree(
          "(CI)",
          "(CI) 만 있으면 폴더들만 받습니다. 파일에는 줄이 생기지 않습니다.",
          "With (CI) alone, only the folders get it. The files get no line at all.",
        ),
        tree(
          "(OI)",
          "(OI) 만 있으면 파일들이 받습니다. 폴더에는 건네기만 하는 줄 (IO) 가 생깁니다.",
          "With (OI) alone, the files get it. Folders get a line marked (IO) that only passes it on.",
        ),
        tree(
          "(OI)(CI)(IO)",
          "(IO) 를 더하면 top 자신에게는 걸리지 않습니다. 아래에 든 것은 모두 받습니다.",
          "Add (IO), and the line does not count for top itself. Everything below still gets it.",
        ),
        tree(
          "(OI)(CI)(NP)",
          "(NP) 를 더하면 한 층만 내려갑니다. sub 안에 든 것은 받지 않습니다.",
          "Add (NP), and the line goes down one level only. What is inside sub gets nothing.",
        ),
        tree(
          "(OI)(CI)",
          "함께 쓰는 폴더에는 대개 (OI)(CI) 를 줍니다. 빠뜨리면 폴더에만 걸립니다.",
          "A shared folder usually needs (OI)(CI). Leave them out, and only the folder gets the line.",
        ),
      ],
    },
    {
      label: say("폴더를 막아 두면", "When the folder is closed"),
      frames: [
        door(
          { command: String.raw`icacls C:\box & icacls C:\box\memo.txt` },
          "box 의 명단에는 lee 가 없고, 안의 memo.txt 에는 lee 에게 직접 준 줄이 있습니다.",
          "lee is not on the list of box, but memo.txt inside it has a line given to lee directly.",
        ),
        door(
          { command: String.raw`lee: dir C:\box`, ask: "list", answered: true },
          "lee 가 box 에 무엇이 있는지 보려 합니다. box 의 명단에 lee 가 없어 거절입니다.",
          "lee wants to see what is in box. lee is not on the list of box, so that is refused.",
        ),
        door(
          { ask: "open" },
          "이번에는 memo.txt 를 전체 경로로 곧바로 엽니다. 길목의 폴더는 확인하지 않습니다.",
          "Now lee opens memo.txt directly by its full path. The folders on the way are not checked.",
        ),
        door(
          { ask: "open", answered: true },
          "memo.txt 의 명단에 lee 가 있으니 열립니다. 폴더를 막아도 안의 파일은 따로입니다.",
          "lee is on the list of memo.txt, so it opens. Closing the folder did not close the file.",
        ),
        door(
          {
            command: String.raw`icacls C:\box\memo.txt /reset`,
            file: rewrite([], box),
            ask: "open",
            answered: true,
          },
          "직접 준 줄을 버리고 폴더의 줄만 남깁니다. lee 가 빠졌으니 이제 거절입니다.",
          "The direct line is dropped, and only the folder's is left. lee is gone from it: refused.",
        ),
      ],
    },
  ];
}
