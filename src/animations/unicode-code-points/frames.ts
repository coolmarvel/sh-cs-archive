// 모든 글자에 번호 하나 (NET-025): 표마다 겹치던 글자의 번호, 한글의 번호를 셈하는 법, 번호를 바이트로 적는 세 가지.
// 번호는 글자에서 바로 얻고, 한글은 첫소리, 가운뎃소리, 끝소리의 차례로 다시 셈해 맞춘다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, hexOf, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SAME = [
  { letter: "Ç", table: "ISO 8859-1" },
  { letter: "Ч", table: "ISO 8859-5" },
  { letter: "Η", table: "ISO 8859-7" },
] as const;
export interface NumberState {
  kind: "number";
  /** 유니코드 번호를 적은 글자의 수 */
  coded: number;
  /** 한 글에 모았나. 한글도 함께 넣는다 */
  joined: boolean;
}

/** 현대 한글의 첫소리, 가운뎃소리, 끝소리의 수. 끝소리에는 받침 없음이 든다 */
export const FIRSTS = 19;
export const VOWELS = 21;
export const ENDS = 28;
export const BASE = 0xac00;
/** 첫소리 하나에 딸린 글자의 수 */
export const BLOCK = VOWELS * ENDS;
export const PARTS = [
  { sound: "ㅎ", no: 18, each: BLOCK },
  { sound: "ㅏ", no: 0, each: ENDS },
  { sound: "ㄴ", no: 4, each: 1 },
] as const;
export const ORDER = PARTS.reduce((sum, p) => sum + p.no * p.each, 0);
export const CODE = BASE + ORDER;
const SUM_STAGES = ["parts", "numbers", "times", "order", "code"] as const;
export interface SumState {
  kind: "sum";
  at: (typeof SUM_STAGES)[number];
}
export const reached = (s: SumState, at: SumState["at"]) =>
  SUM_STAGES.indexOf(s.at) >= SUM_STAGES.indexOf(at);

export const LETTERS = ["A", "한"] as const;
/** 번호를 바이트로 적는 법. UTF-16 과 UTF-32 는 큰 자리를 먼저 적은 것이다 */
export const FORMS = [
  { name: "UTF-8", bytes: utf8 },
  { name: "UTF-16", bytes: (c: string) => split(c.codePointAt(0)!, 2) },
  { name: "UTF-32", bytes: (c: string) => split(c.codePointAt(0)!, 4) },
] as const;
const split = (n: number, size: number) =>
  Array.from({ length: size }, (_, i) => (n >> (8 * (size - 1 - i))) & 255);
export interface FormState {
  kind: "form";
  shown: number;
  /** 셋 가운데 고른 것을 짚는 마지막 단계인가 */
  chosen: boolean;
}

export type UnicodeState = NumberState | SumState | FormState;

const bytesText = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export const cell = (letter: string, form: number) => bytesText(FORMS[form].bytes(letter));

