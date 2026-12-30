// 이름 하나에 후보가 여럿일 때 (OS-021, CASE-732). 셸은 별칭, 함수, 내장, 기억한 자리, PATH 를 차례로 본다.
// 이름을 적는 법마다 어디부터 보는지를 두고 찾기를 실제로 돌린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 셸이 이름을 찾는 곳. 위가 먼저다 */
export const PLACES = ["alias", "function", "builtin", "hash", "path"] as const;
export type Place = (typeof PLACES)[number];
/** 그 이름이 자리마다 무엇으로 적혀 있나. 없는 자리는 비워 둔다 */
export type Known = Readonly<Partial<Record<Place, string>>>;

/** 적는 법마다 보는 곳. env 는 다른 프로그램이라 셸의 것을 모른다 */
export const LOOKS: Readonly<Record<"plain" | "quoted" | "command" | "env", readonly Place[]>> = {
  plain: PLACES,
  quoted: PLACES.slice(1),
  command: PLACES.slice(2),
  env: ["path"],
};
export type Way = keyof typeof LOOKS;

/** 처음 나온 자리와 그 앞에 지나온 자리들 */
export function resolve(known: Known, way: Way): { passed: readonly Place[]; hit: Place | null } {
  const looks = LOOKS[way];
  const at = looks.findIndex((place) => known[place] !== undefined);
  return at < 0 ? { passed: looks, hit: null } : { passed: looks.slice(0, at), hit: looks[at] };
}

export interface ShellState {
  command: string;
  known: Known;
  /** 이 적는 법이 보지 않는 자리 */
  skipped: readonly Place[];
  /** 봤지만 없던 자리 */
  passed: readonly Place[];
  hit: Place | null;
  /** 방금 적어 두거나 지운 자리 */
  fresh: Place | null;
  /** 맨 아래에 적을 결과 */
  end: { text: string; ok: boolean } | null;
}

