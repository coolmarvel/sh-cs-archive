// 장면 글꼴의 글자 폭 (em). 글꼴 파일에서 읽어 적은 값이라 재지 않고도 상자에 맞는 크기를 셈한다 (ADR-0022).
//   한글은 모두 0.864, 고정폭은 모두 0.6, 나머지는 아래 표 (빈칸부터 ~ 까지 1/1000 em)

const ASCII = [
  251, 257, 379, 600, 607, 862, 609, 201, 341, 341, 471, 627, 258, 433, 254, 334, 596, 438, 587,
  617, 624, 597, 613, 552, 606, 613, 254, 254, 627, 627, 627, 479, 880, 646, 619, 693, 686, 567,
  557, 709, 706, 244, 516, 621, 533, 853, 718, 727, 604, 727, 608, 607, 611, 707, 646, 915, 612,
  634, 595, 341, 334, 341, 442, 425, 469, 535, 591, 529, 591, 553, 337, 579, 562, 218, 218, 517,
  218, 834, 557, 567, 579, 579, 350, 496, 340, 553, 529, 777, 513, 529, 513, 341, 306, 341, 627,
];
const HANGUL = 0.864;
const MONO = 0.6;

const isHangul = (code: number) =>
  (code >= 0xac00 && code <= 0xd7a3) || (code >= 0x3131 && code <= 0x318e);

/** 글자 폭의 합 (em). 글자 크기를 곱하면 캔버스의 길이다 */
export function textUnits(text: string, mono = false): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (isHangul(code)) units += HANGUL;
    else if (mono) units += MONO;
    else units += (ASCII[code - 32] ?? 627) / 1000;
  }
  return units;
}

/** 밑줄 아래로 내려오는 높이 (em). 한글은 조금, g, p, y 처럼 꼬리가 있는 글자는 더 내려온다 */
export const textSink = (text: string): number =>
  /[gjpqyQ,;()[\]{}|/@_]/.test(text) ? 0.18 : 0.08;
