// 줄여서 보내기 (NET-019, CASE-723). 바이트와 시간은 실험에서 잰 값이고, 되풀이는 squeeze.ts 가 찾는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { squeeze } from "./squeeze";

/** 같은 페이지를 그대로 받을 때와 gzip 으로 받을 때 */
export const PAGE = { plain: { bytes: 30_000, ms: 425 }, gzip: { bytes: 6_000, ms: 325 } } as const;
/** 조각 하나에 싣는 바이트(어림)와, 처음 한 번에 보내는 조각의 수 */
export const LOAD = 1_400;
export const FIRST = 10;
export const segments = (bytes: number) => Math.ceil(bytes / LOAD);

/** 줄마다 나누어 보인다 */
export const LINES = ["<ul>", "<li>tea</li>", "<li>milk tea</li>", "<li>iced tea</li>"] as const;
export const TEXT = LINES.join("");
export const TOKENS = squeeze(TEXT);

export type Talk = "ask" | "answer" | null;

export interface CompressState {
  view: "trip" | "repeat";
  /** 지금 가는 말 */
  talk: Talk;
  /** 보낼 것이 줄었나 */
  small: boolean;
  /** 브라우저가 받아서 풀었나 */
  opened: boolean;
  /** 지금까지 적은 토막의 수와, 바로 앞 단계까지의 수 */
  written: number;
  before: number;
  sum: boolean;
}

const plainOf = (written: number) =>
  TOKENS.slice(0, written).reduce((n, { back, len }) => n + (back === undefined ? len : 0), 0);
export const pointersOf = (written: number) =>
  TOKENS.slice(0, written).filter(({ back }) => back !== undefined).length;
export const lettersOf = plainOf;

export function describe(s: CompressState): string {
  if (s.view === "repeat") {
    const last = TOKENS[s.written - 1];
    return [
      `written ${lettersOf(s.written)} letters, ${pointersOf(s.written)} pointers`,
      ...(s.sum
        ? [`${TEXT.length} letters in all`]
        : last
          ? [
              last.back === undefined
                ? `as is: ${last.text}`
                : `${last.back} back, ${last.len} long`,
            ]
          : []),
    ].join(" | ");
  }
  const { bytes, ms } = s.small ? PAGE.gzip : PAGE.plain;
  return [
    `${bytes} bytes in ${segments(bytes)} segments`,
    ...(s.talk ? [s.talk === "ask" ? "accept gzip, br" : "content is gzip"] : []),
    ...(s.opened ? [`opened: ${PAGE.plain.bytes} bytes`] : []),
    ...(s.sum ? [`${PAGE.plain.ms} ms or ${ms} ms`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<CompressState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const n = (value: number) => value.toLocaleString("en-US");
  const base: CompressState = {
    view: "trip",
    talk: null,
    small: false,
    opened: false,
    written: 0,
    before: 0,
    sum: false,
  };
  const at = (part: Partial<CompressState>, ko: string, en: string): Frame<CompressState> => ({
    state: { ...base, ...part },
    caption: say(ko, en),
  });
  const repeat = (before: number, written: number, ko: string, en: string, sum = false) =>
    at({ view: "repeat", before, written, sum }, ko, en);
  const { plain, gzip } = PAGE;

  return [
    {
      label: say("주고받기", "Asking and answering"),
      frames: [
        at(
          {},
          `페이지는 ${n(plain.bytes)}바이트입니다. 조각 ${segments(plain.bytes)}개라 두 번에 나눠 옵니다.`,
          `The page is ${n(plain.bytes)} bytes. That is ${segments(plain.bytes)} segments, so it comes in two rounds.`,
        ),
        at(
          { talk: "ask" },
          "브라우저는 청할 때마다 제가 풀 줄 아는 방식을 적어 보냅니다.",
          "With every request the browser lists the kinds of compression it can undo.",
        ),
        at(
          { small: true },
          `서버가 그 가운데 gzip 으로 줄였습니다. ${n(gzip.bytes)}바이트, 조각 ${segments(gzip.bytes)}개입니다.`,
          `The server picks gzip from the list. Now it is ${n(gzip.bytes)} bytes, ${segments(gzip.bytes)} segments.`,
        ),
        at(
          { small: true, talk: "answer" },
          "무엇으로 줄였는지 적어 보냅니다. 처음에 보낼 수 있는 열 개 안에 다 들어갑니다.",
          "The answer says how it was compressed. It all fits into the first round of ten segments.",
        ),
        at(
          { small: true, opened: true },
          `브라우저가 풀면 ${n(plain.bytes)}바이트가 그대로 돌아옵니다. 한 글자도 다르지 않습니다.`,
          `The browser undoes it and has all ${n(plain.bytes)} bytes back, every letter the same.`,
        ),
        at(
          { small: true, opened: true, sum: true },
          `두 번째 왕복을 기다릴 일이 없어졌습니다. ${plain.ms} ms 가 ${gzip.ms} ms 로 줄었습니다.`,
          `There is no second round to wait for. ${plain.ms} ms became ${gzip.ms} ms.`,
        ),
      ],
    },
    {
      label: say("되풀이를 줄이는 법", "Writing repeats briefly"),
      frames: [
        repeat(
          0,
          0,
          `어느 목록의 앞부분 ${TEXT.length}자입니다. 같은 글이 자꾸 다시 나옵니다.`,
          `The first ${TEXT.length} letters of a list. The same text keeps coming back.`,
        ),
        repeat(
          0,
          1,
          "처음 13자는 앞에 없던 글이라 그대로 적습니다.",
          "The first 13 letters have not appeared before, so they are written as they are.",
        ),
        repeat(
          1,
          2,
          "li> 는 8칸 앞에 있습니다. 글자 대신 몇 칸 앞에서 몇 자인지만 적습니다.",
          "li> already stands 8 places back. Instead of the letters, write how far back and how long.",
        ),
        repeat(
          2,
          3,
          "이어지는 <li> 도 12칸 앞에 있습니다. 네 글자를 한 번에 가리킵니다.",
          "The <li> that follows stands 12 places back. One pointer covers all four letters.",
        ),
        repeat(
          3,
          4,
          "milk 와 빈칸은 처음 나왔습니다. 그대로 적습니다.",
          "milk and the space are new. They are written as they are.",
        ),
        repeat(
          4,
          5,
          "이번에는 열두 자를 한 번에 가리킵니다. 되풀이가 길수록 많이 줄어듭니다.",
          "This time one pointer covers twelve letters. The longer the repeat, the more is saved.",
        ),
        repeat(
          5,
          7,
          "iced 만 새로 적고, 빈칸부터 끝까지 아홉 자는 다시 17칸 앞을 가리킵니다.",
          "Only iced is written. The nine letters after it point 17 places back again.",
        ),
        repeat(
          7,
          7,
          `${TEXT.length}자가 글자 ${lettersOf(7)}개와 가리킴 ${pointersOf(7)}개가 되었습니다. 풀 때는 적힌 대로 베끼면 됩니다.`,
          `${TEXT.length} letters became ${lettersOf(7)} letters and ${pointersOf(7)} pointers. To undo it, copy as told.`,
          true,
        ),
      ],
    },
  ];
}
