// 환경 변수의 복사 (OS-021, CASE-729). 셸이 든 변수 가운데 export 한 것만 자식의 목록으로 베껴진다.
// 셸과 자식의 목록을 실제로 만들어 가며 단계를 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Color = "blue" | "red" | "green";
export type Env = Readonly<{ COLOR?: Color; PATH?: string }>;

/** 셸이 든 변수. exported 면 자식에게 건넬 목록에 오른다 */
export interface Shell {
  color: Color | null;
  exported: boolean;
}

export const PATH = "/usr/bin";

/** 자식에게 건네는 목록: 표시(export)가 붙은 것만. 명령 앞에 적은 값은 이 명령에만 얹는다 */
export const handOver = (shell: Shell, extra: Env = {}): Env => ({
  ...(shell.color && shell.exported ? { COLOR: shell.color } : {}),
  PATH,
  ...extra,
});

export interface EnvState {
  /** 방금 친 명령. 비어 있으면 아직 아무것도 치지 않았다 */
  command: string;
  shell: Shell;
  /** 몇 번째로 띄운 프로그램인가. 없으면 도는 것이 없다 */
  child: { id: number; env: Env } | null;
  /** 방금 바뀐 곳 */
  now: "shell" | "list" | "copy" | "child" | null;
}

export const describe = ({ command, shell, child }: EnvState): string =>
  [
    command || "quiet",
    `shell ${shell.color ? `COLOR=${shell.color}${shell.exported ? " (exported)" : ""}` : "has no COLOR"}`,
    child
      ? `program ${child.id} got ${
          Object.entries(child.env)
            .map(([name, value]) => `${name}=${value}`)
            .join(" ") || "nothing"
        }`
      : "no program",
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<EnvState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (state: EnvState, ko: string, en: string): Frame<EnvState> => ({
    state,
    caption: say(ko, en),
  });
  const none: Shell = { color: null, exported: false };
  const own: Shell = { color: "blue", exported: false };
  const listed: Shell = { color: "blue", exported: true };
  const green: Shell = { color: "green", exported: true };
  const second = handOver(listed);

  return [
    {
      label: say("export 전과 뒤", "Before and after export"),
      frames: [
        frame(
          { command: "", shell: none, child: null, now: null },
          "셸의 변수는 두 갈래입니다. 위 칸은 셸만 알고, 아래 목록은 자식에게 건넵니다.",
          "A shell keeps two kinds of variables: ones only it knows, and a list it hands to children.",
        ),
        frame(
          { command: "COLOR=blue", shell: own, child: null, now: "shell" },
          "값을 정하기만 하면 셸만 아는 변수가 됩니다.",
          "Just setting a value makes a variable that only the shell knows.",
        ),
        frame(
          { command: "./app", shell: own, child: { id: 1, env: handOver(own) }, now: "copy" },
          "프로그램을 띄우면 아래 목록만 베껴 줍니다. COLOR 는 가지 않았습니다.",
          "Starting a program copies only the lower list. COLOR did not go along.",
        ),
        frame(
          { command: "export COLOR", shell: listed, child: null, now: "list" },
          "프로그램이 끝났습니다. export 는 COLOR 를 건넬 목록에 올립니다.",
          "The program has ended. export puts COLOR on the list to hand over.",
        ),
        frame(
          { command: "./app &", shell: listed, child: { id: 2, env: second }, now: "copy" },
          "다시 띄우니 이번에는 COLOR 도 함께 갔습니다.",
          "Started again, the program now receives COLOR as well.",
        ),
        frame(
          {
            command: "",
            shell: listed,
            child: { id: 2, env: { ...second, COLOR: "red" } },
            now: "child",
          },
          "프로그램이 제 것을 red 로 바꿨습니다. 셸의 값은 그대로 blue 입니다.",
          "The program changes its own copy to red. The shell still has blue.",
        ),
        frame(
          {
            command: "COLOR=green",
            shell: green,
            child: { id: 2, env: { ...second, COLOR: "red" } },
            now: "list",
          },
          "셸이 green 으로 바꿔도 이미 도는 프로그램은 red 그대로입니다.",
          "The shell changes to green, and the program already running stays red.",
        ),
        frame(
          { command: "./app", shell: green, child: { id: 3, env: handOver(green) }, now: "copy" },
          "새로 띄운 것은 green 을 받습니다. 목록은 태어날 때 한 번, 자식 쪽으로만 갑니다.",
          "A new one gets green. The list travels once, at birth, and only toward the child.",
        ),
      ],
    },
    {
      label: say("한 명령에만", "For one command only"),
      frames: [
        frame(
          { command: "", shell: none, child: null, now: null },
          "셸에는 COLOR 가 없습니다. 명령 하나에만 값을 주고 싶습니다.",
          "The shell has no COLOR. We want to give a value to just one command.",
        ),
        frame(
          {
            command: "COLOR=red ./app",
            shell: none,
            child: { id: 1, env: handOver(none, { COLOR: "red" }) },
            now: "copy",
          },
          "명령 앞에 적은 값은 그 프로그램이 받을 목록에만 얹힙니다.",
          "A value written before the command is added only to the list that program receives.",
        ),
        frame(
          { command: "", shell: none, child: null, now: null },
          "프로그램이 끝났습니다. 셸에는 넣은 적이 없으니 남은 것도 없습니다.",
          "The program has ended. Nothing was put in the shell, so nothing is left behind.",
        ),
        frame(
          {
            command: "env -i ./app",
            shell: none,
            child: { id: 2, env: {} },
            now: "copy",
          },
          "env -i 는 빈 목록을 건넵니다. 무엇을 건넬지는 띄우는 쪽이 정합니다.",
          "env -i hands over an empty list. The one who starts a program decides what it gets.",
        ),
      ],
    },
  ];
}
