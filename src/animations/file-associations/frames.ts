// 확장자에서 연결 프로그램까지 (OS-008). 첫 시나리오는 확장자, 파일 종류의 이름, 여는 명령을 차례로 따라간다.
// 둘째는 같은 확장자를 여러 곳에서 정했을 때 어느 것이 쓰이는지 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const FILE = "C:\\Docs\\memo.abc";
export const TYPE = "Abc.File";
/** 확장자 키의 기본값이 가리키는 종류의 이름. 둘이 같은 종류를 가리킨다 */
export const EXTENSIONS: Record<string, string> = { ".abc": TYPE, ".abcx": TYPE };
/** 종류의 키 아래에 적힌 여는 명령 */
export const COMMANDS: Record<string, string> = { [TYPE]: '"C:\\App\\abc.exe" "%1"' };

/** 이름의 마지막 점부터 끝까지 */
export const extension = (path: string) => path.slice(path.lastIndexOf(".")).toLowerCase();

/** 파일 하나를 여는 명령 줄. %1 자리에 파일의 경로가 들어간다 */
export const commandFor = (path: string) =>
  COMMANDS[EXTENSIONS[extension(path)]].replace("%1", () => path);

export type Stop = "file" | "extension" | "type" | "run" | "second";
export const STOPS: readonly Stop[] = ["file", "extension", "type", "run", "second"];

export interface ChainState {
  kind: "chain";
  /** 지금까지 지나온 곳. 마지막이 이번 단계다 */
  passed: readonly Stop[];
}

/** 확장자를 정해 두는 곳 셋. 앞의 것이 먼저다 */
export type Place = "choice" | "mine" | "everyone";
export const PLACES: readonly Place[] = ["choice", "mine", "everyone"];
export const WHERE: Record<Place, string> = {
  choice: "...\\FileExts\\.abc\\UserChoice",
  mine: "HKCU\\Software\\Classes\\.abc",
  everyone: "HKLM\\SOFTWARE\\Classes\\.abc",
};

export interface WinState {
  kind: "win";
  /** 곳마다 적힌 종류의 이름 */
  set: Partial<Record<Place, string>>;
  /** 이번에 적은 곳 */
  now: Place | null;
  /** 내가 고른 것이 표시(Hash)와 맞지 않아 버려졌나 */
  thrown: boolean;
}

export type AssociationState = ChainState | WinState;

/** 실제로 쓰이는 곳. 버려진 뒤에는 윈도우가 다시 정하므로 null */
export const winner = (s: WinState): Place | null =>
  s.thrown ? null : (PLACES.find((p) => s.set[p]) ?? null);

export function scenarios(locale: Locale): Scenario<AssociationState>[] {
  const ko = locale === "ko";
  const chain = (n: number, caption: string): Frame<AssociationState> => ({
    state: { kind: "chain", passed: STOPS.slice(0, n) },
    caption,
  });
  const win = (
    set: WinState["set"],
    now: Place | null,
    caption: string,
    thrown = false,
  ): Frame<AssociationState> => ({ state: { kind: "win", set, now, thrown }, caption });
  const everyone = TYPE;
  return [
    {
      label: ko ? "확장자에서 명령까지" : "From extension to command",
      frames: [
        chain(
          1,
          ko
            ? "memo.abc 를 더블클릭했습니다. 윈도우는 이름 끝의 확장자 .abc 를 봅니다."
            : "memo.abc was double-clicked. Windows looks at the extension at the end of the name: .abc.",
        ),
        chain(
          2,
          ko
            ? "확장자 키의 기본값에는 프로그램이 아니라 파일 종류의 이름이 적혀 있습니다."
            : "The default value of the extension key names a file type, not a program.",
        ),
        chain(
          3,
          ko
            ? "그 이름의 키로 갑니다. shell\\open\\command 의 기본값이 여는 명령입니다."
            : "Next is the key with that name. The default value of shell\\open\\command is the command.",
        ),
        chain(
          4,
          ko
            ? "%1 자리에 파일의 경로를 넣어 실행합니다. 프로그램이 받는 것은 이 한 줄입니다."
            : "The path of the file takes the place of %1, and this line is what gets run.",
        ),
        chain(
          5,
          ko
            ? "확장자가 여럿이어도 같은 종류를 가리킬 수 있습니다. 명령은 한 곳에만 있습니다."
            : "Several extensions can point to the same type. The command still exists only once.",
        ),
      ],
    },
    {
      label: ko ? "어느 것이 이기나" : "Which one wins",
      frames: [
        win(
          { everyone },
          "everyone",
          ko
            ? "모두의 쪽에만 적혀 있습니다. Abc.File 의 프로그램으로 열립니다."
            : "Only the side for everybody has an entry. The program of Abc.File opens the file.",
        ),
        win(
          { everyone, mine: "X.File" },
          "mine",
          ko
            ? "나에게만 설치한 프로그램 X 가 내 쪽에 적었습니다. 내 쪽이 먼저라 X 로 열립니다."
            : "Program X, installed just for me, adds an entry on my side. My side comes first: X opens it.",
        ),
        win(
          { everyone, mine: "X.File", choice: "Y.File" },
          "choice",
          ko
            ? "연결 프로그램 창에서 내가 Y 를 골랐습니다. 고른 것이 둘보다 먼저입니다."
            : 'In the "Open with" window I choose Y. My choice comes before both entries.',
        ),
        win(
          { everyone, mine: "X.File", choice: "Y.File" },
          "mine",
          ko
            ? "X 가 제 자리를 다시 적어도 달라지지 않습니다. 여전히 Y 로 열립니다."
            : "X writes its entry again. Nothing changes: Y still opens the file.",
        ),
        win(
          { everyone, mine: "X.File", choice: "X.File" },
          "choice",
          ko
            ? "X 가 고른 자리를 직접 고치면 표시가 맞지 않습니다. 윈도우가 그 선택을 버립니다."
            : "X edits my choice itself. The hash no longer fits, and Windows throws the choice away.",
          true,
        ),
      ],
    },
  ];
}

export function describe(s: AssociationState): string {
  if (s.kind === "chain") {
    const text: Record<Stop, string> = {
      file: `file ${FILE}`,
      extension: `HKCR\\.abc is ${EXTENSIONS[".abc"]}`,
      type: `HKCR\\${TYPE}\\shell\\open\\command is ${COMMANDS[TYPE]}`,
      run: `run ${commandFor(FILE)}`,
      second: `HKCR\\.abcx is ${EXTENSIONS[".abcx"]} too`,
    };
    return s.passed.map((p) => text[p]).join("; ");
  }
  const used = winner(s);
  const set = PLACES.map((p) => `${WHERE[p]}: ${s.set[p] ?? "nothing"}`).join("; ");
  return `${set}; used: ${used ? s.set[used] : "not decided yet, the choice was thrown away"}`;
}
