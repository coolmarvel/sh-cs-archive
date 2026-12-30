// 환경에 둔 비밀 (OS-021, CASE-735). 인자, 환경, 파일은 읽을 수 있는 사람과 따라가는 곳이 다르다.
// 누가 무엇을 읽을 수 있는지의 규칙으로 보이는 것을 실제로 셈한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "lee" | "kim" | "root";
/** 비밀을 두는 자리 */
export type Way = "args" | "env" | "file";
export const SECRET = "hunter2";
export const PID = 4021;

/** 읽을 수 있나: 인자는 누구나, 환경과 권한 600 짜리 파일은 주인과 root 만 */
export const canRead = (what: Way, who: Who): boolean => what === "args" || who !== "lee";

/** 비밀을 건네는 법마다 프로그램의 인자와 환경 */
export const HANDED: Record<Way, { args: string; env: string }> = {
  args: { args: `tool --password=${SECRET}`, env: "PATH=/usr/bin" },
  env: { args: "tool", env: `SECRET=${SECRET}` },
  file: { args: "tool", env: "KEY_FILE=/etc/tool.key" },
};

export interface Look {
  who: Who;
  /** 무엇을 보려고 친 말 */
  how: string;
  sees: string;
  /** 비밀이 보였다 */
  open: boolean;
}

/** 한 사람이 한 자리를 들여다본 결과 */
export function look(who: Who, what: Way, way: Way): Look {
  const how =
    what === "args" ? "ps aux" : what === "env" ? `cat /proc/${PID}/environ` : "cat /etc/tool.key";
  if (!canRead(what, who)) return { who, how, sees: "Permission denied", open: false };
  const sees = what === "file" ? SECRET : HANDED[way][what];
  return { who, how, sees, open: sees.includes(SECRET) };
}

export interface SecretState {
  way: Way;
  /** 프로그램이 돌고 있나 */
  looks: readonly Look[];
  /** 프로그램이 띄운 다른 프로그램이 받은 것 */
  child: string | null;
  /** 비밀이 적힌 채 남은 기록 */
  trace: { file: string; text: string } | null;
  /** 프로그램이 파일을 열어 읽었다 */
  opened: boolean;
}

export const describe = ({ way, looks, child, trace, opened }: SecretState): string =>
  [
    `secret in ${way}`,
    ...(opened ? ["tool reads the file"] : []),
    ...looks.map(({ who, sees }) => `${who} sees ${sees}`),
    ...(child ? [`child got ${child}`] : []),
    ...(trace ? [`${trace.file}: ${trace.text}`] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<SecretState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (
    way: Way,
    part: Partial<SecretState>,
    ko: string,
    en: string,
  ): Frame<SecretState> => ({
    state: { way, looks: [], child: null, trace: null, opened: false, ...part },
    caption: say(ko, en),
  });
  const all: readonly Who[] = ["lee", "kim", "root"];
  const env = HANDED.env.env;
  const path = HANDED.file.env;

  return [
    {
      label: say("인자로 주면", "As an argument"),
      frames: [
        frame(
          "args",
          {},
          "비밀번호를 인자로 주어 tool 을 띄웠습니다. kim 이 띄운 프로그램입니다.",
          "tool was started with the password as an argument. kim started it.",
        ),
        frame(
          "args",
          { looks: [look("lee", "args", "args")] },
          "같은 컴퓨터를 쓰는 lee 가 ps 를 칩니다. 비밀번호가 그대로 보입니다.",
          "lee, who uses the same computer, runs ps. The password is there in plain sight.",
        ),
        frame(
          "args",
          { looks: all.map((who) => look(who, "args", "args")) },
          "lee 만이 아닙니다. 도는 프로그램의 인자는 이 컴퓨터의 누구나 읽을 수 있습니다.",
          "It is not just lee. Everyone on this computer can read the arguments of a running program.",
        ),
        frame(
          "args",
          {
            looks: all.map((who) => look(who, "args", "args")),
            trace: { file: "~/.bash_history", text: HANDED.args.args },
          },
          "친 줄은 셸을 닫을 때 kim 의 기록 파일에 적힙니다. 프로그램이 끝나도 남습니다.",
          "When the shell closes, the line goes into kim's history file. It stays after the program ends.",
        ),
      ],
    },
    {
      label: say("환경으로 주면", "In the environment"),
      frames: [
        frame(
          "env",
          {},
          "이번에는 환경 변수로 건넸습니다. 인자에는 비밀이 없습니다.",
          "This time it is handed over as an environment variable. The arguments hold no secret.",
        ),
        frame(
          "env",
          { looks: [look("lee", "args", "env")] },
          "lee 의 ps 에는 프로그램 이름만 나옵니다.",
          "In lee's ps there is only the name of the program.",
        ),
        frame(
          "env",
          { looks: [look("lee", "env", "env")] },
          "환경을 직접 열어 보려 해도 거절됩니다. 주인과 root 만 읽을 수 있습니다.",
          "Trying to open the environment directly is refused. Only the owner and root may read it.",
        ),
        frame(
          "env",
          { looks: all.map((who) => look(who, "env", "env")) },
          "kim 과 root 에게는 보입니다. kim 으로 도는 다른 프로그램도 읽을 수 있습니다.",
          "kim and root can see it, and so can any other program running as kim.",
        ),
        frame(
          "env",
          { child: env },
          "tool 이 띄우는 프로그램은 환경을 통째로 물려받습니다. 필요 없는 비밀도 갑니다.",
          "A program that tool starts inherits the whole environment, secret included.",
        ),
        frame(
          "env",
          { child: env, trace: { file: "error.log", text: env } },
          "오류가 날 때 환경을 모두 적는 프로그램이라면 로그에도 남습니다.",
          "If a program writes out its whole environment when it fails, the log keeps it too.",
        ),
      ],
    },
    {
      label: say("파일에 두면", "In a file"),
      frames: [
        frame(
          "file",
          {},
          "환경에는 파일의 자리만 적습니다. 비밀은 주인만 읽는 파일에 있습니다.",
          "The environment holds only where the file is. The secret is in a file only its owner reads.",
        ),
        frame(
          "file",
          { opened: true },
          "tool 이 파일을 열어 읽습니다. 비밀은 이 파일과 tool 의 메모리에만 있습니다.",
          "tool opens the file and reads it. The secret is only in this file and in the memory of tool.",
        ),
        frame(
          "file",
          { opened: true, looks: [look("lee", "file", "file")] },
          "lee 가 파일을 열려고 하면 거절됩니다.",
          "When lee tries to open the file, it is refused.",
        ),
        frame(
          "file",
          { opened: true, child: path },
          "tool 이 띄운 프로그램이 받는 것은 자리뿐입니다. 환경을 적은 로그가 남아도 같습니다.",
          "A program that tool starts receives only the place. The same goes for a log of the environment.",
        ),
      ],
    },
  ];
}
