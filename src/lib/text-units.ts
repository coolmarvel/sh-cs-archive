// 글꼴을 재지 않고 글자 폭을 어림한다. 장면의 글자 크기(components/stage)와 표의 짧은 칸(lesson-table)이 함께 쓴다.

/** 글자 폭 어림(em). 한글, 한자, 가나는 1, 나머지는 고정폭 0.6 이나 본문 글꼴 0.56 */
export function textUnits(text: string, mono = false): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code >= 0x1100 && (code <= 0x11ff || (code >= 0x2e80 && code <= 0xffdc))) units += 1;
    else units += mono ? 0.6 : ch === " " ? 0.34 : 0.57;
  }
  return units;
}
