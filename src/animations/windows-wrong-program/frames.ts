// 이름은 같은데 다른 프로그램이 실행되는 두 가지 길 (OS-005). 첫 시나리오는 지금 폴더에 섞여 있던 같은 이름의 파일,
// 둘째는 따옴표 없이 적은 경로를 빈칸마다 끊어 보는 모습이다. 둘 다 윈도우 10 에서 같은 결과를 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Shell = "cmd" | "powershell" | "guarded";
/** 지금 폴더를 PATH 보다 먼저 보는지. guarded 는 NoDefaultCurrentDirectoryInExePath 가 있는 명령 프롬프트다 */
export const looksHere = (shell: Shell): boolean => shell === "cmd";

export interface FolderState {
  kind: "folder";
  shell: Shell | null;
}

/** 따옴표 없는 명령 줄을 빈칸마다 끊은 후보들. 확장자가 없으면 .exe 를 붙인다 */
export function candidates(line: string): string[] {
  if (line.startsWith('"')) return [line.slice(1, line.indexOf('"', 1))];
  const parts = line.split(" ");
  return parts.map((_, i) => {
    const name = parts.slice(0, i + 1).join(" ");
    return /\.[^.\\ ]*$/.test(name) ? name : `${name}.exe`;
  });
}

/** 있는 파일 가운데 처음 맞는 후보 */
export const pick = (line: string, disk: readonly string[]): string | null =>
  candidates(line).find((c) => disk.includes(c)) ?? null;

export const REAL = "C:\\my app\\tool.exe";
export const PLANTED = "C:\\my.exe";
export const LINE = `${REAL} one`;

export interface QuoteState {
  kind: "quote";
  quoted: boolean;
  /** 디스크에 있는 파일 */
  disk: readonly string[];
  /** 지금 보는 후보의 번호 */
  at: number | null;
  /** 실행된 파일 */
  run: string | null;
}

export type WrongState = FolderState | QuoteState;

export function scenarios(locale: Locale): Scenario<WrongState>[] {
  const ko = locale === "ko";
  const folder = (shell: Shell | null, caption: string): Frame<WrongState> => ({
    state: { kind: "folder", shell },
    caption,
  });
  const quote = (part: Partial<QuoteState>, caption: string): Frame<WrongState> => ({
    state: { kind: "quote", quoted: false, disk: [REAL], at: null, run: null, ...part },
    caption,
  });
  const both = [REAL, PLANTED];

  return [
    {
      label: ko ? "지금 폴더의 같은 이름" : "The same name right here",
      frames: [
        folder(
          null,
          ko
            ? "내려받은 파일이 모인 폴더입니다. hostname.exe 라는 낯선 파일이 하나 섞여 있습니다."
            : "This is a folder full of downloads. Among them is a strange file named hostname.exe.",
        ),
        folder(
          "cmd",
          ko
            ? "여기서 명령 프롬프트에 hostname 을 치면 지금 폴더가 먼저라서 그 파일이 실행됩니다."
            : "Type hostname in the Command Prompt here, and that file runs: the current folder comes first.",
        ),
        folder(
          "powershell",
          ko
            ? "PowerShell 은 지금 폴더를 보지 않습니다. 같은 이름을 쳐도 윈도우의 것이 실행됩니다."
            : "PowerShell does not look in the current folder. The same name runs the one that belongs to Windows.",
        ),
        folder(
          "guarded",
          ko
            ? "정해진 이름의 변수를 하나 만들어 두면 명령 프롬프트도 지금 폴더를 건너뜁니다."
            : "If a variable with a certain name exists, the Command Prompt skips the current folder as well.",
        ),
      ],
    },
    {
      label: ko ? "따옴표 없는 빈칸" : "Blanks without quotes",
      frames: [
        quote(
          {},
          ko
            ? "빈칸이 든 경로를 따옴표 없이 적었습니다. 어디까지가 프로그램의 이름일까요?"
            : "A path with a blank was written without quotes. Where does the name of the program end?",
        ),
        quote(
          { at: 0 },
          ko
            ? "앞에서부터 빈칸마다 끊어 봅니다. 첫 후보는 C:\\my.exe 인데, 그런 파일은 없습니다."
            : "It is cut at each blank, from the front. The first candidate is C:\\my.exe, and there is no such file.",
        ),
        quote(
          { at: 1, run: pick(LINE, [REAL]) },
          ko
            ? "다음 후보가 진짜입니다. 잘 실행되니 따옴표를 빠뜨린 것을 아무도 모릅니다."
            : "The next candidate is the real one. It runs well, so nobody notices the missing quotes.",
        ),
        quote(
          { disk: both, at: 0, run: pick(LINE, both) },
          ko
            ? "누가 C:\\my.exe 를 만들어 두면 첫 후보에서 끝납니다. 엉뚱한 프로그램이 실행됩니다."
            : "If somebody creates a C:\\my.exe, it ends at the first candidate. The wrong program runs.",
        ),
        quote(
          { quoted: true, disk: both, at: 0, run: pick(`"${REAL}" one`, both) },
          ko
            ? "따옴표로 감싸면 이름이 어디서 끝나는지 분명합니다. 후보는 하나뿐입니다."
            : "Quotes make it clear where the name ends. There is only one candidate.",
        ),
      ],
    },
  ];
}

export function describe(s: WrongState): string {
  if (s.kind === "folder") {
    if (!s.shell) return "hostname.exe in the current folder and in System32; nothing typed yet";
    return `${s.shell} hostname; runs the one in ${looksHere(s.shell) ? "the current folder" : "System32"}`;
  }
  const line = s.quoted ? `"${REAL}" one` : LINE;
  const now = s.at === null ? "not cut yet" : `candidate ${candidates(line)[s.at]}`;
  return `${line}; ${now}; ${s.run ? `runs ${s.run}` : "nothing runs"}`;
}
