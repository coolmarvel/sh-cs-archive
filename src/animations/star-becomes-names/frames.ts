// 별표는 셸이 이름으로 바꾼다 (OS-026): 폴더의 이름을 하나씩 견주고, 걸리지 않는 이름을 보고, 따옴표로 싸서 find 에게 넘긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { args, fits, typed } from "../the-shell-cuts-at-spaces/shell";

export const REMOVE = "rm *.txt";
export const LIST = "ls *.txt";
export const HERE = ["a.txt", "b.txt", "c.log", "notes"] as const;
export const ODD = ["a.txt", ".old.txt", "B.TXT", "c.txt.bak", "sub/d.txt"] as const;

/** 앞의 seen 개까지 견주었을 때 걸린 이름 */
const caught = (line: string, names: readonly string[]) => {
  const pattern = typed(line)[1];
  return names.filter((name) => fits(pattern, name));
};

export interface MatchState {
  kind: "match";
  odd: boolean;
  /** 견주어 본 이름의 수 */
  seen: number;
  /** 별표 자리에 이름을 넣었나, 명령이 돌았나 */
  put: boolean;
  ran: boolean;
}
export const lineOf = (s: MatchState) => (s.odd ? LIST : REMOVE);
export const namesOf = (s: MatchState): readonly string[] => (s.odd ? ODD : HERE);
export const hitsOf = (s: MatchState) => caught(lineOf(s), namesOf(s).slice(0, s.seen));
/** 별표 자리에 이름을 넣기 전에는 친 그대로다 */
export const wordsOf = (s: MatchState) => args(lineOf(s), { names: s.put ? namesOf(s) : [] });

export const FIND = "find . -name '*.txt'";
export const ROOMS = [
  { name: ".", files: ["a.txt", "c.log"] },
  { name: "sub", files: ["d.txt"] },
] as const;
export interface FindState {
  kind: "find";
  /** 0 친 줄, 1 find 가 받은 인자, 2 지금 폴더를 봄, 3 sub 를 봄, 4 찾은 것 */
  step: 0 | 1 | 2 | 3 | 4;
}
/** find 는 폴더마다 이름만 떼어 제 손으로 견준다 */
export const foundIn = (room: 0 | 1) => {
  const pattern = typed("ls " + args(FIND)[3])[1];
  return ROOMS[room].files.filter((name) => fits(pattern, name));
};

export type StarState = MatchState | FindState;

export function describe(s: StarState): string {
  if (s.kind === "find") {
    if (s.step < 2)
      return s.step === 0
        ? FIND
        : args(FIND)
            .map((word) => `[${word}]`)
            .join(" ");
    const found = [foundIn(0), s.step > 2 ? foundIn(1) : []].flat();
    return `find: ${found.join(", ")}${s.step === 4 ? " done" : ""}`;
  }
  if (s.put) return `${wordsOf(s).join(" ")}${s.ran ? " ran" : ""}`;
  return `${lineOf(s)}: ${s.seen} compared, ${hitsOf(s).join(", ") || "none"}`;
}

