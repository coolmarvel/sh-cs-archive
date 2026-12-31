// 글로 적은 구조 JSON (NET-027): 글 한 줄이 나무가 되고, 큰 수는 받는 쪽에서 가까운 수로 바뀌고, 글 속의 따옴표에는 표시를 붙인다.
// 나무는 진짜 읽는 기능으로 만들고, 담을 수 있는 수인지는 배정밀도 수로 실제로 바꿔 보아 정한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 글을 읽는 차례로 끊은 것. member 가 있으면 이름과 값의 짝이다 */
export const PIECES = [
  { text: "{" },
  { text: '"name":"Kim"', member: "name" },
  { text: "," },
  { text: '"tags":["a","b"]', member: "tags" },
  { text: "," },
  { text: '"age":20', member: "age" },
  { text: "}" },
] as const;
export const TEXT = PIECES.map((p) => p.text).join("");
export type Value = string | number | readonly string[];
export const MEMBERS = Object.entries(JSON.parse(TEXT) as Record<string, Value>);
export const kindOf = (value: Value) =>
  typeof value === "string" ? "string" : typeof value === "number" ? "number" : "array";
export interface TreeState {
  kind: "tree";
  /** 읽은 짝의 수 */
  read: number;
  closed: boolean;
}
/** i 번째 조각까지 읽었나 */
export const readPiece = (s: TreeState, i: number) => s.closed || i < Math.max(1, s.read * 2);

export const SENT = "9007199254740993";
/** 자리마다의 수. 앞의 열세 자리는 같다 */
export const SEATS = [990, 991, 992, 993, 994, 995, 996].map(
  (tail) => SENT.slice(0, -3) + String(tail),
);
/** 받는 쪽이 53비트의 수로 담으면 되는 값 */
export const held = (digits: string) => String(BigInt(Number(digits)));
export const fits = (digits: string) => held(digits) === digits;
export interface NumberState {
  kind: "number";
  at: "sent" | "seats" | "moved" | "text";
}

export const VALUE = 'say "hi"';
export const NAIVE = `"${VALUE}"`;
export const SAFE = JSON.stringify(VALUE);
export interface QuoteState {
  kind: "quote";
  at: "value" | "naive" | "escaped" | "read";
}
/** 여는 따옴표 다음에서 처음 만나는, 표시가 없는 따옴표의 자리 */
export function endOf(text: string): number {
  for (let i = 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === '"') return i;
  }
  return -1;
}

export type JsonState = TreeState | NumberState | QuoteState;

export function describe(s: JsonState): string {
  if (s.kind === "tree")
    return `${TEXT}: ${MEMBERS.slice(0, s.read)
      .map(([name, value]) => `${name} ${kindOf(value)} ${JSON.stringify(value)}`)
      .join(" | ")}${s.closed ? " | closed" : ""}`;
  if (s.kind === "number")
    return `${s.at}: ${SENT}${s.at === "moved" ? ` -> ${held(SENT)}` : s.at === "text" ? ` -> "${SENT}"` : ""}`;
  const text = s.at === "naive" ? NAIVE : SAFE;
  return `${VALUE}${s.at === "value" ? "" : ` as ${text}, ends at ${endOf(text)} of ${text.length - 1}`}${s.at === "read" ? ` = ${JSON.parse(text)}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<JsonState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const tree = (read: number, caption: string, closed = false): Frame<JsonState> => ({
    state: { kind: "tree", read, closed },
    caption,
  });
  const trees = [
    tree(
      0,
      say(
        "글을 앞에서부터 읽습니다. 중괄호가 열리면 이름과 값의 짝을 담는 객체입니다.",
        "Read the text from the front. An opening brace starts an object, which holds pairs of name and value.",
      ),
    ),
    tree(
      1,
      say(
        "첫 짝의 이름은 name 입니다. 값은 따옴표로 쌌으니 글입니다.",
        "The first name is name. Its value is in quotation marks, so it is a string.",
      ),
    ),
    tree(
      2,
      say(
        "tags 의 값은 대괄호로 열립니다. 차례가 있는 배열이고 글이 둘 들어 있습니다.",
        "The value of tags opens with a square bracket. It is an array, a list in order, with two strings.",
      ),
    ),
    tree(
      3,
      say(
        "age 의 값에는 따옴표가 없습니다. 수 20 입니다.",
        "The value of age has no quotation marks. It is the number 20.",
      ),
    ),
    tree(
      3,
      say(
        "중괄호가 닫히면 끝입니다. 글 한 줄이 나무 하나가 되었습니다.",
        "The closing brace ends it. One line of text has become one tree.",
      ),
      true,
    ),
  ];

  const number = (at: NumberState["at"], caption: string): Frame<JsonState> => ({
    state: { kind: "number", at },
    caption,
  });
  const numbers = [
    number(
      "sent",
      say(
        "보내는 쪽의 번호는 열여섯 자리입니다. JSON 에는 숫자 그대로 적습니다.",
        "The sender's number has sixteen digits. In JSON it is written out digit by digit.",
      ),
    ),
    number(
      "seats",
      say(
        "받는 쪽은 수를 53비트로 담습니다. 992 부터는 하나 건너 하나만 담을 수 있습니다.",
        "The receiver holds numbers in 53 bits. From 992 on it can hold only every other one.",
      ),
    ),
    number(
      "moved",
      say(
        "993 을 담을 자리가 없어 992 가 됩니다. 오류는 나지 않습니다.",
        "There is no place for 993, so it becomes 992. No error is raised.",
      ),
    ),
    number(
      "text",
      say(
        "번호를 따옴표로 싸서 글로 보내면 한 자리도 바뀌지 않습니다.",
        "Put the number in quotation marks and send it as a string. Not one digit changes.",
      ),
    ),
  ];

  const quote = (at: QuoteState["at"], caption: string): Frame<JsonState> => ({
    state: { kind: "quote", at },
    caption,
  });
  const quotes = [
    quote(
      "value",
      say(
        "보낼 글은 여덟 자이고, 그 안에 따옴표가 둘 있습니다.",
        "The text to send has eight characters, and two of them are quotation marks.",
      ),
    ),
    quote(
      "naive",
      say(
        "그냥 따옴표로 싸면 읽는 쪽은 둘째 따옴표를 끝으로 봅니다. 남은 글자에서 오류가 납니다.",
        "Just wrap it in quotes, and the reader ends the text at the second one. What is left causes an error.",
      ),
    ),
    quote(
      "escaped",
      say(
        "글 속의 따옴표 앞에 역슬래시를 붙입니다. 끝이 아니라는 표시입니다.",
        "Put a backslash before each quotation mark inside the text. It says this is not the end.",
      ),
    ),
    quote(
      "read",
      say(
        "읽는 쪽은 맨 끝의 따옴표에서 멈추고, 역슬래시를 떼어 처음의 글을 얻습니다.",
        "The reader stops at the very last one, drops the backslashes and has the original text.",
      ),
    ),
  ];

  return [
    { label: say("글에서 나무로", "From text to a tree"), frames: trees },
    { label: say("큰 수가 바뀐다", "Big numbers change"), frames: numbers },
    { label: say("글 속의 따옴표", "Quotes inside the text"), frames: quotes },
  ];
}
