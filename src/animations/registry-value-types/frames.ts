// 레지스트리 값의 종류 (OS-008). 첫 시나리오는 글자가 같은 REG_SZ 와 REG_EXPAND_SZ 를 세 사람이 읽는다.
// 둘째는 10 을 저장하는 세 가지 방법이 어떤 수를 넣는지 견준다. 넣은 수는 윈도우 10 의 reg add 와 reg import 로 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type TextType = "REG_SZ" | "REG_EXPAND_SZ";
export type Reader = "query" | "sh" | "kim";

export const TEXT = "%USERPROFILE%\\bin";

/** 읽는 프로그램이 가진 변수. 레지스트리가 아니라 프로그램 쪽에 있다 */
const PROFILE: Record<Exclude<Reader, "query">, string> = {
  sh: "C:\\Users\\sh",
  kim: "C:\\Users\\kim",
};

/** 읽는 쪽이 받는 글자. 종류가 펼쳐도 된다고 할 때만 %이름% 을 제 변수로 바꾼다 */
export function read(type: TextType, reader: Reader): string {
  if (reader === "query" || type === "REG_SZ") return TEXT;
  return TEXT.replace("%USERPROFILE%", PROFILE[reader]);
}

/** 폴더 경로로 쓸 수 있나. % 가 남아 있으면 그런 폴더는 없다 */
export const usable = (text: string) => !text.includes("%");

export type Way = "command" | "file" | "window" | "fixed";
/** 저장하려던 수 */
export const WANTED = 10;
/** 방법마다 친 글자와, 그 자리가 읽는 진법 */
export const WAYS: Record<Way, { typed: string; base: 10 | 16 }> = {
  command: { typed: "/d 10", base: 10 },
  file: { typed: "dword:00000010", base: 16 },
  window: { typed: "10", base: 16 },
  fixed: { typed: "dword:0000000a", base: 16 },
};

/** 친 글자의 숫자 부분을 그 자리의 진법으로 읽는다 */
export const stored = (way: Way) =>
  parseInt(WAYS[way].typed.replace(/^(\/d |dword:)/, ""), WAYS[way].base);

export interface TextState {
  kind: "text";
  /** 두 값의 종류. 마지막 단계에서 둘째가 REG_SZ 로 바뀐다 */
  types: readonly [TextType, TextType];
  reader: Reader | null;
}

export interface NumberState {
  kind: "number";
  /** 지금까지 해 본 방법. 마지막이 지금 */
  tried: readonly Way[];
}

export type TypeState = TextState | NumberState;

export function scenarios(locale: Locale): Scenario<TypeState>[] {
  const ko = locale === "ko";
  const text = (
    reader: Reader | null,
    caption: string,
    second: TextType = "REG_EXPAND_SZ",
  ): Frame<TypeState> => ({
    state: { kind: "text", types: ["REG_SZ", second], reader },
    caption,
  });
  const number = (tried: readonly Way[], caption: string): Frame<TypeState> => ({
    state: { kind: "number", tried },
    caption,
  });
  return [
    {
      label: ko ? "글자는 같은데" : "The same text",
      frames: [
        text(
          null,
          ko
            ? "HKLM 에 데이터의 글자가 똑같은 값이 둘 있습니다. 다른 것은 종류뿐입니다."
            : "Two values in HKLM hold exactly the same text. Only their type is different.",
        ),
        text(
          "query",
          ko
            ? "reg query 는 적힌 그대로 보여 줍니다. 레지스트리가 글자를 바꿔 주지는 않습니다."
            : "reg query shows the text as it is stored. The registry itself does not change it.",
        ),
        text(
          "sh",
          ko
            ? "sh 의 프로그램은 REG_EXPAND_SZ 만 펼칩니다. %이름% 자리에 제 변수의 값을 넣습니다."
            : "sh's program expands only REG_EXPAND_SZ: it puts its own variable in place of %name%.",
        ),
        text(
          "kim",
          ko
            ? "kim 의 프로그램이 읽으면 kim 의 폴더가 나옵니다. 값 하나가 두 사람에게 다 맞습니다."
            : "Read by kim's program it becomes kim's folder. One value fits both people.",
        ),
        text(
          "kim",
          ko
            ? "같은 글자를 REG_SZ 로 다시 저장하면 % 가 그대로 남아, 폴더를 찾지 못합니다."
            : "Saved again as REG_SZ, the same text keeps its % signs, and the folder is not found.",
          "REG_SZ",
        ),
      ],
    },
    {
      label: ko ? "10 은 몇일까" : "How much is 10",
      frames: [
        number(
          [],
          ko
            ? "프로그램에 10분을 뜻하는 수 10 을 REG_DWORD 값으로 넣으려고 합니다."
            : "The number 10, meaning ten minutes, is to be stored as a REG_DWORD value.",
        ),
        number(
          ["command"],
          ko
            ? "reg add 의 /d 10 은 10진수로 읽힙니다. 들어간 수는 10 입니다."
            : "reg add reads /d 10 as a decimal number. The number stored is 10.",
        ),
        number(
          ["command", "file"],
          ko
            ? ".reg 파일의 dword: 뒤는 늘 16진수입니다. 00000010 을 넣으면 16 입니다."
            : "In a .reg file the digits after dword: are always hexadecimal. 00000010 is 16.",
        ),
        number(
          ["command", "file", "window"],
          ko
            ? "편집기 창에서 16진수가 골라진 채 10 을 쳐도 16 이 들어갑니다."
            : "Typing 10 in the editor while hexadecimal is selected also stores 16.",
        ),
        number(
          ["command", "file", "window", "fixed"],
          ko
            ? "10 을 16진수로 적으면 a 입니다. dword:0000000a 라고 적어야 10 이 들어갑니다."
            : "Ten in hexadecimal is a. Only dword:0000000a stores the number 10.",
        ),
      ],
    },
  ];
}

export const hex = (n: number) => `0x${n.toString(16)}`;

export function describe(s: TypeState): string {
  if (s.kind === "number") {
    const list = s.tried.map(
      (w) => `${w} ${WAYS[w].typed} stores ${stored(w)} (${hex(stored(w))})`,
    );
    return `wanted ${WANTED}; ${list.join("; ") || "nothing stored yet"}`;
  }
  const rows = s.types.map((type) => {
    if (!s.reader) return `${type} ${TEXT}`;
    const got = read(type, s.reader);
    return `${type} ${TEXT} gives ${got}`;
  });
  return `${rows.join("; ")}${s.reader ? `; read by ${s.reader}` : ""}`;
}
