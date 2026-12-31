// 이더넷 프레임 (NET-005). 첫 장면은 IP 패킷 앞뒤에 칸이 붙어 프레임이 되는 과정, 둘째 장면은 FCS 로 오류를 찾는 과정.
// 바이트를 실제로 만들고 CRC-32 를 실제로 계산한다. 패킷은 IP 헤더 레슨의 HELLO 패킷과 같은 45바이트다.
import { bits } from "@/lib/bytes";
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Part = "dst" | "src" | "type" | "data" | "pad" | "fcs";
/** 선 위의 차례 */
export const ORDER: readonly Part[] = ["dst", "src", "type", "data", "pad", "fcs"];
export const MIN_FRAME = 64;
export const MIN_DATA = 46;

const A = { mac: [2, 0, 0, 0, 0, 0x0a], ip: [192, 168, 0, 10] };
const B = { mac: [2, 0, 0, 0, 0, 0x0b], ip: [192, 168, 0, 20] };
const TEXT = [..."HELLO"].map((c) => c.charCodeAt(0));

/** 이더넷, gzip, 자바의 CRC32 가 함께 쓰는 CRC-32 (다항식 0x04C11DB7, 비트를 뒤집어 0xEDB88320) */
export function crc32(bytes: readonly number[]): number {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return ~crc >>> 0;
}

export const hex8 = (n: number) => n.toString(16).padStart(8, "0");

/** 16비트 1의 보수 합의 반전 (IP 와 TCP 체크섬) */
function checksum(bytes: readonly number[]): number[] {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  const c = ~sum & 0xffff;
  return [c >> 8, c & 0xff];
}

/** A 가 B 에게 보내는 IP 패킷: IP 헤더 20 + TCP 헤더 20 + HELLO 5 */
export function helloPacket(): number[] {
  const tcpLen = 20 + TEXT.length;
  const tcp = (sum: number[]) => [
    ...[0xc3, 0x50, 0x13, 0x88], // 포트 50000 -> 5000
    ...[0, 0, 0, 1, 0, 0, 0, 1], // 순서 번호, 확인 번호
    ...[0x50, 0x18, 0xfa, 0xf0], // 헤더 20바이트, PSH ACK, 창 64240
    ...sum,
    ...[0, 0],
    ...TEXT,
  ];
  const pseudo = [...A.ip, ...B.ip, 0, 6, 0, tcpLen];
  const ip = (sum: number[]) => [
    ...[0x45, 0, 0, 20 + tcpLen, 0x12, 0x34, 0x40, 0, 64, 6],
    ...sum,
    ...A.ip,
    ...B.ip,
  ];
  return [...ip(checksum(ip([0, 0]))), ...tcp(checksum([...pseudo, ...tcp([0, 0])]))];
}

/** FCS 를 뺀 프레임. 데이터 칸이 46바이트가 되도록 0 을 채운다 */
export function buildFrame(packet: readonly number[]): Record<Exclude<Part, "fcs">, number[]> {
  return {
    dst: B.mac,
    src: A.mac,
    type: [0x08, 0x00],
    data: [...packet],
    pad: Array.from({ length: Math.max(0, MIN_DATA - packet.length) }, () => 0),
  };
}

export const FRAME = buildFrame(helloPacket());
export const BYTES = ORDER.flatMap((p) => (p === "fcs" ? [] : FRAME[p]));
export const FCS = crc32(BYTES);
export const SIZE: Record<Part, number> = {
  dst: FRAME.dst.length,
  src: FRAME.src.length,
  type: FRAME.type.length,
  data: FRAME.data.length,
  pad: FRAME.pad.length,
  fcs: 4,
};
/** 글자 O 가 든 자리: 마지막 패딩 바로 앞 바이트 */
const LAST_LETTER = BYTES.length - SIZE.pad - 1;

export interface BuildState {
  kind: "build";
  parts: readonly Part[];
  total: number;
  added: Part | null;
  /** 받는 카드가 읽는 칸 */
  reading: boolean;
}

export interface CheckState {
  kind: "check";
  letters: readonly string[];
  /** 마지막 글자의 비트 여덟 개 */
  bits: string;
  written: string;
  computed: string | null;
  flipped: boolean;
  verdict: "ok" | "drop" | null;
}

export type EthernetState = BuildState | CheckState;

