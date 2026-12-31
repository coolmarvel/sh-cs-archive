// 인자를 그대로 나르기 (OS-026): 받은 인자를 넘기는 세 가지, 배열에 모은 낱말, 파이프로 보낸 이름.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 여러 낱말을 꺼내는 법. bare 는 $@, joined 는 "$*", each 는 "$@" */
export type Way = "bare" | "joined" | "each";
/** 꺼내면 어떤 낱말들이 되나 (IFS 를 바꾸지 않았을 때) */
export function taken(way: Way, given: readonly string[]): string[] {
  if (way === "each") return [...given];
  if (way === "joined") return [given.join(" ")];
  return given.flatMap((one) => one.split(" ").filter((part) => part));
}

export interface PassState {
  kind: "args" | "array";
  given: readonly string[];
  /** 배열을 만든 줄 */
  made?: string;
  ways: readonly Way[];
}
export const CODE: Record<PassState["kind"], Record<Way, string>> = {
  args: { bare: "ls $@", joined: 'ls "$*"', each: 'ls "$@"' },
  array: { bare: "ls ${opts[@]}", joined: 'ls "${opts[*]}"', each: 'ls "${opts[@]}"' },
};

export const FOUND = ["./my file.txt", "./b.txt"] as const;
export interface PipeState {
  kind: "pipe";
  /** -print0 과 -0 을 주었나 */
  zero: boolean;
  /** 0 찾은 이름, 1 파이프를 지나는 글, 2 xargs 가 끊은 낱말 */
  step: 0 | 1 | 2;
}
/** 파이프를 지나는 글자들. 이름마다 끝에 줄바꿈이나 0 바이트가 붙는다 */
export const streamOf = ({ zero }: PipeState): string[] =>
  FOUND.flatMap((name) => [...name, zero ? "\\0" : "\\n"]);
/** xargs 가 여기에서 끊나 */
export const cutsAt = (char: string, { zero }: PipeState) =>
  zero ? char === "\\0" : char === "\\n" || char === " ";
export function wordsOf(s: PipeState): string[] {
  const words = [""];
  for (const char of streamOf(s)) {
    if (cutsAt(char, s)) words.push("");
    else words[words.length - 1] += char;
  }
  return words.filter((word) => word);
}

export type CarryState = PassState | PipeState;

export function describe(s: CarryState): string {
  if (s.kind === "pipe") {
    const show = [FOUND.join(", "), streamOf(s).join(""), wordsOf(s).join(" | ")];
    return `${s.zero ? "-0" : "xargs"}: ${show[s.step]}`;
  }
  const lines = s.ways.map((way) => {
    const words = taken(way, s.given).map((word) => `[${word}]`);
    return `${CODE[s.kind][way]} = ${words.join(" ") || "-"}`;
  });
  return [s.made ?? s.given.join(", ") ?? "", ...lines].join("; ") || "-";
}

