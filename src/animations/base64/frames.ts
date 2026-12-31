// 글 속에 바이트 넣기 (NET-027): 스물네 비트를 여섯씩 다시 끊어 글자 넷으로, 모자란 끝은 0 과 = 로, 그리고 누구나 되돌릴 수 있다는 것.
// 비트와 글자는 바이트에서 바로 셈한다.
import type { Scenario } from "@/components/stage/scenario";
import { bits, hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 번호 0 ~ 63 에 매긴 글자 (RFC 4648 표 1) */
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export interface Sextet {
  /** 처음 바이트에서 온 비트 */
  own: string;
  /** 모자라서 채운 0 의 수 */
  filled: number;
  value: number;
  letter: string;
}
/** 바이트의 비트를 이어 놓고 여섯 개씩 다시 끊는다 */
export function sextets(bytes: readonly number[]): Sextet[] {
  const all = bytes.map(bits).join("");
  return Array.from({ length: Math.ceil(all.length / 6) }, (_, i) => {
    const own = all.slice(i * 6, i * 6 + 6);
    const value = parseInt(own.padEnd(6, "0"), 2);
    return { own, filled: 6 - own.length, value, letter: LETTERS[value] };
  });
}
/** 네 글자를 채우려고 붙이는 = 의 수 */
export const pads = (bytes: readonly number[]) => (3 - (bytes.length % 3)) % 3;
export const encode = (bytes: readonly number[]) =>
  sextets(bytes)
    .map((s) => s.letter)
    .join("") + "=".repeat(pads(bytes));

/** PNG 그림 파일의 맨 앞 세 바이트 */
export const WHOLE = [0x89, 0x50, 0x4e] as const;
export interface SplitState {
  kind: "split";
  at: "bytes" | "bits" | "cut" | "values" | "letters";
}
const STAGES = ["bytes", "bits", "cut", "values", "letters"] as const;
export const reached = (s: SplitState, at: SplitState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

export interface TailState {
  kind: "tail";
  text: "Hi" | "H";
  at: "cut" | "filled" | "letters";
}

export const SECRET = "user:pass";
export const ENCODED = encode(utf8(SECRET));
export interface PlainState {
  kind: "plain";
  at: "sent" | "seen" | "read" | "sealed";
}

export type Base64State = SplitState | TailState | PlainState;

export function describe(s: Base64State): string {
  if (s.kind === "split")
    return `${s.at}: ${WHOLE.map(hex).join(" ")} | ${sextets(WHOLE)
      .map((x) => `${x.own}=${x.value}=${x.letter}`)
      .join(" ")}`;
  if (s.kind === "tail") {
    const bytes = utf8(s.text);
    return `${s.text} ${s.at}: ${sextets(bytes)
      .map((x) => `${x.own}${s.at === "cut" ? "" : "0".repeat(x.filled)}`)
      .join(" ")}${s.at === "letters" ? ` = ${encode(bytes)}` : ""}`;
  }
  return `${s.at}: ${ENCODED}${s.at === "read" ? ` = ${SECRET}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<Base64State>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const split = (at: SplitState["at"], caption: string): Frame<Base64State> => ({
    state: { kind: "split", at },
    caption,
  });
  const splits = [
    split(
      "bytes",
      say(
        "PNG 그림의 첫 세 바이트입니다. 89 로 시작하는 UTF-8 글자가 없어 글에 그대로 못 넣습니다.",
        "These are the first three bytes of a PNG image. No UTF-8 letter starts with 89, so text can't hold it as is.",
      ),
    ),
    split(
      "bits",
      say(
        "비트로 펼치면 여덟 개씩 셋, 모두 스물네 개입니다.",
        "In bits that is three groups of eight, twenty-four in all.",
      ),
    ),
    split(
      "cut",
      say(
        "같은 비트를 이번에는 여섯 개씩 끊습니다. 넷이 됩니다.",
        "Cut the same bits again, this time into sixes. That makes four groups.",
      ),
    ),
    split(
      "values",
      say(
        "여섯 비트는 0 부터 63 까지의 수입니다. 34, 21, 1, 14 입니다.",
        "Six bits make a number from 0 to 63. These are 34, 21, 1 and 14.",
      ),
    ),
    split(
      "letters",
      say(
        "수마다 정해진 글자가 있습니다. 세 바이트가 네 글자 iVBO 가 되었습니다.",
        "Each number has a letter assigned to it. Three bytes have become four letters, iVBO.",
      ),
    ),
  ];

  const tail = (
    text: TailState["text"],
    at: TailState["at"],
    caption: string,
  ): Frame<Base64State> => ({
    state: { kind: "tail", text, at },
    caption,
  });
  const tails = [
    tail(
      "Hi",
      "cut",
      say(
        "Hi 는 두 바이트, 열여섯 비트입니다. 여섯씩 끊으면 마지막은 넷뿐입니다.",
        "Hi is two bytes, or sixteen bits. Cut into sixes, the last group has only four.",
      ),
    ),
    tail(
      "Hi",
      "filled",
      say("모자란 두 자리를 0 으로 채웁니다.", "Fill the two missing places with 0."),
    ),
    tail(
      "Hi",
      "letters",
      say(
        "글자 셋이 나옵니다. 넷을 채우려고 끝에 = 를 하나 붙입니다.",
        "That gives three letters. Add one = at the end to make it four.",
      ),
    ),
    tail(
      "H",
      "cut",
      say(
        "H 하나뿐이면 여덟 비트입니다. 여섯과 둘로 끊깁니다.",
        "With only H there are eight bits. They split into six and two.",
      ),
    ),
    tail(
      "H",
      "letters",
      say(
        "0 을 넷 채우면 글자 둘이고, = 를 둘 붙입니다. 길이는 늘 4의 배수입니다.",
        "Fill in four 0s for two letters, then add two =. The length is always a multiple of four.",
      ),
    ),
  ];

  const plain = (at: PlainState["at"], caption: string): Frame<Base64State> => ({
    state: { kind: "plain", at },
    caption,
  });
  const plains = [
    plain(
      "sent",
      say(
        "이름과 비밀번호를 Base64 로 바꿔 서버에 보냅니다.",
        "A name and password go to the server, turned into Base64.",
      ),
    ),
    plain(
      "seen",
      say(
        "가는 길에서 누군가 그 글자를 봅니다. 뜻 모를 열두 글자입니다.",
        "Someone along the way sees the letters. Twelve of them, with no obvious meaning.",
      ),
    ),
    plain(
      "read",
      say(
        "글자의 표는 공개되어 있습니다. 거꾸로 바꾸면 비밀번호까지 그대로 나옵니다.",
        "But the table of letters is public. Turn them back, and there is the password.",
      ),
    ),
    plain(
      "sealed",
      say(
        "숨기는 일은 암호화가 합니다. TLS 로 보내면 길에서 보아도 읽을 수 없습니다.",
        "Hiding things is the job of encryption. Sent over TLS, it can't be read along the way.",
      ),
    ),
  ];

  return [
    { label: say("세 바이트를 네 글자로", "Three bytes, four letters"), frames: splits },
    { label: say("끝이 모자랄 때", "When the end falls short"), frames: tails },
    { label: say("암호가 아니다", "Not encryption"), frames: plains },
  ];
}
