// 128글자의 표 (NET-025): 번호 찾기, 비트 하나의 차이, 커서를 옮기는 글자. 번호와 비트는 글자에서 바로 셈하고,
// 화면은 바이트를 하나씩 읽어 실제로 그린다.
import type { Scenario } from "@/components/stage/scenario";
import { bits, hex } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 표의 줄(앞 세 비트)과 칸(뒤 네 비트) */
export const rowOf = (code: number) => code >> 4;
export const cellOf = (code: number) => code & 15;

/** 표의 한 줄에 적는 글자. 앞의 두 줄은 제어 문자라 글자가 없다 */
export const lettersIn = (row: number): string[] =>
  row < 2
    ? []
    : Array.from({ length: 16 }, (_, i) => {
        const code = row * 16 + i;
        return code === 0x20 ? "SP" : code === 0x7f ? "DEL" : String.fromCharCode(code);
      });

const STAGES = ["table", "row", "cell", "join", "bits", "byte"] as const;
export interface FindState {
  kind: "find";
  code: number;
  at: (typeof STAGES)[number];
}
export const reached = (s: FindState, at: FindState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

export interface Coded {
  /** 왼쪽 상자에 적는 이름 */
  name: string;
  code: number;
}
export interface PairState {
  kind: "pair";
  top: Coded;
  bottom: Coded | null;
  /** 두 줄에서 함께 짚는 비트의 자리 (맨 앞이 0) */
  same: readonly number[];
  note: string;
}
/** 두 번호에서 값이 다른 비트의 자리 */
export const changed = (a: number, b: number) =>
  Array.from({ length: 8 }, (_, i) => i).filter((i) => bits(a)[i] !== bits(b)[i]);

export const COLUMNS = 12;
const TAB = 8;
export interface ScreenState {
  kind: "screen";
  bytes: readonly number[];
  /** 읽은 바이트의 수 */
  read: number;
  cells: readonly string[];
  cursor: number;
  /** 방금 읽은 바이트가 글자를 그렸나 */
  drew: boolean;
}
/** 터미널이 바이트 하나를 읽는다 */
export function type(s: ScreenState): ScreenState {
  const byte = s.bytes[s.read];
  const next = { ...s, read: s.read + 1, drew: false };
  if (byte === 0x09) return { ...next, cursor: (Math.floor(s.cursor / TAB) + 1) * TAB };
  if (byte === 0x08) return { ...next, cursor: Math.max(0, s.cursor - 1) };
  const cells = s.cells.map((c, i) => (i === s.cursor ? String.fromCharCode(byte) : c));
  return { ...next, cells, cursor: s.cursor + 1, drew: true };
}

/** 글자를 그리지 않는 바이트의 이름 */
export const nameOf = (byte: number, ko: boolean) =>
  byte === 0x09 ? (ko ? "탭" : "tab") : ko ? "백스페이스" : "backspace";

export type AsciiState = FindState | PairState | ScreenState;

export function describe(s: AsciiState): string {
  if (s.kind === "find")
    return `${String.fromCharCode(s.code)} ${s.at}: row ${rowOf(s.code)}, cell ${cellOf(s.code)}, ${hex(s.code)}, ${bits(s.code)}`;
  if (s.kind === "pair")
    return [s.top, s.bottom]
      .map((c) => (c ? `${c.name} ${hex(c.code)} ${bits(c.code)}` : "-"))
      .join(" | ");
  return `read ${s.read} of ${s.bytes.length}: "${s.cells.map((c) => c || " ").join("")}" cursor ${s.cursor}`;
}

export function scenarios(locale: Locale): Scenario<AsciiState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const find = (at: FindState["at"], caption: string): Frame<AsciiState> => ({
    state: { kind: "find", code: 0x41, at },
    caption,
  });
  const finding = [
    find(
      "table",
      say(
        "번호 128개를 열여섯 개씩 여덟 줄로 놓았습니다. 앞의 두 줄은 제어 문자입니다.",
        "128 numbers laid out as eight rows of sixteen. The first two rows are control characters.",
      ),
    ),
    find(
      "row",
      say("글자 A 를 찾습니다. 4번 줄에 있습니다.", "Look for the letter A. It is in row 4."),
    ),
    find(
      "cell",
      say(
        "그 줄에서 1번 칸입니다. 칸은 0부터 F 까지 셉니다.",
        "In that row it is cell 1. Cells are counted from 0 to F.",
      ),
    ),
    find(
      "join",
      say(
        "줄과 칸을 이어 적으면 A 의 번호 41 입니다. 16진수입니다.",
        "Write the row and the cell together and you have A's number, 41 in hexadecimal.",
      ),
    ),
    find(
      "bits",
      say(
        "줄은 비트 셋, 칸은 비트 넷으로 적습니다. 모두 일곱 비트입니다.",
        "Three bits hold the row and four hold the cell. That makes seven bits.",
      ),
    ),
    find(
      "byte",
      say(
        "바이트는 여덟 비트라 맨 앞의 0 하나가 남습니다.",
        "A byte has eight bits, so one 0 is left over at the front.",
      ),
    ),
  ];

  const letter = (name: string, code = name.charCodeAt(0)): Coded => ({ name, code });
  const pair = (
    top: Coded,
    bottom: Coded | null,
    note: string,
    caption: string,
    same: readonly number[] = [],
  ): Frame<AsciiState> => ({ state: { kind: "pair", top, bottom, same, note }, caption });
  const pairs = [
    pair(
      letter("K"),
      null,
      "K = 4B",
      say("K 의 번호는 4B 입니다. 비트로 펼쳤습니다.", "K is number 4B. Here are its bits."),
    ),
    pair(
      letter("K"),
      letter("k"),
      "4B + 20 = 6B",
      say(
        "셋째 비트 하나를 켜면 소문자 k 입니다. 16진수로 20 을 더한 셈입니다.",
        "Turn on the third bit and you have the small k. That adds 20 in hexadecimal.",
      ),
    ),
    pair(
      letter("Z"),
      letter("z"),
      "5A + 20 = 7A",
      say(
        "어느 영문자나 대문자와 소문자는 이 비트 하나만 다릅니다.",
        "Every letter is like this: capital and small differ in that one bit.",
      ),
    ),
    pair(
      letter("7"),
      letter(say("수 7", "number 7"), 7),
      "37 - 30 = 07",
      say(
        "숫자 글자 7 은 37 입니다. 뒤의 네 비트가 수 7 과 같습니다.",
        "The digit 7 is number 37. Its last four bits are the same as the number 7.",
      ),
      [4, 5, 6, 7],
    ),
    pair(
      letter("C"),
      letter("Ctrl+C", 0x43 & 0x1f),
      "43 - 40 = 03",
      say(
        "터미널에서 Ctrl 을 누른 채 C 를 치면 둘째 비트가 꺼진 03 이 나갑니다.",
        "In a terminal, hold Ctrl and press C: the second bit goes off and 03 is sent.",
      ),
    ),
  ];

  let screen: ScreenState = {
    kind: "screen",
    bytes: [0x61, 0x62, 0x09, 0x63, 0x08, 0x64],
    read: 0,
    cells: Array.from({ length: COLUMNS }, () => ""),
    cursor: 0,
    drew: false,
  };
  const typing: Frame<AsciiState>[] = [
    {
      state: screen,
      caption: say(
        "터미널이 바이트 여섯을 차례로 읽습니다. 커서는 0번 칸에 있습니다.",
        "A terminal reads six bytes in order. The cursor is at column 0.",
      ),
    },
  ];
  for (const caption of [
    say(
      "61 은 글자 a 입니다. 그리고 커서가 한 칸 갑니다.",
      "61 is the letter a. It is drawn and the cursor moves one column.",
    ),
    say("62 는 글자 b 입니다.", "62 is the letter b."),
    say(
      "09 는 탭입니다. 아무것도 그리지 않고 커서만 8번 칸으로 갑니다.",
      "09 is a tab. Nothing is drawn. Only the cursor moves, to column 8.",
    ),
    say("63 은 글자 c 입니다.", "63 is the letter c."),
    say(
      "08 은 백스페이스입니다. 커서만 한 칸 뒤로 가고 c 는 그대로 있습니다.",
      "08 is a backspace. The cursor goes back one column and the c stays.",
    ),
    say(
      "64 는 글자 d 입니다. 커서가 있던 c 의 자리에 덮어씁니다.",
      "64 is the letter d. It is drawn over the c, where the cursor was.",
    ),
  ]) {
    screen = type(screen);
    typing.push({ state: screen, caption });
  }

  return [
    { label: say("번호 찾기", "Finding a number"), frames: finding },
    { label: say("비트 하나의 차이", "One bit apart"), frames: pairs },
    { label: say("커서를 옮기는 글자", "Characters that move the cursor"), frames: typing },
  ];
}
