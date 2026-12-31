// 작은 수는 짧게 적기 (NET-027): 비트를 일곱씩 나눠 담고 맨 앞 비트로 이어짐을 알린다. 그 비트로 이어진 줄에서 수를 하나씩 떼고,
// 음수는 0 에 가까운 차례로 번호를 다시 매겨 짧게 적는다. 바이트는 모두 실제로 셈한다.
import type { Scenario } from "@/components/stage/scenario";
import { bitsOf, hex } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 0 이상의 수를 일곱 비트씩, 작은 쪽부터. 뒤에 더 있으면 맨 앞 비트가 1 이다 */
export function varint(n: bigint): number[] {
  const out: number[] = [];
  for (; n > 127n; n >>= 7n) out.push(Number(n & 127n) | 128);
  return [...out, Number(n)];
}
/** 0, -1, 1, -2, 2 를 차례로 0, 1, 2, 3, 4 로 */
export const zigzag = (n: number) => (n < 0 ? -2 * n - 1 : 2 * n);

export const NUMBER = 300;
export const BITS = NUMBER.toString(2);
/** 뒤에서부터 일곱 개씩 끊은 것. 앞의 조각이 짧다 */
export const PIECES: readonly string[] = [BITS.slice(0, -7), BITS.slice(-7)];
export const BYTES = varint(BigInt(NUMBER));
const STAGES = ["number", "cut", "swap", "mark", "hex"] as const;
export interface PackState {
  kind: "pack";
  at: (typeof STAGES)[number];
}
export const reached = (s: PackState, at: PackState["at"]) =>
  STAGES.indexOf(s.at) >= STAGES.indexOf(at);

export const NUMBERS = [5, 300, 150] as const;
export const STREAM: readonly number[] = NUMBERS.flatMap((n) => varint(BigInt(n)));
export const more = (byte: number) => byte >= 128;
/** 맨 앞 비트가 0 인 바이트에서 수가 끝난다 */
export function numbersIn(
  bytes: readonly number[],
): { at: number; bytes: number[]; value: number }[] {
  const out: { at: number; bytes: number[]; value: number }[] = [];
  let at = 0;
  bytes.forEach((byte, i) => {
    if (more(byte)) return;
    const own = bytes.slice(at, i + 1);
    out.push({ at, bytes: own, value: own.reduceRight((n, b) => n * 128 + (b & 127), 0) });
    at = i + 1;
  });
  return out;
}
export interface StreamState {
  kind: "stream";
  read: number;
}

/** -1 을 64비트로 두고 그대로 적은 것 */
export const RAW = varint(BigInt.asUintN(64, -1n));
export const ORDER = [0, -1, 1, -2, 2, -3, 3] as const;
export const SAMPLES = [-1, 1, -64, 63] as const;
export interface SignState {
  kind: "sign";
  at: "raw" | "order" | "one" | "samples";
}

export type NumberState = PackState | StreamState | SignState;

const text = (bytes: readonly number[]) => bytes.map(hex).join(" ");
export function describe(s: NumberState): string {
  if (s.kind === "pack") return `${s.at}: ${NUMBER} = ${PIECES.join(" ")} = ${text(BYTES)}`;
  if (s.kind === "stream")
    return `${text(STREAM)}: ${numbersIn(STREAM)
      .slice(0, s.read)
      .map((n) => n.value)
      .join(" ")}`;
  return `${s.at}: -1 raw ${text(RAW)}${s.at === "raw" ? "" : ` | ${ORDER.map((n) => `${n}=${zigzag(n)}`).join(" ")}`}${
    s.at === "samples"
      ? ` | ${SAMPLES.map((n) => `${n} ${text(varint(BigInt(zigzag(n))))}`).join(" ")}`
      : ""
  }`;
}
export const paddedBits = (piece: string) => bitsOf(parseInt(piece, 2), 7);

