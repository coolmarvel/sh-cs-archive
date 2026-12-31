// 숫자가 든 문장의 말 (DESIGN.md 17.9): 뒤의 조사, 하나일 때의 말. 값에 따라 문장을 만드는 단계 설명이 쓴다.
// 이 아카이브는 숫자와 조사를 띄어 쓴다("7 을"). 그 자리에서 줄이 바뀌지 않게 붙이는 일은 keep-words 가 한다.

/** 소수는 둘째 자리까지, 끝의 0 은 뺀다 */
const spoken = (n: number) => String(Math.round(n * 100) / 100);

/** 숫자를 한자어로 읽을 때 끝 글자에 받침이 있나 (영, 일, 삼, 육, 칠, 팔, 십, 백, 천) */
export function hasFinal(n: number): boolean {
  const s = spoken(n);
  const d = Number(s.at(-1));
  if (s.includes(".")) return [0, 1, 3, 6, 7, 8].includes(d);
  if (n === 0 || d === 0) return true;
  return [1, 3, 6, 7, 8].includes(d);
}

/** 숫자 뒤에 알맞은 조사를 붙인다: josa(7, "을", "를") = "7 을" */
export const josa = (n: number, withFinal: string, without: string) =>
  `${spoken(n)} ${hasFinal(n) ? withFinal : without}`;

/** 으로/로: 받침이 없거나 ㄹ 받침(일, 칠, 팔)이면 로 */
export const ro = (n: number) => {
  const s = spoken(n);
  const rieul = [1, 7, 8].includes(Number(s.at(-1)));
  return `${s} ${hasFinal(n) && !rieul ? "으로" : "로"}`;
};

/** 횟수. 하나면 칸 번호 "1번" 으로 읽히지 않게 "한 번" 이라고 적는다 */
export const times = (n: number) => (n === 1 ? "한 번" : `${n}번`);

/** 영어의 개수: plural(1, "swap") = "1 swap", plural(3, "swap") = "3 swaps" */
export const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
