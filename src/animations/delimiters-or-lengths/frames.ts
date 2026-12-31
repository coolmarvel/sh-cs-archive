// 끝을 표시할까, 길이를 적을까 (NET-027): 쉼표로 끊은 줄에서 내용의 쉼표가 말썽을 부리고, 길이를 앞에 적으면 내용을 볼 필요가 없고,
// 전체 길이를 모르면 토막마다 길이를 적는다. 읽는 쪽은 적힌 줄을 실제로 끊어 읽는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const VALUES = ["Kim", "20", "Seoul, Korea"] as const;

/** 쉼표마다 끊는다. 따옴표를 알면 따옴표 안의 쉼표는 지나친다 */
export function cut(line: string, quotes: boolean): string[] {
  const out = [""];
  let inside = false;
  for (const c of line) {
    if (quotes && c === '"') inside = !inside;
    else if (c === "," && !inside) out.push("");
    else out[out.length - 1] += c;
  }
  return out;
}
export const PLAIN = VALUES.join(",");
export const QUOTED = VALUES.map((x) => (x.includes(",") ? `"${x}"` : x)).join(",");
export interface CommaState {
  kind: "comma";
  quoted: boolean;
  read: boolean;
}
export const lineOf = (s: CommaState) => (s.quoted ? QUOTED : PLAIN);
export const cellsOf = (s: CommaState) => cut(lineOf(s), s.quoted);

/** 길이를 앞에 적은 조각들. wrong 은 셋째 길이를 하나 작게 적었나 */
export const lengths = (wrong: boolean) =>
  VALUES.map((x, i) => x.length - (wrong && i === 2 ? 1 : 0));
export interface LengthState {
  kind: "length";
  /** 가져온 값의 수 */
  taken: number;
  wrong: boolean;
}
/** 적힌 길이만 보고 가져온 값과, 그 뒤에 남은 글 */
export function take(s: LengthState): { values: string[]; rest: string } {
  const sizes = lengths(s.wrong);
  const values = VALUES.slice(0, s.taken).map((x, i) => x.slice(0, sizes[i]));
  const rest = s.taken === VALUES.length ? VALUES[2].slice(sizes[2]) : "";
  return { values, rest };
}

export const CHUNKS = ["Hello", ", w", "orld"] as const;
export interface ChunkState {
  kind: "chunk";
  sent: number;
  ended: boolean;
}

export type SplitState = CommaState | LengthState | ChunkState;

export function describe(s: SplitState): string {
  if (s.kind === "comma") return `${lineOf(s)}${s.read ? ` = ${cellsOf(s).join(" | ")}` : ""}`;
  if (s.kind === "length") {
    const { values, rest } = take(s);
    return `${lengths(s.wrong).join(" ")}: ${values.join(" | ") || "-"}${rest ? ` + ${rest}` : ""}`;
  }
  return `chunks ${CHUNKS.slice(0, s.sent)
    .map((c) => `${c.length} ${c}`)
    .join(" | ")}${s.ended ? " | 0" : ""}`;
}

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const comma = (quoted: boolean, read: boolean, caption: string): Frame<SplitState> => ({
    state: { kind: "comma", quoted, read },
    caption,
  });
  const commas = [
    comma(
      false,
      false,
      say(
        "값 셋을 쉼표로 이어 한 줄로 적습니다.",
        "Three values are joined with commas into one line.",
      ),
    ),
    comma(
      false,
      true,
      say(
        "읽는 쪽이 쉼표마다 끊으면 넷이 됩니다. 내용의 쉼표에서도 끊었습니다.",
        "The reader cuts at every comma and gets four. It also cut at the comma inside a value.",
      ),
    ),
    comma(
      true,
      false,
      say(
        "쉼표가 든 값은 따옴표로 쌉니다.",
        "Wrap the value that contains a comma in quotation marks.",
      ),
    ),
    comma(
      true,
      true,
      say(
        "따옴표 안의 쉼표는 내용으로 봅니다. 다시 셋입니다.",
        "A comma inside quotation marks counts as content. It is three again.",
      ),
    ),
  ];

  const length = (taken: number, caption: string, wrong = false): Frame<SplitState> => ({
    state: { kind: "length", taken, wrong },
    caption,
  });
  const sized = [
    length(
      0,
      say(
        "이번에는 값마다 앞에 길이를 적습니다. 끊는 글자는 없습니다.",
        "This time each value has its length in front. No character marks the end.",
      ),
    ),
    length(
      1,
      say(
        "길이 3 을 읽고 세 바이트를 가져옵니다. Kim 입니다.",
        "Read the length 3 and take three bytes. That is Kim.",
      ),
    ),
    length(
      2,
      say(
        "바로 뒤가 다음 길이입니다. 2 를 읽고 20 을 가져옵니다.",
        "Right after it comes the next length. Read 2 and take 20.",
      ),
    ),
    length(
      3,
      say(
        "12 를 읽고 열두 바이트를 가져옵니다. 안에 쉼표가 있어도 상관없습니다.",
        "Read 12 and take twelve bytes. The comma inside makes no difference.",
      ),
    ),
    length(
      3,
      say(
        "대신 길이를 11 로 잘못 적으면 a 가 남아 다음 길이로 읽힙니다. 그 뒤가 모두 밀립니다.",
        "But write 11 by mistake and an a is left over. It is read as the next length, and all after it shifts.",
      ),
      true,
    ),
  ];

  const chunk = (sent: number, ended: boolean, caption: string): Frame<SplitState> => ({
    state: { kind: "chunk", sent, ended },
    caption,
  });
  const chunks = [
    chunk(
      0,
      false,
      say(
        "내용을 만들면서 보냅니다. 모두 몇 바이트일지 아직 모릅니다.",
        "The content is sent while it is being made. Nobody knows the total size yet.",
      ),
    ),
    chunk(
      1,
      false,
      say(
        "만들어진 다섯 바이트를 먼저 보냅니다. 앞에 이 토막의 길이 5 를 적습니다.",
        "Five bytes are ready, so send them first, with this chunk's length, 5, in front.",
      ),
    ),
    chunk(
      3,
      false,
      say(
        "만들어지는 대로 토막을 이어 보냅니다. 길이는 3 과 4 입니다.",
        "Send more chunks as they are made. Their lengths are 3 and 4.",
      ),
    ),
    chunk(
      3,
      true,
      say(
        "길이 0 인 토막이 끝이라는 표시입니다. 받는 쪽은 이어 붙여 열두 바이트를 얻습니다.",
        "A chunk of length 0 marks the end. The receiver joins the chunks and has twelve bytes.",
      ),
    ),
  ];

  return [
    { label: say("끊는 글자가 내용에 나오면", "A comma inside a value"), frames: commas },
    { label: say("길이를 앞에 적으면", "Length in front"), frames: sized },
    { label: say("전체 길이를 모를 때", "When the total is unknown"), frames: chunks },
  ];
}
