// 한글을 두 바이트에 (NET-025): KS X 1001 의 줄과 칸, 표에 없는 글자와 CP949, 한 바이트가 밀렸을 때.
// 바이트는 줄과 칸에 160 을 더해 셈하고, 읽는 것은 브라우저와 Node 가 가진 표(TextDecoder)로 실제로 읽는다.
import type { Scenario } from "@/components/stage/scenario";
import { decode, hex } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 줄과 칸을 바이트로 옮길 때 더하는 수. 16진수로 A0 이다 */
export const SHIFT = 160;
export const SIDE = 94;
/** KS X 1001 에서 한글이 놓인 줄 */
export const HANGUL_ROWS = [16, 40] as const;

export interface Placed {
  letter: string;
  row: number;
  cell: number;
}
export const HAN: Placed = { letter: "한", row: 39, cell: 49 };
export const bytesOf = (p: Placed): [number, number] => [p.row + SHIFT, p.cell + SHIFT];

const STAGES = ["table", "row", "cell", "add", "mix"] as const;
export interface GridState {
  kind: "grid";
  at: (typeof STAGES)[number];
}
export const reached = (s: GridState, at: GridState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

/** KS X 1001 의 한글 수와 CP949 가 더한 수 (유니코드 컨소시엄의 CP949.TXT 를 센 값) */
export const COUNTS = { ks: 2350, more: 8822 } as const;
export interface Letter {
  letter: string;
  bytes: readonly [number, number];
  /** KS X 1001 에 있나 */
  ks: boolean;
}
export const WORD: readonly Letter[] = [
  { letter: "똠", bytes: [0x8c, 0x63], ks: false },
  { letter: "방", bytes: [0xb9, 0xe6], ks: true },
  { letter: "각", bytes: [0xb0, 0xa2], ks: true },
  { letter: "하", bytes: [0xc7, 0xcf], ks: true },
];
export interface MissingState {
  kind: "missing";
  table: "EUC-KR" | "CP949";
  /** 바이트를 적었나 */
  written: boolean;
  count: boolean;
}

export const SENTENCE = [
  { letter: "돌", bytes: [0xb5, 0xb9] },
  { letter: "아", bytes: [0xbe, 0xc6] },
  { letter: "온", bytes: [0xbf, 0xc2] },
  { letter: "다", bytes: [0xb4, 0xd9] },
] as const;
export const STREAM: readonly number[] = SENTENCE.flatMap((c) => [...c.bytes]);
export interface ShiftState {
  kind: "shift";
  /** 앞에서 잃은 바이트 수 */
  lost: 0 | 1;
  read: boolean;
}
/** 남은 바이트를 둘씩 묶는다. 짝이 없는 마지막 하나도 돌려준다 */
export const pairs = (s: ShiftState): number[][] => {
  const left = STREAM.slice(s.lost);
  return Array.from({ length: Math.ceil(left.length / 2) }, (_, i) => left.slice(2 * i, 2 * i + 2));
};
export const readPair = (pair: readonly number[]) =>
  pair.length === 2 ? decode(pair, "euc-kr") : null;

export type HangulState = GridState | MissingState | ShiftState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: HangulState): string {
  if (s.kind === "grid")
    return `${s.at}: row ${HAN.row}, cell ${HAN.cell}, bytes ${text(bytesOf(HAN))}`;
  if (s.kind === "missing")
    return `${s.table}: ${WORD.map((c) => (s.written ? (c.ks || s.table === "CP949" ? text(c.bytes) : "none") : "?")).join(" | ")}${s.count ? ` (${COUNTS.ks} + ${COUNTS.more})` : ""}`;
  return `${s.lost} lost: ${pairs(s).map(text).join(" | ")}${
    s.read
      ? ` = ${pairs(s)
          .map((p) => readPair(p) ?? "-")
          .join("")}`
      : ""
  }`;
}