export const describe = ({ command, known, passed, hit, end }: ShellState): string =>
  [
    command || "quiet",
    `knows ${PLACES.filter((place) => known[place]).join(" ") || "nothing"}`,
    ...(passed.length ? [`not in ${passed.join(" ")}`] : []),
    ...(hit ? [`found in ${hit}`] : []),
    ...(end ? [end.text] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<ShellState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (part: Partial<ShellState>, ko: string, en: string): Frame<ShellState> => ({
    state: {
      command: "",
      known: {},
      skipped: [],
      passed: [],
      hit: null,
      fresh: null,
      end: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const byShell = say("셸이 직접 한다", "the shell does it itself");
  const done = (text: string) => ({ text, ok: true });

  const ls: Known = { alias: "ls --color=auto", path: "/usr/bin/ls" };
  const found = "/usr/bin/ls";
  const after: Known = { ...ls, hash: found };
  const typed = "ls --color=auto";

  const echo: Known = {
    alias: "printf '%s\\n'",
    function: "echo() { ... }",
    builtin: "echo",
    path: "/usr/bin/echo",
  };
  /** 적는 법 하나로 끝까지 찾기 */
  const pick = (command: string, way: Way, text: string, ko: string, en: string) => {
    const { passed, hit } = resolve(echo, way);
    return frame(
      {
        command,
        known: echo,
        skipped: PLACES.filter((place) => !LOOKS[way].includes(place)),
        passed,
        hit,
        end: done(text),
      },
      ko,
      en,
    );
  };

  const old = "/usr/local/bin/tool";
  const moved = "/usr/bin/tool";
  const stale: Known = { hash: old, path: moved };

  return [
    {
      label: say("위에서부터", "From the top"),
      frames: [
        frame(
          { command: "ls", known: ls },
          "ls 를 쳤습니다. 셸은 이 이름을 다섯 곳에서 위부터 차례로 찾습니다.",
          "We type ls. The shell looks for the name in five places, from the top down.",
        ),
        frame(
          { command: typed, known: ls, hit: "alias" },
          "별칭이 있습니다. 친 글자가 바뀌고, 바뀐 ls 로 그 아래를 찾습니다.",
          "There is an alias. It replaces what we typed, and the search goes on below with that ls.",
        ),
        frame(
          { command: typed, known: ls, skipped: ["alias"], passed: ["function", "builtin"] },
          "함수와 내장 명령 가운데에는 ls 가 없습니다.",
          "There is no ls among the functions or the built-in commands.",
        ),
        frame(
          {
            command: typed,
            known: ls,
            skipped: ["alias"],
            passed: ["function", "builtin", "hash"],
          },
          "기억한 자리도 없습니다. 이 셸에서 ls 를 처음 쓰기 때문입니다.",
          "No remembered place either, because this shell has not used ls before.",
        ),
        frame(
          {
            command: typed,
            known: ls,
            skipped: ["alias"],
            passed: ["function", "builtin", "hash"],
            hit: "path",
            end: done(found),
          },
          "마지막으로 PATH 를 뒤져 /usr/bin/ls 를 찾아 띄웁니다.",
          "Last, it searches PATH, finds /usr/bin/ls and starts it.",
        ),
        frame(
          { command: "", known: after, fresh: "hash" },
          "찾은 자리를 적어 둡니다. 다음번 ls 는 PATH 를 뒤지지 않고 여기서 끝납니다.",
          "The place is written down. The next ls ends here, without a search through PATH.",
        ),
        frame(
          {
            command: "cd /srv",
            known: { builtin: "cd" },
            passed: ["alias", "function"],
            hit: "builtin",
            end: done(byShell),
          },
          "cd 는 내장 명령입니다. 띄울 파일이 없고 셸이 직접 합니다.",
          "cd is built in. There is no file to start; the shell does it itself.",
        ),
      ],
    },
    {
      label: say("건너뛰기", "Skipping ahead"),
      frames: [
        frame(
          { known: echo },
          "echo 라는 이름이 네 곳에 있다고 합시다. 적는 법에 따라 보는 곳이 달라집니다.",
          "Say the name echo exists in four places. How we write it decides where the shell looks.",
        ),
        pick(
          "echo hi",
          "plain",
          say("별칭", "the alias"),
          "그냥 치면 별칭이 먼저입니다.",
          "Written plainly, the alias comes first.",
        ),
        pick(
          "\\echo hi",
          "quoted",
          say("함수", "the function"),
          "역슬래시나 따옴표를 붙이면 별칭으로 바꾸지 않습니다. 다음은 함수입니다.",
          "With a backslash or quotes no alias is applied. Next comes the function.",
        ),
        pick(
          "command echo hi",
          "command",
          byShell,
          "command 를 앞에 적으면 함수까지 건너뜁니다. 내장 echo 가 나옵니다.",
          "With command in front, functions are skipped too. That leaves the built-in echo.",
        ),
        pick(
          "env echo hi",
          "env",
          "/usr/bin/echo",
          "env 는 다른 프로그램이라 셸의 별칭, 함수, 내장을 모릅니다. PATH 만 뒤집니다.",
          "env is another program. It knows none of the shell's names and only searches PATH.",
        ),
      ],
    },
    {
      label: say("낡은 기억", "A stale memory"),
      frames: [
        frame(
          { known: { hash: old, path: old } },
          "tool 을 쓴 적이 있어, 셸이 /usr/local/bin/tool 이라는 자리를 기억합니다.",
          "tool has been used before, so the shell remembers its place, /usr/local/bin/tool.",
        ),
        frame(
          { known: stale, fresh: "path" },
          "tool 을 다시 깔았더니 /usr/bin 으로 옮겨 갔습니다. 셸은 모릅니다.",
          "We reinstall tool and it moves to /usr/bin. The shell has no idea.",
        ),
        frame(
          {
            command: "tool",
            known: stale,
            passed: ["alias", "function", "builtin"],
            hit: "hash",
            end: { text: "No such file or directory", ok: false },
          },
          "bash 는 기억한 자리만 열어 봅니다. PATH 에 있는데도 없다고 합니다.",
          "bash tries only the remembered place. It says there is none, although PATH has one.",
        ),
        frame(
          { command: "hash -r", known: { path: moved }, fresh: "hash" },
          "hash -r 은 기억을 모두 지웁니다. 셸을 새로 열어도 같습니다.",
          "hash -r clears everything remembered. Opening a new shell does the same.",
        ),
        frame(
          {
            command: "tool",
            known: { path: moved },
            passed: ["alias", "function", "builtin", "hash"],
            hit: "path",
            end: done(moved),
          },
          "이제 PATH 를 다시 뒤져 새 자리를 찾습니다.",
          "Now it searches PATH again and finds the new place.",
        ),
      ],
    },
  ];
}
