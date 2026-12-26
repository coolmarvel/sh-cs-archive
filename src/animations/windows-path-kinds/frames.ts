// 경로의 앞부분이 기준을 정한다 (OS-003). 첫 시나리오는 경로의 모양마다 무엇이 앞에 붙는지,
// 둘째는 명령 프롬프트가 드라이브마다 기억하는 자리와 그것을 물려받는 프로그램이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { attach, baseOf, kindOf, type PathKind, type Places } from "./model";

/** 예시 컴퓨터: 지금 있는 폴더는 C:, D: 에서 마지막으로 있던 폴더는 따로 있다 */
export const PLACES: Places = { cwd: "C:\\Users\\sh", drives: { "D:": "D:\\data" } };

/** 종류를 정한 앞부분의 길이 */
export function prefixLength(path: string): number {
  const kind = kindOf(path);
  return { absolute: 3, drive: 2, rooted: 1, unc: 2, device: 4, relative: 0 }[kind];
}

export interface ShapeState {
  kind: "shape";
  path: string;
  type: PathKind;
  /** 앞에 붙는 것. 없으면 빈 글자 */
  base: string;
  result: string;
}

export interface ShellState {
  kind: "shell";
  /** 누가 경로를 묻나 */
  who: "prompt" | "program" | "desktop";
  /** 창에 보이는 줄 */
  line: string;
  places: Places;
  result: string;
}

export type KindsState = ShapeState | ShellState;

export const ASKED = "D:report.txt";

const shape = (path: string): ShapeState => ({
  kind: "shape",
  path,
  type: kindOf(path),
  base: baseOf(path, PLACES),
  result: attach(path, PLACES),
});

const shell = (
  who: ShellState["who"],
  line: string,
  d: string | null,
  cwd = "C:\\Windows",
): ShellState => {
  const places: Places = { cwd, drives: d === null ? {} : { "D:": d } };
  return { kind: "shell", who, line, places, result: attach(ASKED, places) };
};

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: KindsState): string {
  if (s.kind === "shape")
    return `${s.path} | ${s.type} | attached ${s.base || "nothing"} | ${s.result}`;
  return `${s.who} | ${s.line} | D: remembers ${s.places.drives["D:"] ?? "nothing"} | ${ASKED} = ${s.result}`;
}

export function scenarios(locale: Locale): Scenario<KindsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: KindsState, ko: string, en: string): Frame<KindsState> => ({
    state,
    caption: say(ko, en),
  });
  return [
    {
      label: say("경로의 모양", "Shapes of a path"),
      frames: [
        step(
          shape("C:\\temp\\log.txt"),
          "C:\\ 로 시작하면 뿌리부터 다 적은 경로입니다. 앞에 붙는 것이 없습니다.",
          "A path that begins with C:\\ is written out from the root. Nothing is put in front of it.",
        ),
        step(
          shape("notes.txt"),
          "이름으로 시작하면 지금 있는 폴더가 통째로 붙습니다.",
          "A path that begins with a name gets the whole current folder in front.",
        ),
        step(
          shape("\\temp\\log.txt"),
          "\\ 하나로 시작하면 지금 있는 드라이브의 문자만 붙습니다.",
          "A path that begins with a single \\ gets only the letter of the current drive.",
        ),
        step(
          shape("D:report.txt"),
          "D: 뒤에 \\ 가 없으면 D: 의 뿌리가 아닙니다. D: 가 기억하는 폴더가 붙습니다.",
          "No \\ after D: means it is not the root of D:. The folder remembered for D: is put in front.",
        ),
        step(
          shape("C:temp\\log.txt"),
          "C:\\temp\\log.txt 에서 \\ 하나가 빠졌을 뿐인데 다른 파일입니다. 흔한 버그입니다.",
          "One \\ less than in C:\\temp\\log.txt, and it is another file. This is a common bug.",
        ),
        step(
          shape("\\\\server\\share\\a.txt"),
          "\\\\ 로 시작하면 다른 컴퓨터의 공유 폴더입니다. 역시 붙는 것이 없습니다.",
          "Two \\\\ mean a shared folder on another computer. Again nothing is put in front.",
        ),
      ],
    },
    {
      label: say("D: 의 자리", "The place on D:"),
      frames: [
        step(
          shell("prompt", "C:\\Windows>", null),
          "명령 프롬프트가 C:\\Windows 에 있습니다. D: 의 자리가 없으면 뿌리로 칩니다.",
          "The Command Prompt is in C:\\Windows. With no place kept for D:, the root of D: counts.",
        ),
        step(
          shell("prompt", "C:\\Windows>cd D:\\data", "D:\\data"),
          "cd D:\\data 를 쳐도 지금 자리는 C: 그대로입니다. D: 의 자리만 바뀝니다.",
          "After cd D:\\data we are still on C:. Only the place kept for D: has changed.",
        ),
        step(
          shell("prompt", "C:\\Windows>cd D:\\logs", "D:\\logs"),
          "D: 의 자리를 한 번 더 옮기면 똑같은 글자가 다른 파일을 가리킵니다.",
          "Move the place on D: once more, and the very same text names another file.",
        ),
        step(
          shell("program", "C:\\Windows>app.exe", "D:\\logs"),
          "이 창에서 띄운 프로그램은 드라이브마다의 자리까지 물려받습니다.",
          "A program started from this window inherits the places kept for each drive.",
        ),
        step(
          // 탐색기에서 두 번 누르면 그 파일이 든 폴더에서 시작한다
          shell("desktop", "app.exe", null, "C:\\Users\\sh\\Desktop"),
          "바탕 화면에서 띄우면 그 기억이 없습니다. 이번에는 D: 의 뿌리입니다.",
          "Started from the desktop, it has no such memory. This time it is the root of D:.",
        ),
      ],
    },
  ];
}
