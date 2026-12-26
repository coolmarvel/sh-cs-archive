// cron 이 명령에 주는 환경 (OS-012). 첫 시나리오는 PATH 로 명령을 찾는 과정이고, 둘째는 명령 칸의 % 다.
// 찾기와 자르기를 실제로 돌린다. 자르기는 데비안 cron 3.0pl1 의 do_command.c 를 옮긴 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 디렉터리마다 든 실행 파일 */
export const DISK: Record<string, readonly string[]> = {
  "/opt/tool/bin": ["report"],
  "/usr/bin": ["date", "tar"],
  "/bin": ["sh"],
};
export const DIRS = Object.keys(DISK);

/** 셸이 명령 이름을 찾는 순서. 이름에 / 가 있으면 PATH 를 보지 않는다 */
export function search(command: string, path: string): { tried: string[]; found: string | null } {
  if (command.includes("/")) {
    const dir = command.slice(0, command.lastIndexOf("/"));
    const name = command.slice(command.lastIndexOf("/") + 1);
    return { tried: [], found: DISK[dir]?.includes(name) ? dir : null };
  }
  const tried: string[] = [];
  for (const dir of path.split(":")) {
    if (DISK[dir]?.includes(command)) return { tried, found: dir };
    tried.push(dir);
  }
  return { tried, found: null };
}

/** cron 이 명령 칸을 자르는 법: 첫 % 앞이 명령, 뒤가 표준 입력이고 그 안의 % 는 줄바꿈이다 */
export function splitCommand(text: string): { command: string; input: string | null } {
  let command = "";
  let i = 0;
  for (; i < text.length; i++) {
    if (text[i] === "\\" && (text[i + 1] === "%" || text[i + 1] === "\\")) command += text[++i];
    else if (text[i] === "%") break;
    else command += text[i];
  }
  if (i === text.length) return { command, input: null };
  const rest = text.slice(i + 1);
  return { command, input: rest.replace(/(\\)?%/g, (_, escaped) => (escaped ? "%" : "\n")) };
}

export interface PathState {
  kind: "path";
  who: "terminal" | "cron";
  command: string;
  path: string;
  /** 표의 맨 위에 적은 PATH 줄 */
  setting: string | null;
  tried: string[];
  found: string | null;
  /** 찾기를 마쳤나 */
  done: boolean;
}

export interface PercentState {
  kind: "percent";
  /** crontab 의 명령 칸 */
  text: string;
  /** 자른 결과. 아직 자르지 않았으면 null */
  parts: { command: string; input: string | null } | null;
  result: "none" | "error" | "ok";
}

export type EnvState = PathState | PercentState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: EnvState): string {
  if (s.kind === "percent") {
    const parts = s.parts
      ? ` | command: ${s.parts.command}${s.parts.input === null ? "" : ` | stdin: ${s.parts.input}`}`
      : "";
    return `${s.text}${parts}${s.result === "none" ? "" : ` | ${s.result}`}`;
  }
  const looked = s.tried.length ? ` | not in ${s.tried.join(", ")}` : "";
  const end = !s.done ? "" : s.found ? ` | found in ${s.found}` : " | not found";
  return `${s.who} runs ${s.command} | PATH=${s.path}${looked}${end}`;
}

const LONG = "/opt/tool/bin:/usr/bin:/bin";
const SHORT = "/usr/bin:/bin";
const BACKUP = "tar czf b-$(date +%F).tgz data";

export function scenarios(locale: Locale): Scenario<EnvState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: EnvState, ko: string, en: string): Frame<EnvState> => ({
    state,
    caption: say(ko, en),
  });
  const ask = (who: PathState["who"], path: string, command = "report"): PathState => ({
    kind: "path",
    who,
    command,
    path,
    setting: null,
    tried: [],
    found: null,
    done: false,
  });
  const run = (state: PathState): PathState => ({
    ...state,
    ...search(state.command, state.path),
    done: true,
  });
  const cut = (text: string, result: PercentState["result"]): PercentState => ({
    kind: "percent",
    text,
    parts: splitCommand(text),
    result,
  });
  const literal = "/opt/tool/bin:$PATH";

  return [
    {
      label: "PATH",
      frames: [
        step(
          ask("terminal", LONG),
          "report 는 /opt/tool/bin 에 있습니다. 터미널의 셸은 PATH 를 차례로 찾아봅니다.",
          "report lives in /opt/tool/bin. The shell in a terminal searches PATH in order.",
        ),
        step(
          run(ask("terminal", LONG)),
          "첫 곳에서 찾았습니다. 로그인할 때 읽은 ~/.profile 이 이 디렉터리를 PATH 에 넣어 두었습니다.",
          "Found in the first one: ~/.profile, read at login, had put this directory into PATH.",
        ),
        step(
          ask("cron", SHORT),
          "이제 cron 이 띄웁니다. 로그인하지 않으므로 ~/.profile 을 읽지 않고, PATH 가 짧습니다.",
          "Now cron starts it. There is no login, so ~/.profile is not read and PATH is short.",
        ),
        step(
          run(ask("cron", SHORT)),
          "적힌 두 곳에는 없습니다. 파일은 그대로 있는데 not found 로 끝납니다.",
          "Neither of the two has it. The file is still there, yet the job ends with not found.",
        ),
        step(
          run(ask("cron", SHORT, "/opt/tool/bin/report")),
          "고치는 법 하나. 절대 경로로 적으면 PATH 를 찾을 필요가 없습니다.",
          "One fix: write the absolute path, and PATH does not have to be searched.",
        ),
        step(
          { ...run(ask("cron", LONG)), setting: LONG },
          "고치는 법 둘. 표의 맨 위에 PATH= 를 적으면 아래 줄들이 그 값을 받습니다.",
          "Another fix: a PATH= line at the top of the table. The lines below receive it.",
        ),
        step(
          { ...run(ask("cron", literal, "date")), setting: literal },
          "$PATH 를 이어 붙이면 안 됩니다. 글자 그대로 남아 이번에는 date 를 찾지 못합니다.",
          "Do not append $PATH. It stays as plain text, and now date cannot be found.",
        ),
      ],
    },
    {
      label: say("% 는 줄바꿈", "% is a newline"),
      frames: [
        step(
          { kind: "percent", text: BACKUP, parts: null, result: "none" },
          "날짜를 넣은 이름으로 묶는 명령입니다. 터미널에서는 잘 됩니다.",
          "This command packs data under a dated name. It works in a terminal.",
        ),
        step(
          cut(BACKUP, "none"),
          "cron 은 첫 % 에서 자릅니다. 앞쪽만 명령이 되고, 뒤쪽은 명령의 표준 입력이 됩니다.",
          "cron cuts at the first %. Only the front is the command; the rest becomes its input.",
        ),
        step(
          cut(BACKUP, "error"),
          "괄호가 닫히지 않은 명령이라 셸이 문법 오류를 내고 끝납니다.",
          "The parenthesis is never closed, so the shell reports a syntax error and quits.",
        ),
        step(
          cut(BACKUP.replace("%", "\\%"), "ok"),
          "% 앞에 역슬래시를 붙이면 자르지 않습니다. 셸은 역슬래시가 빠진 온전한 명령을 받습니다.",
          "A backslash before % stops the cut. The shell receives the whole command without it.",
        ),
        step(
          cut("/opt/app/backup.sh", "ok"),
          "명령이 길면 스크립트 파일로 옮깁니다. 파일 안의 % 는 cron 이 건드리지 않습니다.",
          "Better still, move a long command into a script. cron does not touch % in there.",
        ),
      ],
    },
  ];
}
