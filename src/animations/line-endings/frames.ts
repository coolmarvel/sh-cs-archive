// 줄의 끝 (NET-025): 같은 두 줄의 다른 바이트, 윈도우에서 쓴 스크립트의 첫 줄, git 이 바꿔 주는 자리.
// 바이트와 커널이 읽는 이름은 글에서 바로 셈하고, 오류 문구는 실험에서 얻은 것이다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

const CR = 0x0d;
const LF = 0x0a;
export const isEnd = (byte: number) => byte === CR || byte === LF;
/** 줄 끝을 뺀 글자는 그대로, 줄 끝은 이름으로 */
export const nameOf = (byte: number) =>
  byte === CR ? "CR" : byte === LF ? "LF" : String.fromCharCode(byte);

export type Style = "LF" | "CRLF";
export const lines = (words: readonly string[], style: Style): number[] =>
  words.flatMap((w) => [...utf8(w), ...(style === "LF" ? [LF] : [CR, LF])]);

const WORDS = ["hi", "yo"];
export interface FileState {
  kind: "file";
  /** 바이트를 펼친 파일들 */
  shown: readonly Style[];
  /** 짚는 줄 끝 글자 */
  lit: "CR" | "LF" | null;
  /** LF 에서만 줄을 나누는 프로그램이 읽은 것 */
  read: boolean;
}
export const fileBytes = (style: Style) => lines(WORDS, style);
/** LF 에서 나눈 줄. 남은 CR 은 ^M 으로 적는다 */
export const splitAtLf = (bytes: readonly number[]): string[] =>
  String.fromCharCode(...bytes)
    .split("\n")
    .slice(0, -1)
    .map((l) => l.replace("\r", "^M"));

const SCRIPT = "#!/bin/sh";
export interface RunState {
  kind: "run";
  style: Style;
  /** open 첫 줄, name 이름을 읽음, look 찾음 */
  at: "open" | "name" | "look";
}
export const firstLine = (s: RunState) => lines([SCRIPT], s.style);
/** 커널이 #! 다음부터 LF 앞까지에서 읽은 이름. 보이지 않는 CR 은 ^M 으로 적는다 */
export const interpreter = (s: RunState) => splitAtLf(firstLine(s))[0].slice(2);
export const found = (s: RunState) => interpreter(s) === "/bin/sh";

export interface GitState {
  kind: "git";
  windows: Style | null;
  store: Style | null;
  linux: Style | null;
  /** 지금 파일이 가는 길 */
  move: "up" | "to-linux" | "to-windows" | null;
  /** .gitattributes 에 *.sh text eol=lf 가 있나 */
  rule: boolean;
}

export type LineState = FileState | RunState | GitState;

export function describe(s: LineState): string {
  if (s.kind === "file")
    return s.shown
      .map((style) => `${style}: ${fileBytes(style).map(hex).join(" ")}`)
      .concat(
        s.read ? s.shown.map((style) => splitAtLf(fileBytes(style)).join(" / ")) : [],
        "two lines",
      )
      .join(" | ");
  if (s.kind === "run")
    return `${s.style} ${s.at}: ${interpreter(s)} ${found(s) ? "exists" : "is missing"}`;
  return `windows ${s.windows ?? "-"} | store ${s.store ?? "-"} | linux ${s.linux ?? "-"}${s.rule ? " | rule" : ""}`;
}

