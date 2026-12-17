// 경계를 옮기기 (NET-006). 첫 장면은 바이트마다, 둘째 장면은 마지막 바이트 안에서 비트마다.
// 경계(접두사 길이)가 정해지면 넷마스크와 주소 수는 계산으로 나온다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { dotted, lastByteBits, maskOf, sizeOf } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export const ADDRESS = "192.168.0.10";

export interface PrefixState {
  view: "bytes" | "bits";
  prefix: number;
  /** 첫 장면의 마스크 줄: 아직 없음, 비트로, 십진수로 */
  mask: "none" | "bits" | "decimal";
  /** 주소 수를 보이나 */
  counted: boolean;
  /** 앞 단계의 경계. 처음이면 같은 값 */
  before: number;
}

export const maskText = (s: PrefixState) => dotted(maskOf(s.prefix));
export const count = (s: PrefixState) => sizeOf(s.prefix).toLocaleString("en-US");
/** 둘째 장면: 마지막 바이트의 마스크 비트 */
export const tail = (s: PrefixState) => lastByteBits(maskOf(s.prefix));
/** 막대: /24 의 256개를 1 로 본 몫 */
export const share = (s: PrefixState) => sizeOf(s.prefix) / sizeOf(24);

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: PrefixState): string {
  const mask = s.mask === "none" ? "mask not shown" : `mask ${maskText(s)} as ${s.mask}`;
  return `/${s.prefix} by ${s.view} | ${mask} | ${s.counted ? `${count(s)} addresses` : "not counted"}`;
}

export function scenarios(locale: Locale): Scenario<PrefixState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (start: PrefixState) => {
    const frames: Frame<PrefixState>[] = [];
    let s = start;
    const push = (next: Partial<PrefixState>, ko: string, en: string) => {
      s = { ...s, before: s.prefix, ...next };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return { frames, push };
  };

  const bytes = build({ view: "bytes", prefix: 24, mask: "none", counted: false, before: 24 });
  bytes.push(
    {},
    "192.168.0.10 을 예로 봅니다. /24 는 앞 24비트, 곧 수 셋까지가 네트워크라는 뜻입니다.",
    "Take 192.168.0.10. /24 means the first 24 bits, the first three numbers, are the network.",
  );
  bytes.push(
    { mask: "bits" },
    "그 아래에 마스크를 만듭니다. 네트워크 자리는 1, 호스트 자리는 0 입니다.",
    "Build the mask below it: ones in the network part, zeros in the host part.",
  );
  bytes.push(
    { mask: "decimal" },
    "1 여덟 개는 십진수로 255 입니다. 그래서 넷마스크는 255.255.255.0 입니다.",
    "Eight ones are 255 in decimal. That makes the netmask 255.255.255.0.",
  );
  bytes.push(
    { counted: true },
    "호스트가 8비트이므로 2 의 8 제곱, 주소는 256개입니다.",
    "The host part has 8 bits, so there are 2 to the 8th, 256 addresses.",
  );
  bytes.push(
    { prefix: 16 },
    "경계를 /16 으로 옮기면 호스트가 16비트입니다. 256 x 256 이라 65,536개입니다.",
    "Move the boundary to /16 and the host part has 16 bits: 256 x 256 = 65,536 addresses.",
  );
  bytes.push(
    { prefix: 8 },
    "/8 이면 호스트가 24비트입니다. 한 바이트에 2 의 8 제곱, 또 256배가 됩니다.",
    "With /8 the host part has 24 bits. One more byte is 2 to the 8th, so 256 times again.",
  );
  bytes.push(
    { prefix: 32 },
    "/32 는 호스트 자리가 없습니다. 주소 하나만 가리킵니다.",
    "/32 leaves no host part at all. It names a single address.",
  );
  bytes.push(
    { prefix: 24 },
    "처음의 /24 입니다. /24 와 255.255.255.0 은 같은 경계를 달리 적은 것입니다.",
    "Back to /24. The /24 and 255.255.255.0 are two ways of writing the same boundary.",
  );

  const bits = build({ view: "bits", prefix: 24, mask: "decimal", counted: true, before: 24 });
  bits.push(
    {},
    "마스크의 마지막 바이트만 봅니다. /24 는 여덟 칸이 모두 호스트라 막대가 256개로 가득합니다.",
    "Only the last byte of the mask. With /24 all eight cells are host, so the bar is full at 256.",
  );
  bits.push(
    { prefix: 25 },
    "첫 칸이 네트워크로 넘어가 마스크의 끝이 128 이 됩니다. 주소는 절반입니다.",
    "The first cell moves to the network and the mask ends in 128. The addresses halve.",
  );
  bits.push(
    { prefix: 26 },
    "또 한 칸. 128 + 64 라서 마스크의 끝은 192, 주소는 다시 절반입니다.",
    "One more. 128 + 64 makes the mask end in 192, and the addresses halve again.",
  );
  bits.push(
    { prefix: 27 },
    "/27 은 32 를 더해 224 입니다. 남은 호스트 5칸으로 주소 32개를 만듭니다.",
    "/27 adds 32 to make 224. The 5 host cells left can form 32 addresses.",
  );
  bits.push(
    { prefix: 30 },
    "세 칸을 더 옮기면 16, 8, 4 를 더해 252 입니다. 남은 두 칸으로는 4개뿐입니다.",
    "Three more cells add 16, 8 and 4 to make 252. The two left give only 4 addresses.",
  );
  bits.push(
    { prefix: 26 },
    "경계를 네 칸 되돌리면 한 칸마다 두 배씩, 4개에서 64개로 늘어납니다.",
    "Move the boundary back four cells and the count doubles four times, from 4 to 64.",
  );
  bits.push(
    { prefix: 24 },
    "다시 /24 입니다. 길이가 1 늘 때마다 절반, 1 줄 때마다 두 배입니다.",
    "Back to /24. One more bit of length halves the addresses, one less doubles them.",
  );
  return [
    { label: say("한 바이트씩", "Byte by byte"), frames: bytes.frames },
    { label: say("한 비트씩", "Bit by bit"), frames: bits.frames },
  ];
}