export function scenarios(locale: Locale): Scenario<NumberState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const pack = (at: PackState["at"], caption: string): Frame<NumberState> => ({
    state: { kind: "pack", at },
    caption,
  });
  const packs = [
    pack(
      "number",
      say(
        "300 은 비트로 아홉 개입니다. 바이트 하나에는 들어가지 않습니다.",
        "The number 300 takes nine bits. That doesn't fit in one byte.",
      ),
    ),
    pack(
      "cut",
      say(
        "뒤에서부터 일곱 개씩 끊습니다. 앞에는 둘이 남습니다.",
        "Cut off seven at a time, starting from the back. Two are left at the front.",
      ),
    ),
    pack(
      "swap",
      say(
        "앞 조각을 0 으로 채워 일곱으로 맞추고, 작은 쪽 조각을 먼저 놓습니다.",
        "Fill the front piece with 0s to make seven, and put the lower piece first.",
      ),
    ),
    pack(
      "mark",
      say(
        "뒤에 더 있으면 1, 마지막이면 0 을 맨 앞에 붙입니다.",
        "Put a 1 in front if more bytes follow, and a 0 in front of the last one.",
      ),
    ),
    pack(
      "hex",
      say(
        "여덟 비트씩 두 바이트, AC 02 입니다. 폭을 4바이트로 정했다면 네 바이트였습니다.",
        "Two bytes of eight bits each: AC 02. With a fixed width of 4 bytes it would have taken four.",
      ),
    ),
  ];

  const stream = (read: number, caption: string): Frame<NumberState> => ({
    state: { kind: "stream", read },
    caption,
  });
  const streams = [
    stream(
      0,
      say(
        "수 여러 개를 이어 적은 다섯 바이트입니다. 위는 바이트마다의 맨 앞 비트입니다.",
        "Five bytes holding several numbers in a row. Above each byte is its first bit.",
      ),
    ),
    stream(
      1,
      say(
        "05 의 맨 앞 비트는 0 입니다. 이 바이트에서 수 하나가 끝나고, 5 입니다.",
        "The first bit of 05 is 0, so one number ends right here. It is 5.",
      ),
    ),
    stream(
      2,
      say(
        "AC 는 맨 앞 비트가 1 이라 다음 바이트까지 읽습니다. 02 에서 끝나고 300 입니다.",
        "The first bit of AC is 1, so read on. The number ends at 02, and it is 300.",
      ),
    ),
    stream(
      3,
      say(
        "96 01 은 150 입니다. 길이도 끊는 글자도 없이 셋을 나눠 읽었습니다.",
        "96 01 is 150. All three were told apart with no lengths and no separators.",
      ),
    ),
  ];

  const sign = (at: SignState["at"], caption: string): Frame<NumberState> => ({
    state: { kind: "sign", at },
    caption,
  });
  const signs = [
    sign(
      "raw",
      say(
        "-1 을 64비트로 두면 비트가 모두 1 입니다. 그대로 나눠 담으면 열 바이트입니다.",
        "As a 64-bit number, -1 is all 1s. Packed as it is, it takes ten bytes.",
      ),
    ),
    sign(
      "order",
      say(
        "그래서 0 에 가까운 차례로 번호를 다시 매깁니다. 음수와 양수가 번갈아 옵니다.",
        "So number them again, nearest to 0 first. Negative and positive take turns.",
      ),
    ),
    sign(
      "one",
      say(
        "-1 의 번호는 1 입니다. 이 번호를 적으면 한 바이트입니다.",
        "The new number of -1 is 1. Write that instead, and one byte is enough.",
      ),
    ),
    sign(
      "samples",
      say(
        "0 에 가까운 수는 부호와 상관없이 짧습니다. -64 부터 63 까지 한 바이트입니다.",
        "Numbers near 0 are short whatever their sign. From -64 to 63 they take one byte.",
      ),
    ),
  ];

  return [
    { label: say("일곱 비트씩 나눠 담기", "Seven bits at a time"), frames: packs },
    { label: say("이어진 줄에서 떼어 읽기", "Reading them from a stream"), frames: streams },
    { label: say("음수를 짧게", "Short negative numbers"), frames: signs },
  ];
}