export function describe(s: UnicodeState): string {
  if (s.kind === "number")
    return SAME.map(
      (c, i) => `${c.letter} ${i < s.coded ? hexOf(c.letter.codePointAt(0)!, 4) : "C7"}`,
    )
      .concat(s.joined ? ["in one text"] : [])
      .join(" | ");
  if (s.kind === "sum")
    return `${s.at}: ${PARTS.map((p) => `${p.no} x ${p.each}`).join(" + ")} = ${ORDER}, ${hexOf(CODE, 4)}`;
  return [s.chosen ? "use UTF-8" : "code points"]
    .concat(
      FORMS.slice(0, s.shown).map(
        (f, i) => `${f.name} ${LETTERS.map((c) => cell(c, i)).join(" / ")}`,
      ),
    )
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<UnicodeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const number = (coded: number, joined: boolean, caption: string): Frame<UnicodeState> => ({
    state: { kind: "number", coded, joined },
    caption,
  });
  const numbers = [
    number(
      0,
      false,
      say(
        "표가 다른 세 글자입니다. 바이트는 모두 C7 이라 표를 모르면 가릴 수 없습니다.",
        "Three letters from three tables. All are byte C7, so without the table you can't tell.",
      ),
    ),
    number(
      1,
      false,
      say(
        "유니코드의 처음 256개는 ISO 8859-1 과 같습니다. 그래서 Ç 는 U+00C7 입니다.",
        "The first 256 numbers of Unicode match ISO 8859-1, so Ç is U+00C7.",
      ),
    ),
    number(
      3,
      false,
      say(
        "나머지 글자는 다른 번호를 받습니다. Ч 는 U+0427, Η 는 U+0397 입니다.",
        "The others get numbers of their own: Ч is U+0427 and Η is U+0397.",
      ),
    ),
    number(
      3,
      true,
      say(
        "번호가 겹치지 않으니 여러 나라 글자를 한 글에 적을 수 있습니다.",
        "No two numbers clash, so letters of many countries can share one text.",
      ),
    ),
  ];

  const sum = (at: SumState["at"], caption: string): Frame<UnicodeState> => ({
    state: { kind: "sum", at },
    caption,
  });
  const sums = [
    sum(
      "parts",
      say(
        "'한' 은 첫소리 ㅎ, 가운뎃소리 ㅏ, 끝소리 ㄴ 으로 이루어집니다.",
        "한 is made of a first sound ㅎ, a vowel ㅏ and a final ㄴ.",
      ),
    ),
    sum(
      "numbers",
      say(
        "0부터 세면 ㅎ 은 첫소리 열아홉 가운데 18번, ㅏ 는 0번, ㄴ 은 받침 가운데 4번입니다.",
        "Counting from 0, ㅎ is number 18 of 19 first sounds, ㅏ is 0 and ㄴ is number 4 among the finals.",
      ),
    ),
    sum(
      "times",
      say(
        "첫소리 하나에 588자, 가운뎃소리 하나에 28자가 딸립니다. 그만큼 곱합니다.",
        "Each first sound has 588 letters under it and each vowel 28, so multiply by those.",
      ),
    ),
    sum(
      "order",
      say(
        "모두 더하면 10,588 입니다. 한글의 첫 글자 '가' 에서 10,588칸 뒤라는 뜻입니다.",
        "Add them up: 10,588. That is how far 한 lies after 가, the first Korean letter.",
      ),
    ),
    sum(
      "code",
      say(
        "'가' 의 번호는 AC00 입니다. 거기서 10,588 을 더 가면 U+D55C 입니다.",
        "The number of 가 is AC00. Go on 10,588 from there and you reach U+D55C.",
      ),
    ),
  ];

  const form = (shown: number, caption: string, chosen = false): Frame<UnicodeState> => ({
    state: { kind: "form", shown, chosen },
    caption,
  });
  const forms = [
    form(
      0,
      say(
        "번호가 정해졌다고 바이트가 정해진 것은 아닙니다. 적는 법이 따로 있습니다.",
        "Having a number doesn't settle the bytes. How to write it down is a separate matter.",
      ),
    ),
    form(
      1,
      say(
        "UTF-8 은 번호가 작으면 짧게 적습니다. A 는 1바이트, '한' 은 3바이트입니다.",
        "UTF-8 writes small numbers short: 1 byte for A, 3 for 한.",
      ),
    ),
    form(
      2,
      say(
        "UTF-16 은 두 바이트씩 적습니다. 두 글자 모두 2바이트입니다.",
        "UTF-16 writes two bytes at a time. Both letters take 2.",
      ),
    ),
    form(
      3,
      say(
        "UTF-32 는 어느 글자나 4바이트입니다. 번호를 그대로 적은 셈입니다.",
        "UTF-32 takes 4 bytes for any letter. It is the number written out as it is.",
      ),
    ),
    form(
      3,
      say(
        "번호는 하나인데 적은 바이트는 세 가지입니다. 웹의 규격은 새 형식에 UTF-8 을 쓰게 합니다.",
        "One number, three sets of bytes. The web's standard asks new formats to use UTF-8.",
      ),
      true,
    ),
  ];

  return [
    { label: say("겹치지 않는 번호", "Numbers that don't clash"), frames: numbers },
    { label: say("한글의 번호 셈하기", "Working out a Korean letter"), frames: sums },
    { label: say("번호를 적는 세 가지", "Three ways to write it"), frames: forms },
  ];
}
