// 바이트를 적는 법: 16진수, 비트, 글자의 UTF-8 바이트와 유니코드 번호. 글자와 바이트를 다루는 장면이 함께 쓴다.

/** 자릿수를 맞춘 16진수. 대문자로 적는다 */
export const hexOf = (n: number, digits: number): string =>
  n.toString(16).toUpperCase().padStart(digits, "0");
/** 바이트 하나를 16진수 두 자리로. 인자가 하나뿐이라 map 에 그대로 넘겨도 차례 번호가 자릿수로 새지 않는다 */
export const hex = (byte: number): string => hexOf(byte, 2);

export const bitsOf = (n: number, width: number): string => n.toString(2).padStart(width, "0");
/** 바이트 하나를 비트 여덟 개로 */
export const bits = (byte: number): string => bitsOf(byte, 8);

export const utf8 = (text: string): number[] => [...new TextEncoder().encode(text)];

/** 글자 하나의 유니코드 번호. U+ 를 붙여 적는다 */
export const codePoint = (letter: string): string => `U+${hexOf(letter.codePointAt(0)!, 4)}`;

/** 바이트를 그 표로 읽는다. 브라우저와 Node 가 가진 표를 그대로 쓴다 */
export const decode = (bytes: readonly number[], table: string): string =>
  new TextDecoder(table).decode(new Uint8Array(bytes));

/** 글자 하나가 한 바이트 표의 어디에 있나. 없으면 null */
export function byteIn(letter: string, table: string): number | null {
  for (let byte = 0; byte < 256; byte++) if (decode([byte], table) === letter) return byte;
  return null;
}
