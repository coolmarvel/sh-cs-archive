// 비밀 수를 섞는 해시 (DSA-006). 앞의 수에 비밀 수를 곱하고 다음 글자를 더한 뒤, 소수 1,009 로 나눈 나머지만 남긴다.
import { lettersOf } from "../hash-table-slots/hash";

export const PRIME = 1009;
export const secretHash = (key: string, secret: number) =>
  lettersOf(key).reduce((h, n) => (h * secret + n) % PRIME, 0);
