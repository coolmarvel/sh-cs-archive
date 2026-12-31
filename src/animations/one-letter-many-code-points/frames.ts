// 화면의 글자 하나와 번호 여럿 (NET-026): 모은 '각' 과 푼 '각', 이름이 같아 보이는 두 파일, 번호 다섯으로 된 그림 문자.
import type { Scenario } from "@/components/stage/scenario";
import { codePoint, hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const LETTER = "각";
export const SOLID = LETTER.normalize("NFC");
export const LOOSE = LETTER.normalize("NFD");
/** 푼 번호 셋의 이름. 첫소리, 가운뎃소리, 끝소리 */
export const SOUNDS = ["ㄱ", "ㅏ", "ㄱ"] as const;
export interface FormState {
  kind: "form";
  loose: boolean;
  bytes: boolean;
  /** 둘째 글도 모은 모습으로 맞추었나 */
  joined: boolean;
}
export const secondOf = (s: FormState) => (s.joined ? SOLID : LOOSE);

export const FILE = "보고서.txt";
export const NAMES: readonly string[] = [FILE.normalize("NFC"), FILE.normalize("NFD")];
export interface FileState {
  kind: "file";
  files: 1 | 2;
  /** 이름의 바이트를 견주었나 */
  compared: boolean;
  /** 자판으로 친 이름으로 찾는다 */
  typed: boolean;
}
/** 자판으로 친 이름은 모은 모습이다 */
export const TYPED = FILE.normalize("NFC");

export const JOINER = "\u200d";
export const PEOPLE = ["\u{1F468}", "\u{1F469}", "\u{1F466}"] as const;
export const FAMILY = PEOPLE.join(JOINER);
export const NUMBERS: readonly string[] = [...FAMILY];
export interface FamilyState {
  kind: "family";
  open: boolean;
  /** 잇는 번호를 짚는다 */
  joiner: boolean;
  /** 앞의 번호 하나만 남긴다 */
  cut: boolean;
}

export type LetterState = FormState | FileState | FamilyState;

const text = (s: string) => utf8(s).map(hex).join(" ");
const points = (s: string) => [...s].map(codePoint).join(" ");
export function describe(s: LetterState): string {
  if (s.kind === "form") {
    const line = (word: string) => `${points(word)}${s.bytes ? ` = ${text(word)}` : ""}`;
    return `${line(SOLID)}${s.loose ? ` | ${line(secondOf(s))}` : ""}${s.bytes ? ` | ${secondOf(s) === SOLID ? "same" : "different"}` : ""}`;
  }
  if (s.kind === "file")
    return `${NAMES.slice(0, s.files)
      .map((n) => `${[...n].length} numbers${s.compared ? `, ${utf8(n).length} bytes` : ""}`)
      .join(" | ")}${s.typed ? ` | typed finds ${NAMES.indexOf(TYPED) + 1}` : ""}`;
  return `${s.open ? points(s.cut ? NUMBERS[0] : FAMILY) : "one picture"}${s.joiner ? " | U+200D joins" : ""}${s.cut ? " | only the first" : ""}`;
}

export function scenarios(locale: Locale): Scenario<LetterState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const form = (
    loose: boolean,
    bytes: boolean,
    joined: boolean,
    caption: string,
  ): Frame<LetterState> => ({ state: { kind: "form", loose, bytes, joined }, caption });
  const forms = [
    form(
      false,
      false,
      false,
      say(
        "'각' 을 번호 하나로 적었습니다. U+AC01 입니다.",
        "각 is written here as a single number, U+AC01.",
      ),
    ),
    form(
      true,
      false,
      false,
      say(
        "첫소리, 가운뎃소리, 끝소리를 번호 셋으로 적어도 화면에는 같은 '각' 입니다.",
        "Its three sounds can also be written as three numbers. On screen it is the same 각.",
      ),
    ),
    form(
      true,
      true,
      false,
      say(
        "바이트로는 셋과 아홉입니다. 바이트로 견주면 다른 글입니다.",
        "In bytes they are three and nine. Compared byte by byte, they are different texts.",
      ),
    ),
    form(
      true,
      true,
      true,
      say(
        "둘째 글을 모은 모습으로 맞춥니다. 이제 바이트까지 같습니다.",
        "Bring the second one to the composed form. Now even the bytes match.",
      ),
    ),
  ];

  const file = (
    files: FileState["files"],
    compared: boolean,
    typed: boolean,
    caption: string,
  ): Frame<LetterState> => ({ state: { kind: "file", files, compared, typed }, caption });
  const files = [
    file(
      1,
      false,
      false,
      say(
        "폴더에 보고서.txt 가 있습니다. 이름을 모은 모습으로 적은 파일입니다.",
        "A folder holds a file named 보고서.txt. Its name is in the composed form.",
      ),
    ),
    file(
      2,
      false,
      false,
      say(
        "이름을 푼 모습으로 적은 파일이 들어옵니다. 화면에는 같은 이름이 둘입니다.",
        "A file arrives whose name is in the decomposed form. On screen, the two names look the same.",
      ),
    ),
    file(
      2,
      true,
      false,
      say(
        "파일 시스템은 이름을 바이트로 견줍니다. 13바이트와 22바이트라 다른 파일입니다.",
        "The file system compares names as bytes. One is 13 bytes and one is 22, so both stay.",
      ),
    ),
    file(
      2,
      true,
      true,
      say(
        "자판으로 친 이름은 모은 모습입니다. 첫 파일만 찾습니다.",
        "A name typed on the keyboard is composed. It finds only the first file.",
      ),
    ),
  ];

  const family = (
    open: boolean,
    joiner: boolean,
    cut: boolean,
    caption: string,
  ): Frame<LetterState> => ({ state: { kind: "family", open, joiner, cut }, caption });
  const families = [
    family(
      false,
      false,
      false,
      say(
        "가족을 그린 그림 문자입니다. 화면에서는 글자 하나입니다.",
        "This is the family emoji. On screen it is one character.",
      ),
    ),
    family(
      true,
      false,
      false,
      say(
        "번호로는 다섯입니다. 남자, 여자, 남자아이의 번호 사이에 U+200D 가 두 번 들어 있습니다.",
        "As numbers it is five: a man, a woman and a boy, with U+200D in each of the two gaps.",
      ),
    ),
    family(
      true,
      true,
      false,
      say(
        "U+200D 는 보이지 않는 번호입니다. 양옆을 한 그림으로 이어 달라는 뜻입니다.",
        "U+200D is invisible. It asks for the two beside it to be joined into one picture.",
      ),
    ),
    family(
      true,
      false,
      true,
      say(
        "번호 하나가 한 글자인 줄 알고 앞의 하나만 남기면 남자만 남습니다.",
        "Count each number as one character, keep only the first, and just the man is left.",
      ),
    ),
  ];

  return [
    { label: say("번호 하나와 번호 셋", "One number or three"), frames: forms },
    { label: say("이름이 같은 파일 둘", "Two files, one name"), frames: files },
    { label: say("번호 다섯인 그림 문자", "An emoji of five numbers"), frames: families },
  ];
}
