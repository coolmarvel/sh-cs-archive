// UDP 헤더 (NET-003): HELLO 앞에 두 바이트짜리 칸 넷을 하나씩 붙인다. 길이와 체크섬은 여기서 실제로 셈한다.
// 같은 주소, 같은 포트로 보낸 진짜 데이터그램을 잡아 보면 c350 2328 000d 4977 이다(frames.test.ts 가 견준다).
import { hexOf } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const DATA = "HELLO";
export const SRC_IP = "192.0.2.10";
export const DST_IP = "198.51.100.20";
/** IP 헤더에 적히는 UDP 의 번호 (RFC 768 Protocol Number) */
export const PROTOCOL = 17;
export const FIELDS = ["src", "dst", "length", "checksum"] as const;
export type Field = (typeof FIELDS)[number];

const bytesOf = (text: string) => [...text].map((c) => c.charCodeAt(0));
const two = (n: number) => [n >> 8, n & 0xff];

/** 16비트씩 더하고 넘친 자리를 다시 더한 뒤 뒤집는다 (RFC 768, 1의 보수) */
export function checksum(bytes: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >> 16);
  return ~sum & 0xffff || 0xffff;
}

/** 헤더 네 칸의 값. 체크섬에는 IP 주소와 프로토콜 번호(17), 길이로 만든 가짜 헤더가 함께 들어간다 */
export function udpHeader(src: number, dst: number, data: string): Record<Field, number> {
  const body = bytesOf(data);
  const length = 8 + body.length;
  const pseudo = [...`${SRC_IP}.${DST_IP}`.split(".").map(Number), 0, PROTOCOL, ...two(length)];
  const header = [...two(src), ...two(dst), ...two(length), 0, 0];
  return { src, dst, length, checksum: checksum([...pseudo, ...header, ...body]) };
}

export interface UdpHeaderState {
  /** 붙은 칸과 값 */
  fields: readonly { id: Field; text: string }[];
  /** 이번에 붙거나 가리키는 칸 */
  hero: Field | null;
  /** 길이를 재는 자 */
  ruler: boolean;
  /** 가짜 헤더: 잠깐 빌려 온 주소 둘, 프로토콜 번호, 길이 */
  borrowed: boolean;
  /** 체크섬이 더하는 것들에 모두 불이 들어온다 */
  covered: boolean;
  /** 없는 칸의 빈자리 */
  missing: boolean;
  /** 다 된 데이터그램을 모아 보는 마지막 단계 */
  done: boolean;
}

export function describe(s: UdpHeaderState): string {
  return [
    `header ${s.fields.length * 2} bytes: ${s.fields.map((f) => `${f.id} ${f.text}`).join(", ") || "none"}`,
    `data ${DATA}`,
    ...(s.borrowed ? [`borrowed ${SRC_IP}, ${DST_IP}, protocol ${PROTOCOL}, length 13`] : []),
    ...(s.covered ? ["checksum covers borrowed values, header and data"] : []),
    ...(s.missing ? ["no sequence number, no acknowledgment number"] : []),
    ...(s.done ? [`complete: ${s.fields.length * 2 + DATA.length} bytes`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<UdpHeaderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const header = udpHeader(50000, 9000, DATA);
  const text = (id: Field) => (id === "checksum" ? hexOf(header[id], 4) : String(header[id]));
  const frames: Frame<UdpHeaderState>[] = [];
  const push = (
    count: number,
    more: Partial<Omit<UdpHeaderState, "fields">>,
    ko: string,
    en: string,
  ) =>
    frames.push({
      state: {
        fields: FIELDS.slice(0, count).map((id) => ({ id, text: text(id) })),
        hero: null,
        ruler: count >= 3,
        borrowed: false,
        covered: false,
        missing: false,
        done: false,
        ...more,
      },
      caption: say(ko, en),
    });
  push(
    0,
    {},
    "앱이 보내 달라고 건넨 것은 HELLO 입니다. 한 글자가 1바이트, 모두 5바이트입니다.",
    "The app hands over HELLO to be sent. One letter is 1 byte, so 5 bytes in all.",
  );
  push(
    1,
    { hero: "src" },
    "맨 앞에 출발 포트가 붙습니다. 답장이 돌아올 번호입니다.",
    "First comes the source port, the number a reply should go to.",
  );
  push(
    2,
    { hero: "dst" },
    "다음은 도착 포트, 받을 프로그램의 번호입니다. 두 번호는 예시입니다.",
    "Then the destination port, the number of the receiving program. Both are examples.",
  );
  push(
    3,
    { hero: "length" },
    "길이는 13입니다. 아직 빈칸까지 넣은 헤더 8에 데이터 5를 더했습니다.",
    "The length is 13: 8 for the header, the empty field included, plus 5 for the data.",
  );
  push(
    3,
    { borrowed: true },
    "오류 검사에 쓰려고 예시 주소 둘, UDP 의 번호 17, 길이 13을 잠깐 빌려 옵니다.",
    "For the error check we borrow two example addresses, UDP's own number 17 and the length 13.",
  );
  push(
    4,
    { hero: "checksum", borrowed: true, covered: true },
    "체크섬은 빌린 값과 헤더, 데이터를 모두 더한 뒤 비트를 뒤집은 값입니다.",
    "The checksum adds the borrowed values, header and data, then flips the bits of the sum.",
  );
  push(
    4,
    { hero: "checksum" },
    "빌린 값은 보내지 않습니다. 4977은 16진수이고, 실제로 잡은 값과 같습니다.",
    "The borrowed values are not sent. 4977 is hexadecimal and matches a real capture.",
  );
  push(
    4,
    { missing: true },
    "순서 번호와 확인 번호는 없습니다. 그래서 UDP 는 손실을 알 길이 없습니다.",
    "There is no sequence or acknowledgment number, so UDP cannot notice a loss.",
  );
  push(
    4,
    { done: true },
    "이것이 전부입니다. 2바이트씩 네 칸에 데이터 5바이트, 모두 13바이트입니다.",
    "That is all of it: four 2-byte fields and 5 bytes of data, 13 bytes in total.",
  );
  return [{ label: say("헤더 붙이기", "Add the header"), frames }];
}
