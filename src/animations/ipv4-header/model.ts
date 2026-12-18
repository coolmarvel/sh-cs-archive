// 옵션 없는 IPv4 헤더 20바이트를 실제로 만든다 (RFC 791 3.1절). 헤더 읽기와 체크섬 장면이 함께 쓴다.
// 자바로 치면 byte[] 를 만들고 16비트씩 더하는 정적 메서드 모음이다.

export interface Ipv4Header {
  ttl: number;
  /** 데이터 칸의 프로토콜 번호. 6 은 TCP */
  protocol: number;
  /** 헤더와 데이터를 합친 길이 */
  totalLength: number;
  src: string;
  dst: string;
}

/** A 가 B 에게 HELLO 를 보낼 때: IP 헤더 20 + TCP 헤더 20 + 5. 주소는 문서용(RFC 5737) */
export const HELLO: Ipv4Header = {
  ttl: 64,
  protocol: 6,
  totalLength: 20 + 20 + 5,
  src: "192.0.2.10",
  dst: "203.0.113.20",
};

const octets = (ip: string) => ip.split(".").map(Number);
const pair = (n: number) => [n >> 8, n & 0xff];

/** 체크섬 칸을 checksum 으로 채운 20바이트. Identification 1, DF 켬 */
export function headerBytes(h: Ipv4Header, checksum = 0): number[] {
  return [
    (4 << 4) | 5, // Version 4, IHL 5
    0, // Type of Service
    ...pair(h.totalLength),
    ...pair(1), // Identification
    ...pair(0b010 << 13), // Flags: DF, Fragment Offset 0
    h.ttl,
    h.protocol,
    ...pair(checksum),
    ...octets(h.src),
    ...octets(h.dst),
  ];
}

/** 바이트 둘씩 묶은 16비트 단어 */
export function words(bytes: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < bytes.length; i += 2) out.push((bytes[i] << 8) | bytes[i + 1]);
  return out;
}

/** 16비트 1의 보수 합: 넘친 자리올림을 맨 아래에 다시 더한다 (RFC 1071) */
export function onesSum(list: readonly number[]): number {
  let sum = 0;
  for (const w of list) {
    sum += w;
    sum = (sum & 0xffff) + (sum >> 16);
  }
  return sum;
}

/** 헤더 체크섬: 체크섬 칸을 0 으로 두고 더한 합을 뒤집은 값 */
export const headerChecksum = (h: Ipv4Header) => ~onesSum(words(headerBytes(h))) & 0xffff;

export const hex = (n: number, digits: number) =>
  n.toString(16).toUpperCase().padStart(digits, "0");
