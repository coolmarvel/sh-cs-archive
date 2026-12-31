// 세그먼트, 패킷, 프레임 (NET-002): 같은 줄에 조각이 붙을 때마다 이름 붙은 테두리가 하나씩 바깥으로 자란다.
import type { Scenario } from "@/components/stage/scenario";
import { bits } from "@/lib/bytes";
import type { Locale, Localized } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { wrap } from "../encapsulation/frames";
import type { Part } from "../encapsulation/parts";

/** 테두리 하나: 어느 층이 무엇이라 부르나. 안쪽부터 4, 3, 2 */
export interface Ring {
  layer: 4 | 3 | 2;
  name: string;
}

export interface PduState {
  parts: readonly Part[];
  rings: readonly Ring[];
  /** 지금 부르는 이름의 층. 0 이면 모두 함께 본다 */
  now: 7 | 4 | 3 | 2 | 1 | 0;
  /** 1계층에서 본 모습: 데이터 첫 글자의 비트 */
  bits: string | null;
}

export function describe(s: PduState): string {
  const rings = s.rings.map((r) => `L${r.layer} ${r.name}`).join(" < ");
  return `${s.parts.join(" ")} | ${rings || "data only"}${s.bits ? ` | bits ${s.bits}` : ""}`;
}

const NAMES = {
  segment: { ko: "세그먼트", en: "segment" },
  datagram: { ko: "데이터그램", en: "datagram" },
  packet: { ko: "패킷", en: "packet" },
  frame: { ko: "프레임", en: "frame" },
} satisfies Record<string, Localized>;

/** H = 0x48. 바이트 하나를 비트 여덟 개로 */
export const firstByteBits = (text: string) => bits(text.charCodeAt(0));

export function scenarios(locale: Locale): Scenario<PduState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const name = (id: keyof typeof NAMES) => NAMES[id][locale];

  const data: Part[] = ["DATA"];
  const segment = wrap(4, data);
  const datagram = segment.map((p): Part => (p === "TCP" ? "UDP" : p));
  const r4: Ring = { layer: 4, name: name("segment") };
  const r3: Ring = { layer: 3, name: name("packet") };
  const r2: Ring = { layer: 2, name: name("frame") };
  const u4: Ring = { layer: 4, name: name("datagram") };
  const u3: Ring = { layer: 3, name: name("datagram") };

  const tcp: Frame<PduState>[] = [
    {
      state: { parts: data, rings: [], now: 7, bits: null },
      caption: say(
        "프로그램이 보내려는 내용입니다. 그냥 데이터라고 부릅니다.",
        "This is what the program wants to send. It is simply called data.",
      ),
    },
    {
      state: { parts: segment, rings: [r4], now: 4, bits: null },
      caption: say(
        "TCP 헤더까지 묶으면 이름이 세그먼트가 됩니다.",
        "Together with the TCP header, the name becomes segment.",
      ),
    },
    {
      state: { parts: wrap(3, segment), rings: [r4, r3], now: 3, bits: null },
      caption: say(
        "세그먼트를 통째로 품고 IP 헤더가 붙으면 패킷입니다.",
        "Put an IP header on the whole segment, and it is a packet.",
      ),
    },
    {
      state: { parts: wrap(2, wrap(3, segment)), rings: [r4, r3, r2], now: 2, bits: null },
      caption: say(
        "양 끝에 이더넷 헤더와 FCS 가 붙으면 프레임입니다.",
        "With an Ethernet header and an FCS at the two ends, it is a frame.",
      ),
    },
    {
      state: {
        parts: wrap(2, wrap(3, segment)),
        rings: [r4, r3, r2],
        now: 1,
        bits: firstByteBits("Hello"),
      },
      caption: say(
        "1계층은 프레임 전체를 비트로 봅니다. H 의 비트만 꺼내 보았습니다.",
        "Layer 1 sees the whole frame as bits. Here are just the bits of H.",
      ),
    },
    {
      state: { parts: wrap(2, wrap(3, segment)), rings: [r4, r3, r2], now: 0, bits: null },
      caption: say(
        "상자는 하나인데, 어느 계층에서 보느냐에 따라 이름이 다릅니다.",
        "It is one box. Its name depends on the layer you look from.",
      ),
    },
  ];
  const udp: Frame<PduState>[] = [
    {
      state: { parts: data, rings: [], now: 7, bits: null },
      caption: say("이번에는 같은 데이터를 UDP 로 보냅니다.", "Now the same data goes over UDP."),
    },
    {
      state: { parts: datagram, rings: [u4], now: 4, bits: null },
      caption: say(
        "UDP 헤더를 붙인 묶음은 데이터그램이라 부릅니다.",
        "The unit with a UDP header is called a datagram.",
      ),
    },
    {
      state: { parts: wrap(3, datagram), rings: [u4, r3], now: 3, bits: null },
      caption: say(
        "IP 헤더가 붙으면 똑같이 패킷이라 부릅니다.",
        "Once the IP header is on, people call it a packet, just as before.",
      ),
    },
    {
      state: { parts: wrap(3, datagram), rings: [u4, u3], now: 3, bits: null },
      caption: say(
        "IP 표준 문서는 이 묶음도 데이터그램이라 부릅니다. 그래서 헷갈립니다.",
        "The IP standard calls this one a datagram too. That is the confusing part.",
      ),
    },
    {
      state: { parts: wrap(2, wrap(3, datagram)), rings: [u4, r3, r2], now: 2, bits: null },
      caption: say(
        "이더넷을 탈 때는 무엇이 들었든 프레임입니다.",
        "On Ethernet it is a frame, whatever is inside.",
      ),
    },
  ];
  return [
    { label: "TCP", frames: tcp },
    { label: "UDP", frames: udp },
  ];
}
