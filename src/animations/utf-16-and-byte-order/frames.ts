// 16비트 칸과 바이트의 차례 (NET-026): 한 칸을 두 차례로 적고 읽기, 한 칸에 넘치는 번호를 두 칸으로 나누기, 무엇을 세느냐에 따른 길이.
import type { Scenario } from "@/components/stage/scenario";
import { bitsOf, codePoint, decode, hex, hexOf, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const GA = "가";
/** 한 칸(16비트)을 큰 쪽 바이트와 작은 쪽 바이트로 */
export const HALVES: readonly number[] = [GA.charCodeAt(0) >> 8, GA.charCodeAt(0) & 0xff];
export type Order = "be" | "le";
export const ORDERS: readonly Order[] = ["be", "le"];
export const written = (order: Order): number[] =>
  order === "be" ? [...HALVES] : [...HALVES].reverse();
export interface OrderState {
  kind: "order";
  rows: 0 | 1 | 2;
  /** 읽는 쪽이 고른 차례. 줄마다 하나. 아직 읽지 않았으면 비어 있다 */
  readers: readonly Order[];
}
/** 바이트 둘을 그 차례로 읽은 글자 */
export const readAs = (bytes: readonly number[], order: Order) => decode(bytes, `utf-16${order}`);

export const SMILE = "\u{1F600}";
export const SMILE_CODE = SMILE.codePointAt(0)!;
/** 한 칸에 들어가지 않는 첫 번호 */
export const FIRST_BIG = 0x10000;
export const PLAIN = bitsOf(SMILE_CODE, 17);
const REST = bitsOf(SMILE_CODE - FIRST_BIG, 20);
export const PIECES: readonly string[] = [REST.slice(0, 10), REST.slice(10)];
export const MARKS = ["110110", "110111"] as const;
export const UNITS: readonly number[] = PIECES.map((p, i) => parseInt(MARKS[i] + p, 2));
const STAGES = ["number", "rest", "cut", "mark", "units"] as const;
export interface PairState {
  kind: "pair";
  at: (typeof STAGES)[number];
}
export const reached = (s: PairState, at: PairState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

export const WORD = ["한", SMILE] as const;
export const units = (letter: string): number[] =>
  Array.from({ length: letter.length }, (_, i) => letter.charCodeAt(i));
/** 세는 것 셋: 번호, UTF-16 의 칸, UTF-8 의 바이트. 글자마다 나눠 담는다 */
export const COUNTS: readonly (readonly (readonly string[])[])[] = [
  WORD.map((c) => [codePoint(c)]),
  WORD.map((c) => units(c).map((n) => hexOf(n, 4))),
  WORD.map((c) => utf8(c).map(hex)),
];
export const total = (row: number) => COUNTS[row].flat().length;
export interface CountState {
  kind: "count";
  rows: 1 | 2 | 3;
  /** UTF-16 의 두 칸만 남기고 잘랐나 */
  cut: boolean;
}

export type Utf16State = OrderState | PairState | CountState;

export function describe(s: Utf16State): string {
  if (s.kind === "order")
    return `${codePoint(GA)} ${ORDERS.slice(0, s.rows)
      .map((o, i) => {
        const bytes = written(o);
        const reader = s.readers[i];
        return `${o}: ${bytes.map(hex).join(" ")}${reader ? ` read ${reader} ${codePoint(readAs(bytes, reader))}` : ""}`;
      })
      .join(" | ")}`;
  if (s.kind === "pair")
    return s.at === "number"
      ? `${codePoint(SMILE)} ${PLAIN}`
      : `${s.at}: ${PIECES.map((p, i) => (reached(s, "mark") ? `${MARKS[i]}+${p}` : p)).join(" ")}${s.at === "units" ? ` = ${UNITS.map((n) => hexOf(n, 4)).join(" ")}` : ""}`;
  return `${COUNTS.slice(0, s.rows)
    .map((row, i) => `${row.flat().join(" ")} (${total(i)})`)
    .join(" | ")}${s.cut ? " | cut after 2 units" : ""}`;
}

export function scenarios(locale: Locale): Scenario<Utf16State>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const order = (
    rows: OrderState["rows"],
    readers: readonly Order[],
    caption: string,
  ): Frame<Utf16State> => ({ state: { kind: "order", rows, readers }, caption });
  const orders = [
    order(
      0,
      [],
      say(
        "'가' 의 번호는 U+AC00 입니다. 16비트 한 칸이고, 바이트로는 AC 와 00 둘입니다.",
        "가 is number U+AC00. It fills one 16-bit unit, which is two bytes, AC and 00.",
      ),
    ),
    order(
      1,
      [],
      say("큰 쪽부터 적으면 AC 00 입니다.", "Written big end first, the bytes are AC 00."),
    ),
    order(
      2,
      [],
      say("작은 쪽부터 적으면 00 AC 입니다.", "Written little end first, they are 00 AC."),
    ),
    order(
      2,
      ["be", "le"],
      say(
        "적은 차례 그대로 읽으면 어느 쪽이든 '가' 입니다.",
        "Read in the order they were written, both give 가.",
      ),
    ),
    order(
      2,
      ["be", "be"],
      say(
        "작은 쪽부터 적은 것을 큰 쪽부터 읽으면 U+00AC 가 되어 다른 글자가 나옵니다.",
        "Read little-end-first bytes big end first and you get U+00AC, a different character.",
      ),
    ),
  ];

  const pair = (at: PairState["at"], caption: string): Frame<Utf16State> => ({
    state: { kind: "pair", at },
    caption,
  });
  const pairs = [
    pair(
      "number",
      say(
        "그림 문자 U+1F600 은 열일곱 비트입니다. 열여섯 비트 한 칸에 하나가 넘칩니다.",
        "The emoji U+1F600 needs seventeen bits. That is one too many for a 16-bit unit.",
      ),
    ),
    pair(
      "rest",
      say(
        "번호에서 10000 을 뺀 F600 을 스무 비트로 적습니다.",
        "Take 10000 away from the number and write the rest, F600, in twenty bits.",
      ),
    ),
    pair("cut", say("열 비트씩 둘로 나눕니다.", "Cut it into two halves of ten bits.")),
    pair(
      "mark",
      say(
        "앞의 열 비트에는 110110, 뒤의 열 비트에는 110111 을 붙입니다.",
        "Put 110110 in front of the first ten and 110111 in front of the last ten.",
      ),
    ),
    pair(
      "units",
      say(
        "열여섯 비트씩 두 칸이 되었습니다. D83D 와 DE00 입니다.",
        "Now there are two units of sixteen bits, D83D and DE00.",
      ),
    ),
  ];

  const count = (rows: CountState["rows"], caption: string, cut = false): Frame<Utf16State> => ({
    state: { kind: "count", rows, cut },
    caption,
  });
  const counts = [
    count(
      1,
      say(
        "'한' 과 그림 문자 하나입니다. 유니코드 번호로 세면 둘입니다.",
        "Here are 한 and one emoji. Counted in code points, the length is two.",
      ),
    ),
    count(
      2,
      say(
        "UTF-16 의 칸으로 세면 셋입니다. 그림 문자가 두 칸을 씁니다.",
        "Counted in UTF-16 units it is three, because the emoji takes two.",
      ),
    ),
    count(
      3,
      say(
        "UTF-8 의 바이트로 세면 일곱입니다. 셋과 넷입니다.",
        "Counted in UTF-8 bytes it is seven, three plus four.",
      ),
    ),
    count(
      3,
      say(
        "UTF-16 의 두 칸에서 자르면 그림 문자는 D83D 만 남습니다. 반쪽은 글자가 아닙니다.",
        "Cut after two UTF-16 units and the emoji keeps only D83D. Half a pair is not a character.",
      ),
      true,
    ),
  ];

  return [
    { label: say("두 가지 차례", "Two orders"), frames: orders },
    { label: say("두 칸짜리 글자", "A letter that takes two units"), frames: pairs },
    { label: say("무엇을 세느냐", "What gets counted"), frames: counts },
  ];
}
