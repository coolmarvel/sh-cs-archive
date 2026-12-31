// 모르는 곳에서 온 자료를 읽을 때 (NET-027): 적힌 길이를 믿지 않고, 펼치면 커지는 글에 상한을 두고, 만들 수 있는 종류를 정해 둔다.
// 길이와 펼친 크기는 적힌 그대로 셈한다. 메모리를 실제로 잡지는 않는다.
import type { Scenario } from "@/components/stage/scenario";
import { hex, utf8 } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const CLAIMED = 4_000_000_000;
export const BODY = utf8("Kim");
export const HEAD = [24, 16, 8, 0].map((shift) => Math.floor(CLAIMED / 2 ** shift) % 256);
/** 읽는 쪽이 한 번에 받아 주기로 정한 크기: 1MB */
export const LIMIT = 1_000_000;
export type Verdict = "too long" | "over limit" | "ok";
export const judge = (claimed: number, left: number): Verdict =>
  claimed > left ? "too long" : claimed > LIMIT ? "over limit" : "ok";
export interface ClaimState {
  kind: "claim";
  at: "came" | "trusted" | "compared" | "refused";
}

/** 이름 하나가 앞의 이름을 열 번 되풀이한다. 첫 이름은 두 글자다 */
export const NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const grown = (i: number) => 2 * 10 ** i;
export interface GrowState {
  kind: "grow";
  /** 펼쳐 본 이름의 수 */
  names: number;
  stopped: boolean;
}

export const KINDS = ["report", "order"] as const;
export type Kind = (typeof KINDS)[number] | "command";
export const allowed = (kind: Kind) => (KINDS as readonly Kind[]).includes(kind);
export interface KindState {
  kind: "kind";
  data: Kind;
  made: boolean;
  /** 만들 수 있는 종류를 정해 두었나 */
  list: boolean;
}

export type UntrustedState = ClaimState | GrowState | KindState;

export function describe(s: UntrustedState): string {
  if (s.kind === "claim")
    return `${s.at}: ${[...HEAD, ...BODY].map(hex).join(" ")} says ${CLAIMED}, has ${BODY.length}${s.at === "refused" ? `, ${judge(CLAIMED, BODY.length)}` : ""}`;
  if (s.kind === "grow")
    return `${NAMES.slice(0, s.names)
      .map((n, i) => `${n} ${grown(i)}`)
      .join(" | ")}${s.stopped ? ` | stop at ${LIMIT}` : ""}`;
  return `${s.data}${s.list ? ` of ${KINDS.join(", ")}` : ""}${s.made ? (s.list && !allowed(s.data) ? ": refused" : ": made") : ""}`;
}

export function scenarios(locale: Locale): Scenario<UntrustedState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const claim = (at: ClaimState["at"], caption: string): Frame<UntrustedState> => ({
    state: { kind: "claim", at },
    caption,
  });
  const claims = [
    claim(
      "came",
      say(
        "앞의 네 바이트는 길이로 40억입니다. 그런데 실제로 온 글은 세 바이트입니다.",
        "The first four bytes give a length of 4 billion. But only three bytes of text came.",
      ),
    ),
    claim(
      "trusted",
      say(
        "적힌 길이를 믿고 자리부터 마련하면 메모리 4GB 를 달라고 합니다.",
        "Trust that length and set the space aside first, and you ask for 4 GB of memory.",
      ),
    ),
    claim(
      "compared",
      say(
        "자리를 마련하기 전에 견줍니다. 남은 바이트는 셋뿐입니다.",
        "Compare before setting anything aside. Only three bytes are left.",
      ),
    ),
    claim(
      "refused",
      say(
        "맞지 않으니 여기서 거절합니다. 메모리는 쓰지 않았습니다.",
        "They don't match, so refuse the data right here. No memory was used.",
      ),
    ),
  ];

  const grow = (names: number, caption: string, stopped = false): Frame<UntrustedState> => ({
    state: { kind: "grow", names, stopped },
    caption,
  });
  const grows = [
    grow(
      1,
      say(
        "글 안에서 이름을 정해 되풀이해 쓰는 형식이 있습니다. a 는 ha 두 글자입니다.",
        "Some formats let a text define names and reuse them. Here a stands for the two letters ha.",
      ),
    ),
    grow(
      2,
      say(
        "b 는 a 를 열 번 적은 것입니다. 펼치면 20자입니다.",
        "The name b means a, ten times over. Expanded, that is 20 letters.",
      ),
    ),
    grow(
      4,
      say(
        "같은 식으로 c 와 d 를 더하면 2,000자입니다. 줄은 하나씩 느는데 크기는 열 배씩 늡니다.",
        "Add c and d the same way and it is 2,000. Each line adds little, but the size grows tenfold.",
      ),
    ),
    grow(
      8,
      say(
        "h 까지 여덟 줄이면 2천만 자입니다. 적힌 글은 390바이트입니다.",
        "Eight lines, up to h, make 20 million letters. The text itself is 390 bytes.",
      ),
    ),
    grow(
      8,
      say(
        "펼친 크기에 상한을 두면 그 자리에서 멈춥니다. 여기서는 백만 자입니다.",
        "Put a limit on the expanded size and it stops there. Here the limit is one million letters.",
      ),
      true,
    ),
  ];

  const kind = (
    data: Kind,
    made: boolean,
    list: boolean,
    caption: string,
  ): Frame<UntrustedState> => ({
    state: { kind: "kind", data, made, list },
    caption,
  });
  const kinds = [
    kind(
      "report",
      true,
      false,
      say(
        "무엇을 만들지까지 자료에 적는 형식이 있습니다. 읽는 쪽은 적힌 대로 보고서를 만듭니다.",
        "In some formats the data also says what to make. The reader makes a report, as written.",
      ),
    ),
    kind(
      "command",
      false,
      false,
      say(
        "공격하는 쪽이 종류를 바꿔 적어 보냅니다. 이번에는 명령입니다.",
        "An attacker sends data with a different kind written in it. This time it is a command.",
      ),
    ),
    kind(
      "command",
      true,
      false,
      say(
        "적힌 대로 만들면 읽기만 했는데 명령이 실행됩니다.",
        "Make what it says, and merely reading the data runs the command.",
      ),
    ),
    kind(
      "command",
      true,
      true,
      say(
        "만들 수 있는 종류를 읽는 쪽이 정해 두면, 목록에 없는 것은 거절합니다.",
        "Let the reader decide which kinds may be made. Anything not on the list is refused.",
      ),
    ),
  ];

  return [
    { label: say("적힌 길이를 믿으면", "Trusting a length"), frames: claims },
    { label: say("작은 글이 커질 때", "When small text grows"), frames: grows },
    { label: say("자료가 할 일을 고르면", "When data picks the action"), frames: kinds },
  ];
}
