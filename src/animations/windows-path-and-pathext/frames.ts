// 명령 프롬프트가 이름만 받은 명령을 찾는 차례 (OS-005). 폴더가 먼저(지금 폴더, 그다음 PATH 에 적힌 차례)이고,
// 한 폴더 안에서 PATHEXT 의 차례로 확장자를 붙여 본다. 윈도우 10 의 명령 프롬프트와 where 로 같은 결과를 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Folder = "C:\\work" | "C:\\one" | "C:\\two" | "C:\\three";
export type Ext = ".com" | ".exe" | ".bat" | ".cmd";

/** 지금 폴더, 그리고 PATH=C:\one;C:\two;C:\three */
export const CURRENT: Folder = "C:\\work";
export const PATH: readonly Folder[] = ["C:\\one", "C:\\two", "C:\\three"];
export const FOLDERS: readonly Folder[] = [CURRENT, ...PATH];
/** PATHEXT 의 앞 네 개. 뒤에 .VBS 같은 것이 더 있지만 이 장면에서는 줄였다 */
export const PATHEXT: readonly Ext[] = [".com", ".exe", ".bat", ".cmd"];

export type Files = Partial<Record<Folder, readonly Ext[]>>;
export interface Hit {
  folder: Folder;
  ext: Ext;
}

/** 찾은 것을 모두, 찾은 차례로. where 도 폴더는 이 차례인데, 한 폴더 안에서는 파일 이름의 차례다(여기서는 둘이 같다) */
export const findAll = (files: Files): Hit[] =>
  FOLDERS.flatMap((folder) =>
    PATHEXT.filter((ext) => files[folder]?.includes(ext)).map((ext) => ({ folder, ext })),
  );

/** 명령 프롬프트처럼 처음 찾은 것 하나 */
export const find = (files: Files): Hit | null => findAll(files)[0] ?? null;

export interface SearchState {
  command: string;
  files: Files;
  /** 지금 보는 폴더 */
  look: Folder | null;
  /** 이미 본 폴더 수 (FOLDERS 의 앞에서부터) */
  passed: number;
  /** 실행되는 파일 */
  run: Hit | null;
  /** where 가 보여 주는 차례 */
  list: readonly Hit[];
  /** 파일을 콕 집어 적었다: 찾지 않는다 */
  exact: boolean;
}

export function scenarios(locale: Locale): Scenario<SearchState>[] {
  const ko = locale === "ko";
  const base: SearchState = {
    command: "tool",
    files: { "C:\\two": [".bat", ".cmd"], "C:\\three": [".com", ".exe"] },
    look: null,
    passed: 0,
    run: null,
    list: [],
    exact: false,
  };
  const more: Files = { ...base.files, "C:\\work": [".bat"] };
  const frame = (part: Partial<SearchState>, caption: string): Frame<SearchState> => ({
    state: { ...base, ...part },
    caption,
  });
  const first = find(base.files)!;
  const now = find(more)!;

  return [
    {
      label: ko ? "폴더 먼저, 확장자 나중" : "Folder first, then extension",
      frames: [
        frame(
          {},
          ko
            ? "tool 이라고만 쳤습니다. 어느 폴더의 어떤 파일인지 명령 프롬프트가 찾아야 합니다."
            : "Only tool was typed. The Command Prompt has to find out which file in which folder is meant.",
        ),
        frame(
          { look: CURRENT, passed: 1 },
          ko
            ? "먼저 지금 폴더에서 확장자를 차례로 붙여 봅니다. 네 이름 모두 없습니다."
            : "First the current folder: the extensions are tried in turn. None of the four names exists.",
        ),
        frame(
          { look: "C:\\one", passed: 2 },
          ko
            ? "다음은 PATH 에 적힌 첫 폴더입니다. 여기에도 없으니 그다음 폴더로 갑니다."
            : "Next comes the first folder written in PATH. Nothing here either, so on to the next one.",
        ),
        frame(
          { look: first.folder, passed: 3, run: first },
          ko
            ? "둘째 폴더에는 .com 과 .exe 가 없고 .bat 이 있습니다. 여기서 멈추고 실행합니다."
            : "The second folder has no .com and no .exe, but a .bat. The search stops here and runs it.",
        ),
        frame(
          { passed: 3, run: first },
          ko
            ? "셋째 폴더의 tool.exe 는 보지도 않았습니다. 폴더가 먼저, 확장자는 그 안의 차례입니다."
            : "tool.exe in the third folder was never looked at. Folders come first, extensions only within one.",
        ),
      ],
    },
    {
      label: ko ? "지금 폴더가 맨 앞" : "The current folder comes first",
      frames: [
        frame(
          { files: more },
          ko
            ? "이번에는 지금 폴더에 tool.bat 이 하나 있습니다. 같은 이름을 다시 칩니다."
            : "This time there is a tool.bat in the current folder. The same name is typed again.",
        ),
        frame(
          { files: more, look: now.folder, passed: 1, run: now },
          ko
            ? "지금 폴더가 PATH 보다 먼저입니다. 이것이 실행되고, PATH 의 폴더는 보지 않습니다."
            : "The current folder comes before PATH. This one runs, and the PATH folders are not looked at.",
        ),
        frame(
          { files: more, command: "where tool", passed: 4, list: findAll(more) },
          ko
            ? "where 는 멈추지 않고 모두 찾아 차례로 보여 줍니다. 1번이 방금 실행된 것입니다."
            : "where does not stop: it lists all of them in order. Number 1 is the one that has just run.",
        ),
        frame(
          {
            files: more,
            command: "C:\\three\\tool.exe",
            run: { folder: "C:\\three", ext: ".exe" },
            exact: true,
          },
          ko
            ? "폴더와 확장자까지 적으면 찾을 것이 없습니다. 적은 그 파일이 실행됩니다."
            : "With the folder and the extension written out there is nothing to search. That very file runs.",
        ),
      ],
    },
  ];
}

export function describe(s: SearchState): string {
  const has = FOLDERS.map(
    (f) => `${f}: ${s.files[f]?.map((e) => `tool${e}`).join(", ") ?? "none"}`,
  );
  const end = s.run
    ? `runs ${s.run.folder}\\tool${s.run.ext}`
    : s.list.length
      ? `lists ${s.list.map((h) => `${h.folder}\\tool${h.ext}`).join(", ")}`
      : s.look
        ? `nothing in ${s.look}`
        : "not searched yet";
  return `${s.command}; ${has.join("; ")}; ${end}`;
}