export function scenarios(locale: Locale): Scenario<LineState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const file = (caption: string, more: Partial<FileState>): Frame<LineState> => ({
    state: { kind: "file", shown: [], lit: null, read: false, ...more },
    caption,
  });
  const both: Style[] = ["LF", "CRLF"];
  const files = [
    file(
      say(
        "파일 둘에 hi 와 yo 를 두 줄로 적었습니다. 화면에는 똑같이 보입니다.",
        "Two files hold hi and yo on two lines. On the screen they look the same.",
      ),
      {},
    ),
    file(
      say(
        "리눅스와 macOS 에서는 줄마다 끝에 0A 하나를 적습니다. 모두 6바이트입니다.",
        "Linux and macOS end each line with a single 0A. That makes 6 bytes.",
      ),
      { shown: ["LF"], lit: "LF" },
    ),
    file(
      say(
        "윈도우에서는 0D 와 0A 둘을 적습니다. 모두 8바이트입니다.",
        "Windows ends each line with two bytes, 0D and 0A. That makes 8.",
      ),
      { shown: both, lit: "CR" },
    ),
    file(
      say(
        "0A 에서만 줄을 나누는 프로그램에는 0D 가 줄에 붙어 남습니다.",
        "For a program that splits lines only at 0A, the 0D stays stuck to the line.",
      ),
      { shown: both, lit: "CR", read: true },
    ),
  ];

  const run = (style: Style, at: RunState["at"], caption: string): Frame<LineState> => ({
    state: { kind: "run", style, at },
    caption,
  });
  const runs = [
    run(
      "CRLF",
      "open",
      say(
        "run.sh 의 첫 줄입니다. 윈도우에서 저장해 줄 끝이 0D 0A 입니다.",
        "The first line of run.sh, saved on Windows. It ends with 0D 0A.",
      ),
    ),
    run(
      "CRLF",
      "name",
      say(
        "리눅스 커널은 #! 다음부터 0A 앞까지를 프로그램의 이름으로 읽습니다.",
        "The Linux kernel reads the program's name from after #! up to the 0A.",
      ),
    ),
    run(
      "CRLF",
      "look",
      say(
        "이름 끝에 0D 가 붙었습니다. 그런 파일은 없어서 실행하지 못합니다.",
        "The name has a 0D stuck to its end. No such file exists, so nothing runs.",
      ),
    ),
    run(
      "LF",
      "name",
      say(
        "0D 를 지워 줄 끝을 0A 하나로 바꾸면 이름이 /bin/sh 로 읽힙니다.",
        "Remove the 0D so the line ends with 0A alone, and the name reads /bin/sh.",
      ),
    ),
    run(
      "LF",
      "look",
      say("그 파일은 있으므로 스크립트가 실행됩니다.", "That file exists, so the script runs."),
    ),
  ];

  const base: GitState = {
    kind: "git",
    windows: null,
    store: null,
    linux: null,
    move: null,
    rule: false,
  };
  const git = (more: Partial<GitState>, caption: string): Frame<LineState> => ({
    state: { ...base, ...more },
    caption,
  });
  const gits = [
    git(
      { windows: "CRLF" },
      say(
        "윈도우에서 run.sh 를 고쳤습니다. 이 git 은 core.autocrlf 가 true 입니다.",
        "run.sh was edited on Windows. Here git has core.autocrlf set to true.",
      ),
    ),
    git(
      { windows: "CRLF", store: "LF", move: "up" },
      say(
        "커밋하면 git 이 0D 를 빼고 저장합니다. 저장소에는 LF 만 남습니다.",
        "On commit git drops the 0D bytes. The repository keeps LF only.",
      ),
    ),
    git(
      { windows: "CRLF", store: "LF", linux: "LF", move: "to-linux" },
      say(
        "이 설정이 없는 리눅스에서 받으면 저장된 그대로 LF 입니다.",
        "A Linux machine without that setting gets it as stored, with LF.",
      ),
    ),
    git(
      { windows: "CRLF", store: "LF", linux: "LF", move: "to-windows" },
      say(
        "윈도우에서 새로 받으면 git 이 0D 를 다시 붙입니다. 스크립트도 예외가 아닙니다.",
        "A fresh checkout on Windows gets the 0D bytes back. Scripts are no exception.",
      ),
    ),
    git(
      { windows: "LF", store: "LF", linux: "LF", move: "to-windows", rule: true },
      say(
        "저장소의 .gitattributes 에 *.sh 는 LF 라고 적으면 윈도우에서도 LF 로 받습니다.",
        "Say in the repository's .gitattributes that *.sh is LF, and Windows gets LF too.",
      ),
    ),
  ];

  return [
    { label: say("같은 두 줄", "The same two lines"), frames: files },
    { label: say("실행되지 않는 스크립트", "A script that won't run"), frames: runs },
    { label: say("git 이 바꿔 줄 때", "When git converts"), frames: gits },
  ];
}
