// 바로 가기는 링크가 아니라 파일 (OS-025, CASE-763). 속에 대상의 경로가 적힌 파일이고, 그 경로를 따라가 주는 것은 탐색기(셸)뿐이다.
// 프로그램이 열면 바로 가기 파일 자신이 열린다. 대상을 옮기면 셸은 찾아 나서지만, 경로만 적힌 심볼릭 링크는 끊긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const TARGET = String.raw`C:\work\note.txt`;
/** 이름을 바꾼 다음의 경로 */
export const RENAMED = String.raw`C:\work\memo.txt`;
export const LNK_SIZE = 809;

/** 디스크에 있는 것. 바로 가기는 속에 경로가 적힌 파일이다 */
export type Entry = { kind: "text"; text: string } | { kind: "lnk"; to: string };
export type Disk = Readonly<Record<string, Entry>>;

export interface Opened {
  /** 연 것 */
  path: string;
  /** 손에 들어온 글. 못 열었으면 null */
  text: string | null;
}
/** 프로그램이 여는 길: 이름 그대로 연다 */
export function openByProgram(disk: Disk, path: string): Opened {
  const entry = disk[path];
  if (!entry) return { path, text: null };
  return { path, text: entry.kind === "text" ? entry.text : "4C 00 00 00 ..." };
}
/** 탐색기가 여는 길: 바로 가기면 속에 적힌 경로를 대신 연다 */
export function openByExplorer(disk: Disk, path: string): Opened {
  const entry = disk[path];
  return entry?.kind === "lnk" ? openByProgram(disk, entry.to) : openByProgram(disk, path);
}

export type Opener = "explorer" | "program";
export interface OpenState {
  view: "open";
  opener: Opener;
  /** 0 바로 가기만 봄, 1 바로 가기를 읽음, 2 대상까지 */
  at: 0 | 1 | 2;
  result: Opened | null;
}
export interface CarryState {
  view: "carry";
  /** USB 에 담은 것 */
  usb: readonly ("lnk" | "txt")[];
  place: "home" | "away";
  /** 다른 컴퓨터에서 연 것과 결과 */
  open: { what: "lnk" | "txt"; ok: boolean } | null;
}
export interface MoveState {
  view: "move";
  name: string | null;
  /** 바로 가기에 적힌 경로. 셸이 대상을 찾아내면 새 경로로 고쳐 적는다 */
  written: string;
  asked: "symlink" | "shortcut" | null;
  symlink: boolean | null;
  shortcut: boolean | null;
}
export type ShortcutState = OpenState | CarryState | MoveState;

export const describe = (s: ShortcutState): string => {
  if (s.view === "open")
    return [
      s.opener,
      `step ${s.at}`,
      ...(s.result ? [`${s.result.path}: ${s.result.text ?? "nothing"}`] : []),
    ].join(" | ");
  if (s.view === "carry")
    return [
      s.place,
      `usb ${s.usb.join(" ") || "empty"}`,
      ...(s.open ? [`${s.open.what} ${s.open.ok ? "opens" : "missing"}`] : []),
    ].join(" | ");
  const seen = (v: boolean | null) => (v === null ? "-" : v ? "opens" : "broken");
  return `file ${s.name ?? "deleted"} | symlink ${seen(s.symlink)} | shortcut ${seen(s.shortcut)} (${s.written})`;
};

