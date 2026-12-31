// 작은따옴표, 큰따옴표, 역슬래시 (OS-026): 같은 글을 세 가지로 감싸고, 큰따옴표 안을 한 글자씩 읽고, 작은따옴표 안의 작은따옴표에 걸린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { args, bare, filled, read, typed, type Shell } from "../the-shell-cuts-at-spaces/shell";

export const SHELL: Shell = { vars: { name: "Mia" }, names: ["a.txt", "b.txt"] };

/** 같은 글을 감싸지 않은 것, 큰따옴표, 작은따옴표 */
export const WRAPS = ["$name  *", '"$name  *"', "'$name  *'"] as const;
export interface WrapState {
  kind: "wrap";
  /** 셸이 읽은 줄의 수 */
  seen: number;
  done: boolean;
}

export const INSIDE = '"$name owes \\$5"';
export interface InsideState {
  kind: "inside";
  /** 셸이 읽은 글자의 수 */
  upto: number;
}
/** 여기까지 읽어 만든 글 */
export function madeOf({ upto }: InsideState): string {
  const part = INSIDE.slice(0, upto);
  return bare(filled(typed(part), SHELL)).join("");
}

export const APOSTROPHE = ["echo 'it's ok'", `echo "it's ok"`, `echo 'it'\\''s ok'`] as const;
export interface CloseState {
  kind: "close";
  line: 0 | 1 | 2;
  /** 셸이 읽은 글자의 수 */
  upto: number;
}
export const closeWords = ({ line, upto }: CloseState): string[] =>
  bare(typed(APOSTROPHE[line].slice(0, upto)));
/** 줄을 다 읽었는데 따옴표가 닫히지 않았나 */
export const waits = ({ line, upto }: CloseState) =>
  upto === APOSTROPHE[line].length && read(APOSTROPHE[line]).open !== "";

export type QuoteState = WrapState | InsideState | CloseState;

const list = (words: readonly string[]) => words.map((word) => `[${word}]`).join(" ");
export function describe(s: QuoteState): string {
  if (s.kind === "wrap")
    return WRAPS.map((line, i) => (i < s.seen ? list(args(line, SHELL)) : line)).join(" / ");
  if (s.kind === "inside") return s.upto ? `[${madeOf(s)}]` : INSIDE;
  return `${APOSTROPHE[s.line]}: ${list(closeWords(s))}${waits(s) ? " waiting" : ""}`;
}

export function scenarios(locale: Locale): Scenario<QuoteState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const wrap = (seen: number, caption: string, done = false): Frame<QuoteState> => ({
    state: { kind: "wrap", seen, done },
    caption,
  });
  const wraps = [
    wrap(
      0,
      say(
        "같은 글을 세 가지로 적었습니다. name 은 Mia 이고 폴더에는 a.txt, b.txt 가 있습니다.",
        "The same text, typed three ways. name holds Mia, and the folder has a.txt and b.txt.",
      ),
    ),
    wrap(
      1,
      say(
        "감싸지 않으면 모두 일합니다. $name 은 값이, 빈칸은 끊는 자리가, 별표는 이름 둘이 됩니다.",
        "Unquoted, everything works: $name becomes its value, spaces cut, and the star becomes two names.",
      ),
    ),
    wrap(
      2,
      say(
        "큰따옴표 안에서는 $ 만 일합니다. 빈칸 둘과 별표는 글자로 남습니다.",
        "In double quotes only the $ still works. The two spaces and the star stay characters.",
      ),
    ),
    wrap(
      3,
      say(
        "작은따옴표 안에서는 아무것도 일하지 않습니다. $ 까지 글자 그대로입니다.",
        "In single quotes nothing works. Even the $ is just a character.",
      ),
    ),
    wrap(
      3,
      say(
        "빈칸과 별표만 막으려면 큰따옴표, $ 까지 막으려면 작은따옴표를 씁니다.",
        "To stop only spaces and stars, use double quotes. To stop the $ as well, use single quotes.",
      ),
      true,
    ),
  ];

  const inside = (upto: number, caption: string): Frame<QuoteState> => ({
    state: { kind: "inside", upto },
    caption,
  });
  const insides = [
    inside(
      0,
      say(
        "큰따옴표 안에 값도 넣고, 돈의 $ 도 적고 싶습니다.",
        "Inside double quotes we want a value, and also a $ that means money.",
      ),
    ),
    inside(
      1,
      say(
        "큰따옴표가 열렸습니다. 이제 빈칸에서 끊지 않습니다.",
        "The double quote opens. From here on, spaces do not cut.",
      ),
    ),
    inside(
      6,
      say(
        "$name 은 여기서도 값으로 바뀝니다. Mia 입니다.",
        "$name still turns into its value here: Mia.",
      ),
    ),
    inside(
      12,
      say(
        "owes 와 앞뒤의 빈칸은 글자 그대로 붙습니다.",
        "owes and the spaces around it are added just as they are.",
      ),
    ),
    inside(
      14,
      say(
        "역슬래시가 뒤의 $ 를 지킵니다. 값을 찾지 않고 $ 한 글자가 됩니다.",
        "The backslash protects the $ after it. No value is looked up. It becomes a plain $.",
      ),
    ),
    inside(
      INSIDE.length,
      say(
        "큰따옴표가 닫힙니다. 따옴표와 역슬래시는 지워지고 인자 하나가 됩니다.",
        "The double quote closes. The quotes and the backslash are removed, and one argument is left.",
      ),
    ),
  ];

  const close = (line: 0 | 1 | 2, upto: number, caption: string): Frame<QuoteState> => ({
    state: { kind: "close", line, upto },
    caption,
  });
  const closes = [
    close(
      0,
      5,
      say(
        "글에 작은따옴표가 들었습니다. 그것을 작은따옴표로 감쌌습니다.",
        "The text has an apostrophe in it, and we wrapped it in single quotes.",
      ),
    ),
    close(
      0,
      11,
      say(
        "it 뒤의 따옴표에서 벌써 닫힙니다. 그 뒤의 빈칸은 끊는 자리가 됩니다.",
        "The quoting already ends at that apostrophe. The next space cuts the line.",
      ),
    ),
    close(
      0,
      APOSTROPHE[0].length,
      say(
        "마지막 따옴표는 새로 여는 것으로 읽힙니다. 셸은 닫는 따옴표를 기다리며 실행하지 않습니다.",
        "The last mark is read as a new opening one. The shell waits for its match and runs nothing.",
      ),
    ),
    close(
      1,
      APOSTROPHE[1].length,
      say(
        "큰따옴표로 감싸면 안의 작은따옴표는 글자일 뿐입니다.",
        "Wrapped in double quotes, the apostrophe inside is just a character.",
      ),
    ),
    close(
      2,
      APOSTROPHE[2].length,
      say(
        "작은따옴표를 닫고, 역슬래시로 하나 적고, 다시 열어도 됩니다. 세 조각이 붙습니다.",
        "Or close the quotes, write one with a backslash, and open them again. The three pieces join.",
      ),
    ),
  ];

  return [
    { label: say("같은 글, 세 가지", "Same text, three ways"), frames: wraps },
    { label: say("큰따옴표 안에서", "Inside double quotes"), frames: insides },
    { label: say("너무 일찍 닫힌 따옴표", "Closed too early"), frames: closes },
  ];
}
