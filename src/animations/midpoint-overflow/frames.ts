// 가운데를 구하다 넘친다 (DSA-007). 크기가 정해진 정수는 가장 큰 수 다음이 가장 작은 수다(2의 보수).
// (lo + hi) / 2 는 합이 넘쳐 음수가 되고, lo + (hi - lo) / 2 는 넘치지 않는다. 8비트와 32비트로 실제로 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Bits = 8 | 32;
export const maxOf = (bits: Bits) => 2 ** (bits - 1) - 1;
export const minOf = (bits: Bits) => -(2 ** (bits - 1));
/** 그 크기의 정수에 담기는 값. 넘치면 반대쪽 끝에서 이어진다 */
export function wrap(value: number, bits: Bits): number {
  const size = 2 ** bits;
  return ((((value - minOf(bits)) % size) + size) % size) + minOf(bits);
}
/** 0 쪽으로 버리는 나눗셈 */
export const half = (value: number) => Math.trunc(value / 2);

export const NUMBERS: Record<Bits, { lo: number; hi: number }> = {
  8: { lo: 100, hi: 120 },
  32: { lo: 1_500_000_000, hi: 2_000_000_000 },
};

export interface OverflowState {
  bits: Bits;
  /** start 두 수, reach 끝까지 감, wrapped 반대쪽에서 이어짐, halved 반으로 나눔, safe 차이의 절반을 더함 */
  step: "start" | "reach" | "wrapped" | "halved" | "safe";
}

export function results(bits: Bits) {
  const { lo, hi } = NUMBERS[bits];
  const sum = wrap(lo + hi, bits);
  return { lo, hi, real: lo + hi, sum, bad: half(sum), good: lo + half(hi - lo) };
}

/** 지금 표시가 서 있는 수 */
export function mark(s: OverflowState): number {
  const r = results(s.bits);
  return { start: r.lo, reach: maxOf(s.bits), wrapped: r.sum, halved: r.bad, safe: r.good }[s.step];
}

export const comma = (n: number) => n.toLocaleString("en-US");

export function scenarios(locale: Locale): Scenario<OverflowState>[] {
  const ko = locale === "ko";
  const at = (bits: Bits, step: OverflowState["step"], caption: string): Frame<OverflowState> => ({
    state: { bits, step },
    caption,
  });
  return [
    {
      label: ko ? "작은 수로 보기" : "With small numbers",
      frames: [
        at(
          8,
          "start",
          ko
            ? "음수도 담는 8비트 정수는 -128 부터 127 까지입니다. lo 는 100, hi 는 120 입니다."
            : "An 8-bit integer that can be negative holds only -128 to 127. Here lo is 100 and hi is 120.",
        ),
        at(
          8,
          "reach",
          ko
            ? "둘을 더하려고 100 에서 오른쪽으로 120 걸음을 갑니다. 27걸음 만에 끝인 127 입니다."
            : "To add them, we go 120 steps to the right from 100. After 27 steps we are at the end, 127.",
        ),
        at(
          8,
          "wrapped",
          ko
            ? "127 다음은 -128 입니다. 반대쪽 끝에서 나머지를 마저 가면 220 이 아니라 -36 입니다."
            : "After 127 comes -128. The other steps go on from there, and we end at -36 instead of 220.",
        ),
        at(
          8,
          "halved",
          ko
            ? "2로 나누면 -18 입니다. 배열에 -18번 칸은 없습니다."
            : "Halved, that is -18. No array has a cell number -18.",
        ),
        at(
          8,
          "safe",
          ko
            ? "차이를 먼저 구합니다. 20 의 절반인 10 을 lo 에 더하면 110 이고, 끝을 넘지 않습니다."
            : "Take the difference first. Half of 20 is 10. Added to lo it gives 110, well inside the line.",
        ),
      ],
    },
    {
      label: ko ? "32비트에서는" : "With 32 bits",
      frames: [
        at(
          32,
          "start",
          ko
            ? "흔히 쓰는 32비트 정수는 약 21억까지 담습니다. lo 는 15억, hi 는 20억입니다."
            : "The common 32-bit integer goes up to about 2.1 billion. Here lo is 1.5 billion, hi 2 billion.",
        ),
        at(
          32,
          "wrapped",
          ko
            ? "합은 35억이라 들어가지 않습니다. 반대쪽에서 이어져 약 -7억 9천만이 됩니다."
            : "The sum is 3.5 billion and does not fit. It comes around from the other side: about -795 million.",
        ),
        at(
          32,
          "halved",
          ko
            ? "2로 나눠도 음수입니다. 배열이 작을 때는 멀쩡하다가 아주 커지면 틀립니다."
            : "Halved, it is still negative. All is well with small arrays, and it fails once they are huge.",
        ),
        at(
          32,
          "safe",
          ko
            ? "차이 5억의 절반을 lo 에 더하면 17억 5천만입니다. lo 와 hi 가 0 이상이면 넘치지 않습니다."
            : "Half the difference of 500 million, added to lo, is 1.75 billion. From 0 up, this never overflows.",
        ),
      ],
    },
  ];
}

export function describe(s: OverflowState): string {
  const r = results(s.bits);
  const what = {
    start: `lo ${r.lo}, hi ${r.hi}`,
    reach: `reached the largest value ${maxOf(s.bits)}`,
    wrapped: `lo + hi = ${r.real} is stored as ${r.sum}`,
    halved: `half of it is ${r.bad}`,
    safe: `lo + (hi - lo) / 2 = ${r.good}`,
  }[s.step];
  return `${s.bits} bits: ${what}`;
}