export function describe(s: EthernetState): string {
  if (s.kind === "build")
    return `${ORDER.filter((p) => s.parts.includes(p))
      .map((p) => `${p} ${SIZE[p]}`)
      .join(" + ")} = ${s.total} bytes${s.reading ? " | reading dst" : ""}`;
  return [
    `data ${s.letters.join("")}`,
    `last byte ${s.bits}`,
    `FCS ${s.written}`,
    `computed ${s.computed ?? "-"}`,
    ...(s.verdict ? [s.verdict] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<EthernetState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const build: Frame<EthernetState>[] = [];
  const parts = new Set<Part>(["data"]);
  const total = () => [...parts].reduce((n, p) => n + SIZE[p], 0);
  const add = (part: Part | null, ko: string, en: string, reading = false) => {
    if (part) parts.add(part);
    build.push({
      state: {
        kind: "build",
        parts: ORDER.filter((p) => parts.has(p)),
        total: total(),
        added: part,
        reading,
      },
      caption: say(ko, en),
    });
  };
  add(
    null,
    "IP 패킷 45바이트를 같은 랜의 B 에게 보내려 합니다.",
    "A 45-byte IP packet is about to go to B on the same LAN.",
  );
  add(
    "pad",
    "데이터 칸은 46바이트부터입니다. 모자란 1바이트를 0 으로 채웁니다.",
    "The data field starts at 46 bytes, so the missing byte is filled with zero.",
  );
  add(
    "type",
    "앞에 타입을 붙입니다. 0x0800 은 안에 IPv4 가 들었다는 뜻입니다.",
    "The type goes in front. 0x0800 says that there is IPv4 inside.",
  );
  add(
    "src",
    "그 앞에 보내는 A 의 MAC 주소를 붙입니다.",
    "In front of that goes the MAC address of A, the sender.",
  );
  add(
    "dst",
    "맨 앞은 받을 B 의 MAC 주소입니다. 여기까지가 헤더 14바이트입니다.",
    "At the very front is the MAC address of B, the receiver. The 14-byte header is done.",
  );
  add(
    "fcs",
    "끝에 검사 값 FCS 를 붙입니다. 이더넷의 최소 길이, 64바이트가 됐습니다.",
    "The check value, the FCS, goes at the end. The frame is now 64 bytes, Ethernet's minimum.",
  );
  add(
    null,
    "받는 카드는 맨 앞 6바이트만 읽어도 자기 것인지 압니다.",
    "A card that receives it only has to read the first 6 bytes to know whether it is its own.",
    true,
  );

  const check: Frame<EthernetState>[] = [];
  let bytes = [...BYTES];
  const look = (next: Partial<CheckState>, ko: string, en: string) => {
    const at = LAST_LETTER - TEXT.length + 1;
    check.push({
      state: {
        kind: "check",
        letters: bytes.slice(at, at + TEXT.length).map((b) => String.fromCharCode(b)),
        bits: bits(bytes[LAST_LETTER]),
        written: hex8(FCS),
        computed: null,
        flipped: bytes[LAST_LETTER] !== BYTES[LAST_LETTER],
        verdict: null,
        ...next,
      },
      caption: say(ko, en),
    });
  };
  look(
    {},
    "프레임이 닿았습니다. 끝에 보낸 쪽이 계산해 적은 값이 있습니다.",
    "A frame has arrived. At its end is the value the sender computed.",
  );
  look(
    { computed: hex8(crc32(bytes)) },
    "받는 쪽도 앞의 모든 바이트로 같은 계산을 해 봅니다.",
    "The receiver does the same calculation over all the bytes in front.",
  );
  look(
    { computed: hex8(crc32(bytes)), verdict: crc32(bytes) === FCS ? "ok" : "drop" },
    "두 값이 같습니다. 오는 길에 망가지지 않았으니 받아들입니다.",
    "The two values match. Nothing was damaged on the way, so the frame is accepted.",
  );
  bytes = bytes.map((b, i) => (i === LAST_LETTER ? b ^ 1 : b));
  look(
    {},
    "이번 프레임은 오는 길에 비트 하나가 뒤집혀 O 가 N 이 됐습니다.",
    "In this frame one bit flipped on the way, and the O became an N.",
  );
  look(
    { computed: hex8(crc32(bytes)) },
    "비트 하나만 달라도 계산 값은 전혀 다르게 나옵니다.",
    "A single different bit gives a completely different value.",
  );
  look(
    { computed: hex8(crc32(bytes)), verdict: crc32(bytes) === FCS ? "ok" : "drop" },
    "적힌 값과 다르므로 이 프레임은 버립니다.",
    "It does not match the value in the frame, so this frame is thrown away.",
  );

  return [
    { label: say("프레임 만들기", "Build a frame"), frames: build },
    { label: say("오류 찾기", "Find an error"), frames: check },
  ];
}
