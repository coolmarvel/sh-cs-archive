// 실행과 source (OS-021, CASE-730). 같은 파일을 새 셸이 읽느냐 내 셸이 읽느냐로 값이 남는 곳이 갈린다.
// 파일의 줄을 읽는 셸에 실제로 적용해 가며 단계를 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 셸 하나가 가진 것: COLOR 의 값과 지금 자리 */
export interface Holds {
  color: "blue" | "red";
  cwd: string;
}

export const LINES = ["COLOR=red", "cd /srv"] as const;
export const START: Holds = { color: "blue", cwd: "/home/kim" };

/** 파일의 한 줄을 읽은 셸 */
export const read = (shell: Holds, line: number): Holds =>
  LINES[line].startsWith("cd ")
    ? { ...shell, cwd: LINES[line].slice(3) }
    : { ...shell, color: LINES[line].slice(6) as Holds["color"] };

export interface FileState {
  view: "file";
  command: string;
  mine: Holds;
  /** 스크립트를 읽으려고 새로 뜬 셸 */
  child: Holds | null;
  /** 지금 읽는 줄 */
  line: number | null;
  reader: "mine" | "child" | null;
  /** 끝에 되짚어 본다 */
  done: boolean;
}

export interface PipeState {
  view: "pipe";
  command: string;
  mine: number;
  child: number | null;
  /** 지금까지 읽은 줄 수 */
  read: number;
  done: boolean;
}

export type SourceState = FileState | PipeState;

export const ROWS = ["a", "b", "c"] as const;
export const PIPED = "cat list | while read x; do n=$((n+1)); done";
export const FED = "while read x; do n=$((n+1)); done < list";

const holds = ({ color, cwd }: Holds) => `COLOR=${color} in ${cwd}`;

export const describe = (s: SourceState): string =>
  s.view === "pipe"
    ? [
        s.command,
        `my shell n=${s.mine}`,
        s.child === null ? "no child" : `child n=${s.child}`,
        `${s.read} of ${ROWS.length} rows read`,
        ...(s.done ? ["done"] : []),
      ].join(" | ")
    : [
        s.command || "quiet",
        `my shell ${holds(s.mine)}`,
        s.child ? `child ${holds(s.child)}` : "no child",
        ...(s.line === null
          ? []
          : [`${s.reader === "mine" ? "my shell" : "child"} reads line ${s.line + 1}`]),
        ...(s.done ? ["done"] : []),
      ].join(" | ");

export function scenarios(locale: Locale): Scenario<SourceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const file = (part: Partial<FileState>, ko: string, en: string): Frame<SourceState> => ({
    state: {
      view: "file",
      command: "",
      mine: START,
      child: null,
      line: null,
      reader: null,
      done: false,
      ...part,
    },
    caption: say(ko, en),
  });
  const pipe = (part: Partial<PipeState>, ko: string, en: string): Frame<SourceState> => ({
    state: { view: "pipe", command: PIPED, mine: 0, child: null, read: 0, done: false, ...part },
    caption: say(ko, en),
  });
  const once = read(START, 0);
  const twice = read(once, 1);

  return [
    {
      label: say("실행하기", "Running it"),
      frames: [
        file(
          {},
          "set.sh 는 두 줄입니다. 내 셸에는 COLOR=blue 가 있고 자리는 /home/kim 입니다.",
          "set.sh has two lines. My shell has COLOR=blue and stands in /home/kim.",
        ),
        file(
          { command: "./set.sh", child: START },
          "파일을 실행하면 새 셸이 뜹니다. export 해 둔 COLOR 와 자리를 베껴 받습니다.",
          "Running the file starts a new shell. It gets copies of the exported COLOR and of my place.",
        ),
        file(
          { command: "./set.sh", child: once, line: 0, reader: "child" },
          "첫 줄을 읽는 것은 새 셸입니다. 새 셸의 COLOR 만 red 가 됩니다.",
          "The new shell reads the first line. Only its own COLOR becomes red.",
        ),
        file(
          { command: "./set.sh", child: twice, line: 1, reader: "child" },
          "둘째 줄도 새 셸이 읽습니다. 자리를 옮긴 것도 새 셸뿐입니다.",
          "The new shell reads the second line too, so only it moves to /srv.",
        ),
        file(
          { command: "./set.sh", done: true },
          "파일이 끝나 새 셸도 사라졌습니다. 내 셸은 처음 그대로입니다.",
          "The file ends and the new shell is gone. My shell is just as it was.",
        ),
      ],
    },
    {
      label: say("source 로 읽기", "Reading it with source"),
      frames: [
        file(
          { command: ". ./set.sh" },
          "이번에는 점(.) 을 앞에 적었습니다. source 와 같은 뜻이고, 새 셸은 뜨지 않습니다.",
          "This time a dot comes first. It means the same as source, and no new shell starts.",
        ),
        file(
          { command: ". ./set.sh", mine: once, line: 0, reader: "mine" },
          "내 셸이 첫 줄을 직접 읽습니다. 손으로 친 것과 같아 COLOR 가 red 가 됩니다.",
          "My own shell reads the first line. It is as if I typed it, so COLOR becomes red.",
        ),
        file(
          { command: ". ./set.sh", mine: twice, line: 1, reader: "mine" },
          "둘째 줄도 내 셸이 읽어 /srv 로 옮겨 갑니다.",
          "My shell reads the second line as well and moves to /srv.",
        ),
        file(
          { command: ". ./set.sh", mine: twice, done: true },
          "파일이 끝나도 바뀐 값과 자리가 남습니다. 읽은 셸이 내 셸이기 때문입니다.",
          "The file ends, and the value and the place stay, because my shell was the reader.",
        ),
      ],
    },
    {
      label: say("파이프 뒤의 반복", "A loop after a pipe"),
      frames: [
        pipe(
          {},
          "세 줄짜리 파일 list 의 줄을 셉니다. 내 셸의 n 은 0 입니다.",
          "We count the lines of list, a file with three lines. In my shell n is 0.",
        ),
        pipe(
          { child: 0 },
          "bash 는 파이프 뒤의 반복을 자식 셸에 맡깁니다. n 도 0 으로 베껴 받았습니다.",
          "bash gives the loop after a pipe to a child shell, which got its own copy of n, 0.",
        ),
        pipe(
          { child: 3, read: 3 },
          "세 줄을 읽어 자식의 n 이 3 이 됐습니다. 내 셸의 n 은 아직 0 입니다.",
          "After three lines the child's n is 3. In my shell n is still 0.",
        ),
        pipe(
          { read: 3, done: true },
          "자식이 끝나며 3 도 사라졌습니다. 여기서 n 을 찍으면 0 이 나옵니다.",
          "The child ends and the 3 is gone. Printing n here gives 0.",
        ),
        pipe(
          { command: FED, mine: 3, read: 3, done: true },
          "< 로 넣으면 자식이 필요 없습니다. 내 셸이 직접 읽어 n 이 3 으로 남습니다.",
          "Feeding the file with < needs no child. My shell reads it, and n stays 3.",
        ),
      ],
    },
  ];
}