export function scenarios(locale: Locale): Scenario<HangulState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const grid = (at: GridState["at"], caption: string): Frame<HangulState> => ({
    state: { kind: "grid", at },
    caption,
  });
  const grids = [
    grid(
      "table",
      say(
        "한글은 남은 128칸에 다 들어가지 않습니다. 그래서 94줄 94칸의 큰 표를 만들었습니다.",
        "Korean letters don't fit in 128 places, so a table of 94 rows and 94 cells was made.",
      ),
    ),
    grid(
      "row",
      say(
        "'한' 은 39번 줄에 있습니다. 한글은 16번부터 40번 줄까지입니다.",
        "한 is in row 39. Korean letters fill rows 16 to 40.",
      ),
    ),
    grid("cell", say("그 줄의 49번 칸입니다.", "In that row it is cell 49.")),
    grid(
      "add",
      say(
        "줄과 칸에 각각 160(16진수 A0)을 더해 바이트 둘로 적습니다. C7 D1 입니다.",
        "Add 160 (A0 in hexadecimal) to each and write two bytes: C7 D1.",
      ),
    ),
    grid(
      "mix",
      say(
        "160 을 더한 바이트는 모두 A1 이상이라, 한 바이트인 영문자와 섞어 적을 수 있습니다.",
        "With 160 added every byte is A1 or higher, so it can sit next to one-byte letters.",
      ),
    ),
  ];

  const missing = (
    table: MissingState["table"],
    written: boolean,
    count: boolean,
    caption: string,
  ): Frame<HangulState> => ({ state: { kind: "missing", table, written, count }, caption });
  const missings = [
    missing(
      "EUC-KR",
      false,
      false,
      say(
        "'똠방각하' 네 글자를 이 표로 적어 봅니다. 이렇게 적는 법이 EUC-KR 입니다.",
        "Write these four letters with that table. This way of writing is called EUC-KR.",
      ),
    ),
    missing(
      "EUC-KR",
      true,
      false,
      say(
        "'똠' 은 적을 수 없습니다. 이 표에 든 한글은 자주 쓰는 2,350자뿐입니다.",
        "똠 can't be written. The table holds only 2,350 Korean letters, the common ones.",
      ),
    ),
    missing(
      "CP949",
      true,
      false,
      say(
        "윈도우의 CP949 는 쓰지 않던 바이트에 나머지를 넣었습니다. '똠' 은 8C 63 입니다.",
        "CP949 on Windows put the rest into unused bytes. 똠 is 8C 63.",
      ),
    ),
    missing(
      "CP949",
      true,
      true,
      say(
        "2,350자에 8,822자를 더해 11,172자, 현대 한글을 모두 적을 수 있습니다.",
        "2,350 and 8,822 make 11,172 letters, all of modern Korean.",
      ),
    ),
  ];

  const shift = (lost: 0 | 1, read: boolean, caption: string): Frame<HangulState> => ({
    state: { kind: "shift", lost, read },
    caption,
  });
  const shifts = [
    shift(
      0,
      false,
      say(
        "네 글자가 바이트 여덟 개로 옵니다. 받는 쪽은 앞에서부터 둘씩 묶습니다.",
        "Four letters arrive as eight bytes. The reader takes them two at a time from the front.",
      ),
    ),
    shift(
      0,
      true,
      say("둘씩 표에서 찾으면 '돌아온다' 가 됩니다.", "Looked up in pairs they read 돌아온다."),
    ),
    shift(
      1,
      false,
      say(
        "이번에는 첫 바이트 B5 를 잃었습니다. 그래도 받는 쪽은 앞에서부터 둘씩 묶습니다.",
        "This time the first byte, B5, is lost. The reader still pairs from the front.",
      ),
    ),
    shift(
      1,
      true,
      say(
        "짝이 모두 어긋나 뒤의 글자까지 다른 글자가 됩니다. 하나는 짝이 없습니다.",
        "Every pair is off by one, so the letters after it are wrong too. One byte has no partner.",
      ),
    ),
  ];

  return [
    { label: say("줄과 칸", "Row and cell"), frames: grids },
    { label: say("표에 없는 글자", "A letter not in the table"), frames: missings },
    { label: say("한 바이트가 밀리면", "One byte off"), frames: shifts },
  ];
}
