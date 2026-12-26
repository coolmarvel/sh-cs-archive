// 윈도우의 환경 블록 (OS-005). 프로세스마다 이름=값 목록을 따로 갖고, 자식은 태어날 때 부모의 것을 베껴 받는다.
// 첫 시나리오는 베낀 뒤의 두 목록이 남남이 되는 모습, 둘째는 배치 파일이 정한 값이 남는 창과 남지 않는 창이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Color = "blue" | "red" | "green";

/** 프로세스 하나와 그 환경 블록. 여기서는 변수 COLOR 하나만 본다 */
export interface Process {
  key: string;
  parent: string | null;
  color: Color;
}

const find = (all: readonly Process[], key: string) => all.find((p) => p.key === key)!;

/** 자식을 만든다: 부모가 지금 가진 값을 베껴 받는다 */
export const spawn = (all: readonly Process[], parent: string, key: string): Process[] => [
  ...all,
  { key, parent, color: find(all, parent).color },
];

/** 제 목록을 고친다: 다른 프로세스의 목록은 그대로다 */
export const change = (all: readonly Process[], key: string, color: Color): Process[] =>
  all.map((p) => (p.key === key ? { ...p, color } : p));

/** 끝난다: 목록도 함께 사라진다 */
export const exit = (all: readonly Process[], key: string): Process[] =>
  all.filter((p) => p.key !== key);

export interface BlockState {
  kind: "copy" | "batch";
  processes: Process[];
  /** 방금 한 일 */
  command: string;
  /** 방금 일이 일어난 프로세스 */
  now: string | null;
  /** 방금 태어난 자식 */
  born: string | null;
}

export function scenarios(locale: Locale): Scenario<BlockState>[] {
  const ko = locale === "ko";
  const frame = (
    kind: BlockState["kind"],
    processes: Process[],
    command: string,
    now: string | null,
    born: string | null,
    caption: string,
  ): Frame<BlockState> => ({ state: { kind, processes, command, now, born }, caption });

  const alone: Process[] = [{ key: "window", parent: null, color: "blue" }];
  const two = spawn(alone, "window", "first");
  const childRed = change(two, "first", "red");
  const windowGreen = change(childRed, "window", "green");
  const three = spawn(windowGreen, "window", "second");

  const shells: Process[] = [
    { key: "cmd", parent: null, color: "blue" },
    { key: "powershell", parent: null, color: "blue" },
  ];
  const cmdRed = change(shells, "cmd", "red");
  const helper = spawn(cmdRed, "powershell", "helper");
  const helperRed = change(helper, "helper", "red");
  const after = exit(helperRed, "helper");

  return [
    {
      label: ko ? "베껴 받는 목록" : "A copied list",
      frames: [
        frame(
          "copy",
          alone,
          "set COLOR=blue",
          "window",
          null,
          ko
            ? "명령 창이 COLOR=blue 를 갖고 있습니다. 이런 목록이 프로세스마다 하나씩 있습니다."
            : "This command window holds COLOR=blue. Every process has such a list of its own.",
        ),
        frame(
          "copy",
          two,
          "app1.exe",
          "first",
          "first",
          ko
            ? "창에서 프로그램을 띄우면 목록을 통째로 베껴 줍니다. 지금은 둘이 같습니다."
            : "A program started from the window receives a copy of the whole list. For now both are the same.",
        ),
        frame(
          "copy",
          childRed,
          "COLOR=red",
          "first",
          null,
          ko
            ? "프로그램이 제 것을 red 로 바꿨습니다. 창의 값은 그대로 blue 입니다."
            : "The program changes its own to red. The value of the window is still blue.",
        ),
        frame(
          "copy",
          windowGreen,
          "set COLOR=green",
          "window",
          null,
          ko
            ? "이번에는 창이 green 으로 바꿨습니다. 이미 떠 있는 프로그램은 그대로 red 입니다."
            : "Now the window changes to green. The program that is already running stays red.",
        ),
        frame(
          "copy",
          three,
          "app2.exe",
          "second",
          "second",
          ko
            ? "새로 띄운 프로그램만 green 을 받습니다. 값은 태어날 때 한 번만 건너갑니다."
            : "Only a newly started program gets green. Values are handed over once, at birth.",
        ),
      ],
    },
    {
      label: ko ? "배치 파일로 바꾸기" : "Changed by a batch file",
      frames: [
        frame(
          "batch",
          shells,
          "color.cmd: set COLOR=red",
          null,
          null,
          ko
            ? "COLOR 를 red 로 바꾸는 배치 파일입니다. 두 창에서 한 번씩 실행해 봅니다."
            : "A batch file that sets COLOR to red. We run it once in each of two windows.",
        ),
        frame(
          "batch",
          cmdRed,
          "color.cmd",
          "cmd",
          null,
          ko
            ? "명령 프롬프트는 배치 파일을 제 안에서 읽습니다. 그래서 창의 값이 바뀝니다."
            : "The Command Prompt reads the batch file itself, so the value of the window changes.",
        ),
        frame(
          "batch",
          helper,
          ".\\color.cmd",
          "helper",
          "helper",
          ko
            ? "PowerShell 은 배치 파일을 맡길 명령 프롬프트를 자식으로 띄웁니다. 값을 베껴 줍니다."
            : "PowerShell starts a Command Prompt as its child to do the job, and hands it a copy.",
        ),
        frame(
          "batch",
          helperRed,
          "set COLOR=red",
          "helper",
          null,
          ko
            ? "배치 파일이 바꾼 것은 자식의 사본입니다. PowerShell 의 값은 blue 입니다."
            : "What the batch file changes is the child's copy. The value in PowerShell is blue.",
        ),
        frame(
          "batch",
          after,
          "echo $Env:COLOR",
          "powershell",
          null,
          ko
            ? "자식이 끝나면 사본도 사라집니다. PowerShell 에는 아무것도 남지 않았습니다."
            : "When the child ends, its copy goes with it. Nothing is left in PowerShell.",
        ),
      ],
    },
  ];
}

export function describe(s: BlockState): string {
  const list = s.processes
    .map((p) => `${p.key}${p.parent ? ` (child of ${p.parent})` : ""} COLOR=${p.color}`)
    .join(", ");
  return `${s.command}; ${list}${s.born ? `; ${s.born} just started` : ""}`;
}