export function scenarios(locale: Locale): Scenario<ShortcutState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const disk: Disk = {
    "note.lnk": { kind: "lnk", to: TARGET },
    [TARGET]: { kind: "text", text: "hello" },
  };
  const open = (
    opener: Opener,
    at: OpenState["at"],
    ko: string,
    en: string,
  ): Frame<ShortcutState> => {
    const done = opener === "program" ? at >= 1 : at === 2;
    const read = opener === "program" ? openByProgram : openByExplorer;
    return {
      state: { view: "open", opener, at, result: done ? read(disk, "note.lnk") : null },
      caption: say(ko, en),
    };
  };
  const carry = (
    part: Omit<CarryState, "view" | "open"> & { open?: "lnk" | "txt" },
    ko: string,
    en: string,
  ): Frame<ShortcutState> => {
    // 다른 컴퓨터에는 C:\work\note.txt 가 없다. USB 에 담아 간 파일만 있다
    const away: Disk = Object.fromEntries(
      part.usb.map((what): [string, Entry] =>
        what === "lnk"
          ? ["E:\\note.lnk", { kind: "lnk", to: TARGET }]
          : ["E:\\note.txt", { kind: "text", text: "hello" }],
      ),
    );
    const { open: what, ...rest } = part;
    const got = what
      ? openByExplorer(away, what === "lnk" ? "E:\\note.lnk" : "E:\\note.txt")
      : null;
    return {
      state: {
        view: "carry",
        ...rest,
        open: what && got ? { what, ok: got.text !== null } : null,
      },
      caption: say(ko, en),
    };
  };
  const move = (state: Omit<MoveState, "view">, ko: string, en: string): Frame<ShortcutState> => ({
    state: { view: "move", ...state },
    caption: say(ko, en),
  });

  return [
    {
      label: say("탐색기와 프로그램", "Explorer and a program"),
      frames: [
        open(
          "explorer",
          0,
          `note.lnk 는 ${LNK_SIZE}바이트짜리 파일입니다. 속에 대상의 경로가 적혀 있습니다.`,
          `note.lnk is a file of ${LNK_SIZE} bytes. The path of its target is written inside.`,
        ),
        open(
          "explorer",
          1,
          "두 번 누르면 탐색기가 바로 가기를 읽어 적힌 경로를 알아냅니다.",
          "On a double-click, File Explorer reads the shortcut and finds the path inside.",
        ),
        open(
          "explorer",
          2,
          "그리고 그 경로의 파일을 대신 엽니다. 따라간 것은 탐색기입니다.",
          "Then it opens the file at that path instead. It was Explorer that followed it.",
        ),
        open(
          "program",
          0,
          "이번에는 프로그램에게 note.lnk 라는 이름을 줍니다.",
          "Now a program is handed the name note.lnk.",
        ),
        open(
          "program",
          1,
          "프로그램이 받은 것은 바로 가기 파일의 속입니다. hello 가 아닙니다.",
          "What the program gets is the inside of the shortcut file. It is not hello.",
        ),
      ],
    },
    {
      label: say("USB 에 담아 가면", "Taking it along on a USB stick"),
      frames: [
        carry(
          { usb: [], place: "home" },
          "바탕 화면의 note 를 USB 에 담아 가려고 합니다. 보이는 것은 바로 가기입니다.",
          "The note on the desktop should go onto a USB stick. What is there is a shortcut.",
        ),
        carry(
          { usb: ["lnk"], place: "home" },
          "베껴진 것은 바로 가기 파일뿐입니다. note.txt 는 C: 에 그대로 있습니다.",
          "Only the shortcut file was copied. note.txt is still on C:.",
        ),
        carry(
          { usb: ["lnk"], place: "away", open: "lnk" },
          "다른 컴퓨터에서 누르면 그 컴퓨터의 C:\\work 를 찾습니다. 없으니 열리지 않습니다.",
          "On another computer it looks for C:\\work over there. Nothing is there, so nothing opens.",
        ),
        carry(
          { usb: ["lnk", "txt"], place: "away", open: "txt" },
          "note.txt 를 담아 왔다면 열립니다. 담을 것은 바로 가기가 아니라 대상입니다.",
          "Had note.txt come along, it would open. Take the target, not the shortcut.",
        ),
      ],
    },
    {
      label: say("대상의 이름을 바꾸면", "Renaming the target"),
      frames: [
        move(
          { name: "note.txt", written: TARGET, asked: null, symlink: true, shortcut: true },
          "심볼릭 링크와 바로 가기가 같은 파일을 가리킵니다. 둘 다 열립니다.",
          "A symbolic link and a shortcut point to the same file. Both open it.",
        ),
        move(
          { name: "memo.txt", written: TARGET, asked: null, symlink: null, shortcut: null },
          "파일의 이름을 memo.txt 로 바꿉니다. 둘에 적힌 경로는 그대로입니다.",
          "The file is renamed to memo.txt. The paths written in the two stay as they were.",
        ),
        move(
          { name: "memo.txt", written: TARGET, asked: "symlink", symlink: false, shortcut: null },
          "심볼릭 링크는 적힌 경로로만 갑니다. note.txt 가 없으니 끊긴 링크입니다.",
          "The symbolic link only goes to the path written in it. There is no note.txt: broken.",
        ),
        move(
          { name: "memo.txt", written: RENAMED, asked: "shortcut", symlink: false, shortcut: true },
          "바로 가기는 셸이 찾아 나섭니다. memo.txt 를 찾아내고, 적힌 경로도 고쳐 둡니다.",
          "For the shortcut, the shell goes looking, finds memo.txt, and updates the path inside.",
        ),
        move(
          { name: null, written: RENAMED, asked: "shortcut", symlink: false, shortcut: false },
          "파일을 지우면 셸도 찾지 못합니다. 바로 가기는 대상을 붙잡아 두지 않습니다.",
          "Once the file is deleted, the shell finds nothing. A shortcut does not hold its target.",
        ),
      ],
    },
  ];
}