export function scenarios(locale: Locale): Scenario<CarryState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const pass = (state: PassState, caption: string): Frame<CarryState> => ({ state, caption });
  const given = ["my file.txt", "b.txt"];
  const args = [
    pass(
      { kind: "args", given, ways: [] },
      say(
        "스크립트가 인자 둘을 받았습니다. 그대로 ls 에 넘기고 싶습니다.",
        "A script was given two arguments. It wants to pass them on to ls, just as they are.",
      ),
    ),
    pass(
      { kind: "args", given, ways: ["bare"] },
      say(
        "$@ 는 받은 인자 모두입니다. 따옴표가 없으면 값의 빈칸에서 다시 나뉩니다.",
        "$@ stands for all the arguments. Without quotes, they split again at the spaces in them.",
      ),
    ),
    pass(
      { kind: "args", given, ways: ["bare", "joined"] },
      say(
        '"$*" 는 모두를 빈칸으로 이어 낱말 하나로 만듭니다. 그런 파일은 없습니다.',
        '"$*" joins them all with spaces into one single word. There is no such file.',
      ),
    ),
    pass(
      { kind: "args", given, ways: ["bare", "joined", "each"] },
      say(
        '"$@" 는 인자마다 낱말 하나를 만듭니다. 둘을 받아 둘을 넘깁니다.',
        '"$@" makes one word for each argument. Two came in, and two go on.',
      ),
    ),
    pass(
      { kind: "args", given: [], ways: ["bare", "joined", "each"] },
      say(
        '인자가 없으면 "$*" 는 빈 낱말 하나를 남기고, "$@" 는 아무것도 남기지 않습니다.',
        'With no arguments, "$*" leaves one empty word, while "$@" leaves nothing at all.',
      ),
    ),
  ];
  const slots = ["-l", "my dir"];
  const array = [
    pass(
      { kind: "array", given: ["-l"], made: "opts=(-l)", ways: [] },
      say(
        "bash 의 배열은 칸마다 낱말 하나를 담는 변수입니다. 옵션 -l 을 담습니다.",
        "An array in bash is a variable with one word in each slot. We put the option -l in it.",
      ),
    ),
    pass(
      { kind: "array", given: slots, made: 'opts+=("my dir")', ways: [] },
      say(
        "+= 로 뒤에 더합니다. 빈칸이 든 이름도 한 칸에 들어갑니다.",
        "+= adds to the end. A name with a space in it goes into one slot as well.",
      ),
    ),
    pass(
      { kind: "array", given: slots, ways: ["bare"] },
      say(
        "따옴표 없이 꺼내면 빈칸에서 다시 나뉩니다. 칸을 나눈 보람이 없습니다.",
        "Taken out without quotes, the words split again at spaces. The slots were no help.",
      ),
    ),
    pass(
      { kind: "array", given: slots, ways: ["bare", "each"] },
      say(
        "큰따옴표로 감싸면 칸마다 낱말 하나가 됩니다.",
        "In double quotes, each slot becomes one word.",
      ),
    ),
    pass(
      { kind: "array", given: [], made: "opts=()", ways: ["bare", "each"] },
      say(
        "배열이 비면 낱말도 생기지 않습니다. 담을 옵션이 없을 때도 같은 줄을 씁니다.",
        "An empty array makes no words. The same line still works when there are no options.",
      ),
    ),
  ];
  const pipe = (zero: boolean, step: PipeState["step"], caption: string): Frame<CarryState> => ({
    state: { kind: "pipe", zero, step },
    caption,
  });
  const pipes = [
    pipe(
      false,
      0,
      say(
        "find 가 찾은 이름을 파이프로 xargs 에 보냅니다. xargs 는 글을 끊어 인자로 만듭니다.",
        "find sends the names it found through a pipe. xargs cuts the text it gets into arguments.",
      ),
    ),
    pipe(
      false,
      1,
      say(
        "파이프로는 글자만 지나갑니다. find 는 이름마다 끝에 줄바꿈 \\n 을 붙였습니다.",
        "Only characters go through a pipe. find put a newline, \\n, after each name.",
      ),
    ),
    pipe(
      false,
      2,
      say(
        "xargs 는 줄바꿈에서도 빈칸에서도 끊습니다. 파일 하나가 이름 둘이 되었습니다.",
        "xargs cuts at newlines, and at spaces too. One file has turned into two names.",
      ),
    ),
    pipe(
      true,
      1,
      say(
        "-print0 을 주면 줄바꿈 대신 널 문자 \\0 이 붙습니다. 이름에는 들어갈 수 없는 글자입니다.",
        "With -print0, a zero byte follows each name instead. A file name can never contain that byte.",
      ),
    ),
    pipe(
      true,
      2,
      say(
        "-0 을 받은 xargs 는 널 문자에서만 끊습니다. 이름 둘이 그대로 도착합니다.",
        "Given -0, xargs cuts only at zero bytes. Both names arrive in one piece.",
      ),
    ),
  ];
  return [
    { label: say("받은 인자 넘기기", "Passing arguments on"), frames: args },
    { label: say("배열에 모으기", "Collecting in an array"), frames: array },
    { label: say("파이프로 보내기", "Through a pipe"), frames: pipes },
  ];
}
