// 해시 함수 (DSA-006). 장면에 나오는 세 가지 계산이다. 모두 손으로 따라 셀 수 있는 작은 수로 한다.
import { lettersOf } from "../hash-table-slots/hash";

/** 앞의 수에 by 를 곱하고 다음 글자를 더해 간다. 지나온 수를 차례로 */
export const rolling = (key: string, by: number): number[] =>
  lettersOf(key).reduce<number[]>((seen, n) => [...seen, (seen.at(-1) ?? 0) * by + n], []);

/** 곱한 수의 아래 여섯 자리(이진수) 가운데 위 세 자리. 64 로 나눈 나머지를 8 로 나눈 몫과 같다 */
export function topDigits(n: number, by: number) {
  const product = n * by;
  const low = product % 64;
  return { product, low, slot: Math.floor(low / 8) };
}
