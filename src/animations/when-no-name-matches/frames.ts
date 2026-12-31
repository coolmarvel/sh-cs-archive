// 별표에 걸리는 이름이 없으면 (OS-026): 낱말이 친 그대로 남아 명령에 가고, 반복문이 한 번 돌고, find 의 답이 폴더에 따라 달라진다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { args } from "../the-shell-cuts-at-spaces/shell";

export const REMOVE = "rm *.log";
export const HERE = ["a.txt", "b.txt"] as const;
export interface NoneState {
  kind: "none";
  /** 0 친 줄, 1 견주어 봄, 2 낱말이 그대로 감, 3 rm 의 답 */
  step: 0 | 1 | 2 | 3;
}

export const LOOP = "for f in *.log";
export interface LoopState {
  kind: "loop";
  names: readonly string[];
  /** 0 목록, 1 반복문의 안을 돌림, 2 있는지 먼저 물음 */
  step: 0 | 1 | 2;
}
/** f 에 차례로 들어가는 값 */
export const turnsOf = (s: LoopState) => args(LOOP, { names: s.names }).slice(3);
export const missing = (s: LoopState) => !turnsOf(s).every((name) => s.names.includes(name));

export const FIND = { bare: "find . -name *.txt", quoted: "find . -name '*.txt'" } as const;
/** 폴더에 있는 .txt 가 없을 때, 하나일 때, 둘일 때. sub 에는 늘 d.txt 가 있다 */
export const FOLDERS = [[], ["a.txt"], ["a.txt", "b.txt"]] as const;
export const DEEP = "sub/d.txt";
export interface FindState {
  kind: "find";
  /** 채운 줄의 수. 넷째 줄은 따옴표로 감싼 것 */
  rows: number;
}
/** find 가 -name 뒤에 받는 것과 찾은 파일. 이름이 둘 이상 오면 오류다 */
export function findRow(i: number): { gets: string[]; found: string[] | null } {
  const quoted = i === FOLDERS.length;
  const names = quoted ? FOLDERS[2] : FOLDERS[i];
  const gets = args(quoted ? FIND.quoted : FIND.bare, { names }).slice(3);
  if (gets.length > 1) return { gets, found: null };
  const all = [...names, DEEP];
  return { gets, found: gets[0] === "*.txt" ? all : all.filter((name) => name === gets[0]) };
}

export type EmptyState = NoneState | LoopState | FindState;

export function describe(s: EmptyState): string {
  if (s.kind === "none")
    return `${args(REMOVE, { names: HERE }).join(" ")} ${["typed", "compared", "sent", "not found"][s.step]}`;
  if (s.kind === "loop")
    return `${s.names.join(", ")}: ${turnsOf(s).join(", ")}${["", " run", " skipped"][s.step]}`;
  return s.rows
    ? Array.from({ length: s.rows }, (_, i) => {
        const { gets, found } = findRow(i);
        return `${gets.join(" ")} = ${found ? found.join(", ") : "error"}`;
      }).join(" / ")
    : FIND.bare;
}

export function scenarios(locale: Locale): Scenario<EmptyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const none = (step: NoneState["step"], caption: string): Frame<EmptyState> => ({
    state: { kind: "none", step },
    caption,
  });
  const nones = [
    none(
      0,
      say(
        "로그를 모두 지우려고 합니다. 그런데 폴더에는 .log 로 끝나는 파일이 없습니다.",
        "You want to delete all the logs. But no file in the folder ends in .log.",
      ),
    ),
    none(
      1,
      say(
        "셸이 이름을 모두 견주었지만 걸리는 것이 없습니다.",
        "The shell compares every name, and none of them fits.",
      ),
    ),
    none(
      2,
      say(
        "이럴 때 bash 는 낱말을 친 그대로 둡니다. rm 은 *.log 라는 글자를 받습니다.",
        "In that case bash leaves the word as it was typed. rm gets the characters *.log.",
      ),
    ),
    none(
      3,
      say(
        "rm 에게는 이름이 별표로 시작하는 파일 하나입니다. 그런 파일이 없다고 답합니다.",
        "To rm, that is one file whose name starts with a star. It answers that there is no such file.",
      ),
    ),
  ];
  const loop = (
    names: readonly string[],
    step: LoopState["step"],
    caption: string,
  ): Frame<EmptyState> => ({ state: { kind: "loop", names, step }, caption });
  const loops = [
    loop(
      ["a.log", "b.log"],
      0,
      say(
        "로그마다 한 번씩 압축하는 반복문입니다. 로그가 둘이면 f 를 바꾸어 두 번 돕니다.",
        "A loop that compresses each log. With two logs it runs twice, with a new f each time.",
      ),
    ),
    loop(
      HERE,
      0,
      say(
        "로그가 하나도 없으면 별표가 그대로 남아 목록이 됩니다. 반복문은 한 번 돕니다.",
        "With no logs at all, the star itself stays and becomes the list. The loop runs once.",
      ),
    ),
    loop(
      HERE,
      1,
      say(
        "f 에는 *.log 라는 글자가 들었습니다. 압축하려던 파일이 없어 실패합니다.",
        "f holds the characters *.log. There is no such file to compress, so it fails.",
      ),
    ),
    loop(
      HERE,
      2,
      say(
        "반복문 안에서 그 이름의 파일이 있는지 먼저 묻고, 없으면 건너뛰게 합니다.",
        "So the loop first asks whether a file by that name exists, and skips it if not.",
      ),
    ),
  ];
  const find = (rows: number, caption: string): Frame<EmptyState> => ({
    state: { kind: "find", rows },
    caption,
  });
  const finds = [
    find(
      0,
      say(
        "sub 폴더에는 늘 d.txt 가 있습니다. find 에 주는 별표를 따옴표 없이 적었습니다.",
        "The folder sub always holds d.txt. We give find a star without quotes.",
      ),
    ),
    find(
      1,
      say(
        "지금 폴더에 .txt 가 없으면 별표가 남아 find 에 갑니다. 우연히 제대로 됩니다.",
        "With no .txt in the current folder, the star survives and reaches find. It works, by luck.",
      ),
    ),
    find(
      2,
      say(
        "a.txt 하나가 생기면 셸이 별표를 a.txt 로 바꿉니다. find 는 d.txt 를 말없이 빠뜨립니다.",
        "Once a.txt appears, the shell turns the star into a.txt. find silently misses d.txt.",
      ),
    ),
    find(
      3,
      say(
        "둘이 되면 이름 둘이 들어가 find 가 읽을 수 없는 줄이 됩니다. 이제야 오류가 납니다.",
        "With two, two names go in, and find cannot make sense of the line. Only now is there an error.",
      ),
    ),
    find(
      4,
      say(
        "따옴표로 감싸면 폴더에 무엇이 있든 find 가 별표를 받습니다. 셋을 모두 찾습니다.",
        "In quotes, the star reaches find whatever the folder holds. It finds all three.",
      ),
    ),
  ];
  return [
    { label: say("그대로 남는 별표", "The star stays"), frames: nones },
    { label: say("한 번 도는 반복문", "A loop that runs once"), frames: loops },
    { label: say("우연히 되던 find", "find, working by luck"), frames: finds },
  ];
}
