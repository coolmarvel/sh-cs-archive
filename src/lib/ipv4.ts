// IPv4 주소와 접두사 계산. 서브넷 묶음의 장면들이 함께 쓴다.
// 자바의 int 처럼 32비트 수 하나로 다루되, 자바스크립트에서는 >>> 0 으로 부호 없는 수로 되돌린다.

export const toInt = (ip: string) =>
  ip.split(".").reduce((n, byte) => ((n << 8) | Number(byte)) >>> 0, 0);

export const dotted = (n: number) =>
  [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");

/** 접두사 길이를 마스크로. 시프트 거리는 자바처럼 아래 5비트만 쓰이므로 0 은 따로 */
export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);

/** 주소 AND 마스크 */
export const networkOf = (ip: number, prefix: number) => (ip & maskOf(prefix)) >>> 0;

/** 호스트 부분을 모두 1 로 */
export const broadcastOf = (ip: number, prefix: number) =>
  (networkOf(ip, prefix) | ~maskOf(prefix)) >>> 0;

/** 블록 하나의 주소 수: 2 의 (32 - 길이) 제곱 */
export const sizeOf = (prefix: number) => 2 ** (32 - prefix);

/** 앞에서부터 32개의 비트 */
export const bitsOf = (n: number): number[] =>
  Array.from({ length: 32 }, (_, i) => (n >>> (31 - i)) & 1);

/** 마지막 바이트의 여덟 비트 */
export const lastByteBits = (n: number): number[] => bitsOf(n).slice(24);
