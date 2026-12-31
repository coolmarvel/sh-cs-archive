// 번호의 비트를 나눠 담기 (NET-026): 번호 하나가 바이트 셋이 되는 셈, 첫 바이트가 알려 주는 길이, 앞을 잃은 줄.
// 비트와 바이트는 글자에서 바로 셈하고, 읽는 쪽은 바이트를 하나씩 보며 실제로 묶는다.
import type { Scenario } from "@/components/stage/scenario";
import { bitsOf, codePoint, decode, hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const LETTER = "한";
export const CODE = LETTER.codePointAt(0)!;
/** 번호의 비트 열여섯 개를 뒤에서부터 여섯 개씩 끊은 것 */
export const PIECES: readonly string[] = [
  bitsOf(CODE, 16).slice(0, 4),
  bitsOf(CODE, 16).slice(4, 10),
  bitsOf(CODE, 16).slice(10),
];
/** 조각 앞에 붙이는 표시 */
export const MARKS = ["1110", "10", "10"] as const;
export const BYTES: readonly number[] = PIECES.map((p, i) => parseInt(MARKS[i] + p, 2));

const STAGES = ["number", "bits", "cut", "mark", "hex"] as const;
export interface SplitState {
  kind: "split";
  at: (typeof STAGES)[number];
}
export const reached = (s: SplitState, at: SplitState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

export const SMILE = "\u{1F600}";
export const SIZES = ["A", "é", "한", SMILE] as const;
export interface LengthState {
  kind: "length";
  shown: number;
  /** 마지막에 표시만 짚어 정리한다 */
  sum: boolean;
}
/** 첫 바이트를 보고 글자 하나의 바이트 수를 안다. 이어지는 바이트(10 으로 시작)면 0 */
export const lengthOf = (first: number) =>
  first < 0x80 ? 1 : first < 0xc0 ? 0 : first < 0xe0 ? 2 : first < 0xf0 ? 3 : 4;
/** 길이를 알려 주는 표시의 비트 수. 이어진 1 들과 그다음의 0 하나 */
export const markOf = (first: number) => (first < 0x80 ? 1 : lengthOf(first) + 1);

export const TEXT = "돌아온다";
export const STREAM: readonly number[] = utf8(TEXT);
export interface LostState {
  kind: "lost";
  /** 앞에서 잃은 바이트 수 */
  lost: 0 | 1;
  read: boolean;
}
export interface Run {
  /** 묶음의 첫 바이트가 몇 번째인가 */
  at: number;
  bytes: readonly number[];
  /** 읽지 못했으면 null */
  letter: string | null;
}
/** 앞에서부터 읽는다. 글자의 처음이 될 수 없는 바이트는 하나씩 건너뛴다 */
export function runs(s: LostState): Run[] {
  const out: Run[] = [];
  for (let at = s.lost; at < STREAM.length;) {
    const n = lengthOf(STREAM[at]);
    const bytes = STREAM.slice(at, at + Math.max(1, n));
    out.push({ at, bytes, letter: n ? decode(bytes, "utf-8") : null });
    at += bytes.length;
  }
  return out;
}

export type Utf8State = SplitState | LengthState | LostState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: Utf8State): string {
  if (s.kind === "split")
    return `${s.at}: ${codePoint(LETTER)} ${PIECES.map((p, i) => (reached(s, "mark") ? `${MARKS[i]}+${p}` : p)).join(" ")} = ${text(BYTES)}`;
  if (s.kind === "length")
    return `${SIZES.slice(0, s.shown)
      .map((c) => `${codePoint(c)} ${text(utf8(c))}`)
      .join(" | ")}${s.sum ? " | rule" : ""}`;
  return `${s.lost} lost: ${runs(s)
    .map((r) => `${text(r.bytes)}${s.read ? ` ${r.letter ?? "?"}` : ""}`)
    .join(" | ")}`;
}

export function scenarios(locale: Locale): Scenario<Utf8State>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const split = (at: SplitState["at"], caption: string): Frame<Utf8State> => ({
    state: { kind: "split", at },
    caption,
  });
  const splits = [
    split(
      "number",
      say(
        "'한' 의 번호는 U+D55C 입니다. 이 번호를 바이트에 담습니다.",
        "한 is number U+D55C. That number has to go into bytes.",
      ),
    ),
    split(
      "bits",
      say(
        "번호를 비트로 펼치면 열여섯 개입니다.",
        "Spelled out in bits, the number takes sixteen.",
      ),
    ),
    split(
      "cut",
      say(
        "뒤에서부터 여섯 개씩 끊습니다. 넷, 여섯, 여섯이 됩니다.",
        "Cut them into sixes, starting from the back. That gives four, six and six.",
      ),
    ),
    split(
      "mark",
      say(
        "첫 조각 앞에는 1110, 나머지 조각 앞에는 10 을 붙입니다.",
        "Put 1110 in front of the first piece and 10 in front of the others.",
      ),
    ),
    split(
      "hex",
      say(
        "여덟 비트씩 세 바이트가 되었습니다. ED 95 9C 입니다.",
        "Now there are three bytes of eight bits each: ED 95 9C.",
      ),
    ),
  ];

  const length = (shown: number, caption: string, sum = false): Frame<Utf8State> => ({
    state: { kind: "length", shown, sum },
    caption,
  });
  const lengths = [
    length(
      1,
      say(
        "A 는 번호가 작아 한 바이트입니다. 맨 앞 비트가 0 입니다.",
        "A has a small number and takes one byte. Its first bit is 0.",
      ),
    ),
    length(
      2,
      say(
        "é 는 두 바이트입니다. 첫 바이트가 110 으로 시작합니다.",
        "é takes two bytes. The first one starts with 110.",
      ),
    ),
    length(
      3,
      say(
        "'한' 은 세 바이트이고 1110 으로 시작합니다.",
        "한 takes three, and the first starts with 1110.",
      ),
    ),
    length(
      4,
      say(
        "그림 문자 U+1F600 은 네 바이트이고 11110 으로 시작합니다.",
        "The emoji U+1F600 takes four, and the first starts with 11110.",
      ),
    ),
    length(
      4,
      say(
        "맨 앞에 이어진 1 의 수가 바이트의 수입니다. 0 으로 시작하면 하나입니다.",
        "Count the 1s at the very front to get the number of bytes. If it starts with 0, there is one.",
      ),
      true,
    ),
  ];

  const lost = (n: 0 | 1, read: boolean, caption: string): Frame<Utf8State> => ({
    state: { kind: "lost", lost: n, read },
    caption,
  });
  const losts = [
    lost(
      0,
      false,
      say(
        "'돌아온다' 는 열두 바이트입니다. 글자마다 첫 바이트가 1110 으로 시작합니다.",
        "돌아온다 is twelve bytes. The first byte of each letter starts with 1110.",
      ),
    ),
    lost(
      0,
      true,
      say(
        "첫 바이트를 보고 셋씩 묶어 네 글자를 읽습니다.",
        "Going by those first bytes, the reader takes three at a time and gets four letters.",
      ),
    ),
    lost(
      1,
      false,
      say(
        "이번에는 맨 앞의 EB 를 잃었습니다. 8F 와 8C 는 10 으로 시작해 글자의 처음이 아닙니다.",
        "This time EB at the front is lost. 8F and 8C start with 10, so no letter begins there.",
      ),
    ),
    lost(
      1,
      true,
      say(
        "둘은 읽지 못한 표시가 되고, EC 부터는 제대로 읽습니다. 잃은 것은 한 글자입니다.",
        "Those two become unreadable marks, and from EC on all is well. Only one letter is lost.",
      ),
    ),
  ];

  return [
    { label: say("비트를 나눠 담기", "Splitting the bits"), frames: splits },
    {
      label: say("첫 바이트가 알려 주는 길이", "The first byte tells the length"),
      frames: lengths,
    },
    { label: say("앞을 잃어도", "When the front is lost"), frames: losts },
  ];
}