export function scenarios(locale: Locale): Scenario<StarState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const match = (
    seen: number,
    caption: string,
    { odd = false, put = false, ran = false } = {},
  ): Frame<StarState> => ({ state: { kind: "match", odd, seen, put, ran }, caption });
  const matches = [
    match(
      0,
      say(
        "이름이 .txt 로 끝나는 파일을 모두 지우려고 별표를 씁니다.",
        "To delete every file whose name ends in .txt, you use a star.",
      ),
    ),
    match(
      1,
      say(
        "셸이 폴더의 이름을 읽어 하나씩 견줍니다. 별표는 아무 글자나 됩니다. a.txt 는 걸립니다.",
        "The shell reads the names in the folder and compares each one. The star can be any characters. a.txt fits.",
      ),
    ),
    match(2, say("b.txt 도 .txt 로 끝나니 걸립니다.", "b.txt ends in .txt as well, so it fits.")),
    match(
      4,
      say(
        "c.log 와 notes 는 .txt 로 끝나지 않아 걸리지 않습니다.",
        "c.log and notes do not end in .txt, so they do not fit.",
      ),
    ),
    match(
      4,
      say(
        "별표가 든 낱말 자리에 걸린 이름들이 차례대로 들어갑니다.",
        "The names that fit take the place of the word with the star, in order.",
      ),
      { put: true },
    ),
    match(
      4,
      say(
        "rm 은 이름 둘을 받아 지웁니다. 별표가 있었다는 것은 모릅니다.",
        "rm gets two names and deletes them. It never learns that there was a star.",
      ),
      { put: true, ran: true },
    ),
  ];
  const odd = [
    match(
      0,
      say(
        "모두 txt 나 TXT 가 든 이름입니다. 별표에는 몇이나 걸릴까요?",
        "All of these names have txt or TXT in them. How many of them fit the star?",
      ),
      { odd: true },
    ),
    match(1, say("a.txt 는 걸립니다.", "a.txt fits."), { odd: true }),
    match(
      2,
      say(
        ".old.txt 는 점으로 시작하는 숨은 파일입니다. 별표는 맨 앞의 점에는 걸리지 않습니다.",
        ".old.txt starts with a dot, so it is hidden. The star does not fit a dot at the front.",
      ),
      { odd: true },
    ),
    match(
      3,
      say(
        "B.TXT 는 대문자입니다. 리눅스의 셸은 큰 글자와 작은 글자를 다르게 봅니다.",
        "B.TXT is in capitals. A shell on Linux treats capital and small letters as different.",
      ),
      { odd: true },
    ),
    match(
      4,
      say(
        "c.txt.bak 은 뒤에 .bak 이 더 있습니다. 이름 전체가 맞아야 걸립니다.",
        "c.txt.bak has .bak after it. The whole name has to fit.",
      ),
      { odd: true },
    ),
    match(
      5,
      say(
        "sub 안의 d.txt 도 빠집니다. 별표는 / 를 넘지 않습니다. 걸린 것은 a.txt 하나입니다.",
        "d.txt inside sub is left out too, because the star never crosses a slash. Only a.txt fits.",
      ),
      { odd: true, put: true },
    ),
  ];
  const find = (step: FindState["step"], caption: string): Frame<StarState> => ({
    state: { kind: "find", step },
    caption,
  });
  const finds = [
    find(
      0,
      say(
        "find 는 폴더 속까지 찾아 주는 명령입니다. 이번에는 별표를 따옴표로 감쌌습니다.",
        "find is a command that also looks inside folders. This time the star is wrapped in quotes.",
      ),
    ),
    find(
      1,
      say(
        "따옴표 안의 별표를 셸은 건드리지 않습니다. find 가 별표를 그대로 받습니다.",
        "The shell leaves a star inside quotes alone. find receives the star itself.",
      ),
    ),
    find(
      2,
      say(
        "이제 견주는 것은 find 입니다. 지금 폴더에서 a.txt 를 찾습니다.",
        "Now find does the comparing. In the current folder it finds a.txt.",
      ),
    ),
    find(
      3,
      say(
        "find 는 폴더마다 이름만 떼어 견줍니다. sub 안의 d.txt 도 걸립니다.",
        "find compares just the name, folder by folder. d.txt inside sub fits as well.",
      ),
    ),
    find(
      4,
      say(
        "모두 둘을 찾았습니다. 같은 별표라도 셸이 읽으면 한 폴더, find 가 읽으면 그 아래 모두입니다.",
        "Two in all. The same star covers one folder when the shell reads it, and everything below when find does.",
      ),
    ),
  ];
  return [
    { label: say("이름마다 견주기", "Comparing each name"), frames: matches },
    { label: say("걸리지 않는 이름", "Names that do not fit"), frames: odd },
    { label: say("따옴표로 싼 별표", "A star in quotes"), frames: finds },
  ];
}
