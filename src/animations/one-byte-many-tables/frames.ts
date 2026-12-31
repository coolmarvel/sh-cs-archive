// 같은 바이트, 나라마다 다른 글자 (NET-025): 바이트의 뒤 절반을 저마다 다르게 쓴 표들.
// 글자와 바이트는 모두 브라우저와 Node 가 가진 표(TextDecoder)로 실제로 읽어 얻는다.
import type { Scenario } from "@/components/stage/scenario";
import { byteIn, codePoint, decode, hex } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Table {
  /** 화면에 적는 이름과, 읽을 때 쓰는 이름 */
  name: string;
  label: string;
  region: { ko: string; en: string };
  /** 뒤 절반에서 보여 줄 글자 */
  sample: string;
}
export const TABLES: readonly Table[] = [
  {
    name: "ISO 8859-1",
    label: "iso-8859-1",
    region: { ko: "서유럽", en: "Western Europe" },
    sample: "Ç é ñ",
  },
  {
    name: "ISO 8859-5",
    label: "iso-8859-5",
    region: { ko: "키릴 문자", en: "Cyrillic" },
    sample: "Ч Д я",
  },
  {
    name: "ISO 8859-7",
    label: "iso-8859-7",
    region: { ko: "그리스", en: "Greek" },
    sample: "Η Ω π",
  },
];

export interface HalfState {
  kind: "half";
  /** 뒤 절반을 채운 표의 수 (0 이면 비어 있다) */
  filled: number;
  /** 세 표에서 찾는 바이트 */
  byte: number | null;
}
export const letterIn = (t: Table, byte: number) => decode([byte], t.label);

export const RUSSIAN = [
  { name: "ISO 8859-5", label: "iso-8859-5" },
  { name: "KOI8-R", label: "koi8-r" },
  { name: "windows-1251", label: "windows-1251" },
] as const;
export const WORD = "Да";
export const wordIn = (label: string): number[] => [...WORD].map((c) => byteIn(c, label)!);
export interface WordState {
  kind: "word";
  /** 낱말을 적어 본 표의 수 */
  written: number;
  /** 받은 쪽이 읽는 표. 보낸 것은 windows-1251 로 적은 바이트다 */
  reader: (typeof RUSSIAN)[number]["label"] | null;
}

export const PAIR = ["é", "я"] as const;
export interface MixState {
  kind: "mix";
  /** 살펴본 표의 수 */
  tried: number;
  unicode: boolean;
}

export type TableState = HalfState | WordState | MixState;

