// 깨진 글자 읽기 (NET-026): 다른 표로 읽은 글을 되돌리기, 읽지 못한 표시를 저장해 버린 글, 무늬로 까닭 고르기.
// 깨진 글은 표로 실제로 읽어서 만든다. 다만 무늬 다섯은 브라우저가 그린 것을 적어 둔다: Node 와 브라우저는 표에 없는
// 바이트를 다르게 건너뛰어, 셈해서 그리면 빌드한 쪽과 브라우저의 글자가 어긋난다.
import type { Scenario } from "@/components/stage/scenario";
import { decode, hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const WORD = "안녕";
export const WORD_BYTES: readonly number[] = utf8(WORD);
export const LATIN = "windows-1252";
/** 바이트 하나가 글자 하나가 된다 */
export const LATIN_LETTERS: readonly string[] = WORD_BYTES.map((b) => decode([b], LATIN));
export interface BackState {
  kind: "back";
  at: "bytes" | "wrong" | "undo" | "right";
}

export const KOREAN = "가나다";
/** '가나다' 를 EUC-KR 로 적은 바이트 (표에서 읽어 맞춰 본다, frames.test.ts) */
export const KOREAN_BYTES: readonly number[] = [0xb0, 0xa1, 0xb3, 0xaa, 0xb4, 0xd9];
export const UNREAD: readonly string[] = [...decode(KOREAN_BYTES, "utf-8")];
export const SAVED: readonly number[] = utf8(UNREAD.join(""));
export const AGAIN: readonly string[] = [...decode(SAVED, "euc-kr")];
export interface LostState {
  kind: "lost";
  /** 보이는 줄 수. 적은 글, 읽은 글, 저장한 바이트, 다시 읽은 글 */
  rows: 1 | 2 | 3 | 4;
  /** 처음 바이트가 사라졌음을 짚는다 */
  gone: boolean;
}

/** '안녕' 을 EUC-KR 로 적은 바이트 */
export const EUC_WORD: readonly number[] = [0xbe, 0xc8, 0xb3, 0xe7];
export interface Pattern {
  seen: string;
  wrote: "UTF-8" | "EUC-KR" | "saved";
  read: string;
  undo: "yes" | "file" | "no";
}
export const PATTERNS: readonly Pattern[] = [
  { seen: "ì•ˆë…•", wrote: "UTF-8", read: LATIN, undo: "yes" },
  { seen: "¾È³ç", wrote: "EUC-KR", read: LATIN, undo: "yes" },
  { seen: "\ufffd덈뀞", wrote: "UTF-8", read: "EUC-KR", undo: "file" },
  { seen: "\ufffdȳ\ufffd", wrote: "EUC-KR", read: "UTF-8", undo: "file" },
  { seen: "占싫놂옙", wrote: "saved", read: "EUC-KR", undo: "no" },
];
export interface PatternState {
  kind: "pattern";
  rows: number;
}

export type GarbledState = BackState | LostState | PatternState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: GarbledState): string {
  if (s.kind === "back") {
    const read =
      s.at === "bytes" ? "" : ` | ${s.at === "right" ? `utf-8 ${WORD}` : LATIN_LETTERS.join("")}`;
    return `${s.at}: ${text(WORD_BYTES)}${read}`;
  }
  if (s.kind === "lost")
    return [text(KOREAN_BYTES), UNREAD.join(""), text(SAVED), AGAIN.join("")]
      .slice(0, s.rows)
      .concat(s.gone ? ["first bytes gone"] : [])
      .join(" | ");
  return PATTERNS.slice(0, s.rows)
    .map((p) => `${p.seen} ${p.wrote} ${p.read} ${p.undo}`)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<GarbledState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const back = (at: BackState["at"], caption: string): Frame<GarbledState> => ({
    state: { kind: "back", at },
    caption,
  });
  const backs = [
    back(
      "bytes",
      say(
        "'안녕' 을 UTF-8 로 적은 여섯 바이트입니다.",
        "Here is 안녕 written in UTF-8, six bytes long.",
      ),
    ),
    back(
      "wrong",
      say(
        "windows-1252 로 읽으면 바이트마다 글자가 하나씩 나옵니다.",
        "Read it as windows-1252 and every byte becomes a letter of its own.",
      ),
    ),
    back(
      "undo",
      say(
        "글자마다 같은 표에서 번호를 되찾으면 여섯 바이트가 그대로 돌아옵니다.",
        "Look each letter up in the same table and the six bytes come back unchanged.",
      ),
    ),
    back(
      "right",
      say(
        "그 바이트를 UTF-8 로 읽으면 '안녕' 입니다.",
        "Read those bytes as UTF-8 and you get 안녕.",
      ),
    ),
  ];

  const lost = (rows: LostState["rows"], caption: string, gone = false): Frame<GarbledState> => ({
    state: { kind: "lost", rows, gone },
    caption,
  });
  const losts = [
    lost(
      1,
      say(
        "'가나다' 를 EUC-KR 로 적은 여섯 바이트입니다.",
        "Here is 가나다 written in EUC-KR, six bytes long.",
      ),
    ),
    lost(
      2,
      say(
        "UTF-8 로 읽습니다. 맞는 바이트가 하나도 없어 여섯 자리 모두 읽지 못한 표시입니다.",
        "Read it as UTF-8. None of the bytes fit, so all six become the unreadable mark.",
      ),
    ),
    lost(
      3,
      say(
        "그대로 저장하면 표시마다 EF BF BD 세 바이트가 적힙니다.",
        "Save it like this and each mark is written as the three bytes EF BF BD.",
      ),
    ),
    lost(
      4,
      say(
        "저장한 파일을 EUC-KR 로 읽으면 둘씩 묶여 占쏙옙 이 세 번 나옵니다.",
        "Read the saved file as EUC-KR. The bytes pair up and 占쏙옙 appears three times.",
      ),
    ),
    lost(
      4,
      say(
        "처음의 B0 A1 은 저장한 파일 어디에도 없습니다. 이제 되돌릴 수 없습니다.",
        "The original B0 A1 is nowhere in the saved file. There is no way back now.",
      ),
      true,
    ),
  ];

  const pattern = (rows: number, caption: string): Frame<GarbledState> => ({
    state: { kind: "pattern", rows },
    caption,
  });
  const patterns = [
    pattern(
      1,
      say(
        "깨진 '안녕' 입니다. 세 글자마다 ê ë ì í 가 나오면 UTF-8 을 서유럽 표로 읽은 것입니다.",
        "Ways 안녕 can break. One of ê ë ì í in every three letters: UTF-8 read with a Western table.",
      ),
    ),
    pattern(
      2,
      say(
        "기호나 대문자가 두 글자마다 나오면 EUC-KR 을 서유럽 표로 읽은 것입니다.",
        "A symbol or a capital in every two letters: EUC-KR read with the same Western table.",
      ),
    ),
    pattern(
      3,
      say(
        "낯선 한글이나 한자가 나오면 UTF-8 을 EUC-KR 로 읽은 것입니다.",
        "Odd Korean letters or Chinese characters: UTF-8 read as EUC-KR.",
      ),
    ),
    pattern(
      4,
      say(
        "읽지 못한 표시가 대부분이면 EUC-KR 을 UTF-8 로 읽은 것입니다.",
        "Mostly unreadable marks: EUC-KR read as UTF-8.",
      ),
    ),
    pattern(
      5,
      say(
        "占 이 보이면 그 표시를 저장까지 한 것입니다. 이것만은 되돌릴 수 없습니다.",
        "If you see 占, those marks were saved. That is the one you cannot undo.",
      ),
    ),
  ];

  return [
    { label: say("되돌릴 수 있는 깨짐", "Damage you can undo"), frames: backs },
    { label: say("저장해 버린 깨짐", "Damage that was saved"), frames: losts },
    { label: say("무늬로 까닭 고르기", "Telling causes apart"), frames: patterns },
  ];
}
