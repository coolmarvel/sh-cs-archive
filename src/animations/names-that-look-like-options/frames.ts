// 빼기로 시작하는 이름 (OS-026): 별표가 편 이름 -rf 를 rm 이 옵션으로 읽는다. -- 나 ./ 를 앞에 두면 이름으로 읽는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { args } from "../the-shell-cuts-at-spaces/shell";

export const LINES = ["rm *", "rm -- *", "rm ./*"] as const;
/** 폴더에 있는 것. box 만 폴더다 */
export const HERE = ["-rf", "a.txt", "box"] as const;
export const isFolder = (name: string) => name === "box";

export type Role = "command" | "option" | "end" | "name";
/** rm 이 낱말마다 무엇으로 읽나. GNU 의 rm 은 옵션을 어느 자리에서나 찾고, -- 뒤로는 모두 이름으로 본다 */
export function rolesOf(words: readonly string[]): Role[] {
  const end = words.indexOf("--");
  return words.map((word, i) => {
    if (i === 0) return "command";
    if (i === end) return "end";
    return /^-./.test(word) && (end < 0 || i < end) ? "option" : "name";
  });
}

export interface DashState {
  way: 0 | 1 | 2;
  /** 0 친 줄, 1 별표를 이름으로, 2 rm 이 읽음, 3 지움, 4 남은 것 */
  step: 0 | 1 | 2 | 3 | 4;
}
export function wordsOf({ way, step }: DashState): string[] {
  const names = way === 2 ? HERE.map((name) => `./${name}`) : HERE;
  return args(LINES[way], step ? { names } : {});
}
/** rm 이 지우는 것. 폴더는 -r 이 있을 때만 지운다 */
export function goneIn(s: DashState): string[] {
  if (s.step < 3) return [];
  const words = wordsOf(s);
  const roles = rolesOf(words);
  const deep = words.some((word, i) => roles[i] === "option" && word.includes("r"));
  const listed = words.filter((_, i) => roles[i] === "name").map((word) => word.replace("./", ""));
  return listed.filter((name) => deep || !isFolder(name));
}

export function describe(s: DashState): string {
  const words = wordsOf(s);
  const roles = rolesOf(words);
  const read = s.step < 2 ? words : words.map((word, i) => `${word} (${roles[i]})`);
  const left = HERE.filter((name) => !goneIn(s).includes(name));
  return `${read.join(" ")}${s.step > 2 ? `; left: ${left.join(", ")}${s.step === 4 ? "." : ""}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<DashState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const way = (n: DashState["way"], captions: readonly string[]): Frame<DashState>[] =>
    captions.map((caption, i) => ({ state: { way: n, step: i as DashState["step"] }, caption }));
  return [
    {
      label: say("rm 에 별표만", "rm with a bare star"),
      frames: way(0, [
        say(
          "폴더에 -rf 라는 파일이 있습니다. 파일만 지울 생각으로 rm 뒤에 별표를 칩니다.",
          "There is a file called -rf in the folder. You type rm and a star, to delete just the files.",
        ),
        say(
          "별표에는 세 이름이 모두 걸립니다. 빼기로 시작해도 이름은 이름입니다.",
          "All three names fit the star. A name that starts with a dash is still a name.",
        ),
        say(
          "rm 은 받은 글자만 봅니다. 파일 이름이던 -rf 를 옵션으로 읽습니다.",
          "rm only sees the characters it was given. It reads -rf, the name of a file, as options.",
        ),
        say(
          "-r 은 폴더째, -f 는 묻지 말고 지우라는 뜻입니다. box 가 통째로 사라집니다.",
          "-r means folders too, and -f means do not ask. box disappears with everything in it.",
        ),
        say(
          "남은 것은 -rf 하나입니다. 옵션으로 읽혀 지울 이름에 들지 않았습니다.",
          "Only -rf is left. rm took it as options, so it was never on the list of names to delete.",
        ),
      ]),
    },
    {
      label: say("-- 를 앞에", "-- in front"),
      frames: way(1, [
        say(
          "별표 앞에 -- 를 넣었습니다. 옵션은 여기까지라고 알리는 표시입니다.",
          "This time there is a -- before the star. It marks the end of the options.",
        ),
        say(
          "셸은 별표를 똑같이 이름 셋으로 바꿉니다. -- 는 건드리지 않고 넘깁니다.",
          "The shell turns the star into the same three names. It leaves -- alone and hands it over.",
        ),
        say(
          "rm 은 -- 뒤의 낱말을 모두 이름으로 읽습니다. 이제 -rf 도 이름입니다.",
          "rm reads every word after -- as a name. Now -rf is a name too.",
        ),
        say(
          "파일 둘이 지워지고 box 는 남습니다. 옵션이 없으면 rm 은 폴더를 지우지 않습니다.",
          "The two files are gone and box stays. Without an option, rm does not delete a folder.",
        ),
      ]),
    },
    {
      label: say("./ 를 앞에", "./ in front"),
      frames: way(2, [
        say(
          "별표 앞에 ./ 를 붙였습니다. ./ 는 지금 있는 폴더를 뜻합니다.",
          "Now ./ is attached to the front of the star. It means the current folder.",
        ),
        say(
          "그러면 셸이 바꿔 넣는 이름도 모두 ./ 로 시작합니다.",
          "Then the names the shell puts in all start with ./ as well.",
        ),
        say(
          "빼기로 시작하는 낱말이 하나도 없습니다. rm 은 셋 다 이름으로 읽습니다.",
          "Not one word starts with a dash. rm reads all three as names.",
        ),
        say(
          "결과는 -- 를 넣은 것과 같습니다. -- 를 모르는 명령에도 쓸 수 있습니다.",
          "The result is the same as with --. This also works for commands that do not know --.",
        ),
      ]),
    },
  ];
}