const bytesText = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: TableState): string {
  if (s.kind === "half")
    return `${s.filled} tables filled${s.byte === null ? "" : `, ${hex(s.byte)} is ${TABLES.map((t) => letterIn(t, s.byte!)).join(" ")}`}`;
  if (s.kind === "word")
    return [
      WORD,
      ...RUSSIAN.slice(0, s.written).map((t) => `${t.name} ${bytesText(wordIn(t.label))}`),
      ...(s.reader ? [`read as ${s.reader}: ${decode(wordIn("windows-1251"), s.reader)}`] : []),
    ].join(" | ");
  return [
    PAIR.join(" "),
    ...TABLES.slice(0, s.tried).map(
      (t) =>
        `${t.name} ${PAIR.map((c) => (byteIn(c, t.label) === null ? "-" : hex(byteIn(c, t.label)!))).join(" ")}`,
    ),
    ...(s.unicode ? [PAIR.map(codePoint).join(" ")] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TableState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const half = (filled: number, byte: number | null, caption: string): Frame<TableState> => ({
    state: { kind: "half", filled, byte },
    caption,
  });
  const halves = [
    half(
      0,
      null,
      say(
        "바이트는 256가지입니다. ASCII 는 앞의 절반만 써서 뒤의 128칸이 비어 있습니다.",
        "A byte has 256 values. ASCII uses only the first half, so 128 places are free.",
      ),
    ),
    half(
      1,
      null,
      say(
        "서유럽은 빈자리에 Ç, é, ñ 같은 글자를 넣었습니다. ISO 8859-1 입니다.",
        "Western Europe filled the free places with letters like Ç, é and ñ. That is ISO 8859-1.",
      ),
    ),
    half(
      3,
      null,
      say(
        "키릴 문자를 쓰는 나라와 그리스는 같은 자리에 자기네 글자를 넣었습니다.",
        "Countries that write in Cyrillic, and Greece, put their own letters in the same places.",
      ),
    ),
    half(
      3,
      0x41,
      say(
        "바이트 41 은 세 표에서 모두 A 입니다. 앞의 절반은 ASCII 그대로입니다.",
        "Byte 41 is A in all three. The first half is still plain ASCII.",
      ),
    ),
    half(
      3,
      0xc7,
      say(
        "바이트 C7 은 표마다 다른 글자입니다. 바이트만 보고는 어느 글자인지 모릅니다.",
        "Byte C7 is a different letter in each. The byte alone doesn't say which one.",
      ),
    ),
  ];

  const word = (
    written: number,
    reader: WordState["reader"],
    caption: string,
  ): Frame<TableState> => ({ state: { kind: "word", written, reader }, caption });
  const words = [
    word(
      0,
      null,
      say(
        "Да 는 러시아어로 '네' 라는 뜻입니다. 두 글자입니다.",
        "Да is Russian for yes. It is two letters.",
      ),
    ),
    word(
      1,
      null,
      say(
        "ISO 8859-5 로 적으면 바이트 B4 D0 입니다.",
        "Written with ISO 8859-5 it is the bytes B4 D0.",
      ),
    ),
    word(
      3,
      null,
      say(
        "KOI8-R 로는 E4 C1, 윈도우의 표로는 C4 E0 입니다. 같은 글자의 표가 셋입니다.",
        "With KOI8-R it is E4 C1, with the Windows table C4 E0. Three tables hold the same letters.",
      ),
    ),
    word(
      3,
      "koi8-r",
      say(
        "윈도우의 표로 적은 C4 E0 을 KOI8-R 로 읽으면 엉뚱한 글자가 나옵니다.",
        "Read the Windows bytes C4 E0 as KOI8-R and the wrong letters come out.",
      ),
    ),
    word(
      3,
      "windows-1251",
      say(
        "적은 표와 같은 표로 읽어야 Да 가 됩니다. 바이트와 함께 표의 이름을 알려야 합니다.",
        "Only the table it was written with gives Да. The table's name has to travel with the bytes.",
      ),
    ),
  ];

  const mix = (tried: number, unicode: boolean, caption: string): Frame<TableState> => ({
    state: { kind: "mix", tried, unicode },
    caption,
  });
  const mixes = [
    mix(
      0,
      false,
      say(
        "프랑스어의 é 와 러시아어의 я 를 한 글에 적으려 합니다.",
        "One text needs the French é and the Russian я.",
      ),
    ),
    mix(1, false, say("ISO 8859-1 에는 é 가 있지만 я 가 없습니다.", "ISO 8859-1 has é but no я.")),
    mix(
      3,
      false,
      say(
        "ISO 8859-5 에는 я 만 있고, 그리스 글자의 표에는 둘 다 없습니다.",
        "ISO 8859-5 has only я, and the Greek table has neither.",
      ),
    ),
    mix(
      3,
      true,
      say(
        "유니코드는 글자마다 다른 번호를 줍니다. 그래서 둘을 한 글에 적을 수 있습니다.",
        "Unicode gives every letter a number of its own, so both fit in one text.",
      ),
    ),
  ];

  return [
    { label: say("뒤의 128칸", "The other 128 places"), frames: halves },
    { label: say("러시아 글자의 표 셋", "Three Russian tables"), frames: words },
    { label: say("두 나라 글자를 함께", "Two countries at once"), frames: mixes },
  ];
}
