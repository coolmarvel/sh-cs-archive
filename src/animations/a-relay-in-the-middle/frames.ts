// 곧장 못 가면 가운데서 건네받기 (NET-024): 중계 서버가 제 포트 하나를 A 의 자리로 떼어 준다. 거기로 온 것을 A 에게 넘기고, A 의 것을 거기서 내보낸다.
// 자리의 포트와 바이트 수는 실험에서 나온 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const A = "198.51.100.40:5000";
export const B = "203.0.113.9:6000";
export const DESK = "192.0.2.50:3478";
export const PLACE = "192.0.2.50:50035";
export const CHANNEL = "0x4001";
/** 목소리 한 조각(20밀리초)과, 싸는 법마다 덧붙는 바이트 */
export const VOICE = 160;
export const EXTRA = { note: 36, channel: 4 } as const;
export const PER_SECOND = 50;
const host = (address: string) => address.split(":")[0];

/** 중계 서버가 A 에게 떼어 준 자리. 허락은 포트를 보지 않고 주소로만 가린다 */
export class Place {
  private readonly allowed = new Set<string>();
  allow(peer: string): void {
    this.allowed.add(host(peer));
  }
  takes(peer: string): boolean {
    return this.allowed.has(host(peer));
  }
}

export type Spot = "a" | "t" | "b";
export type Said = "ask" | "who" | "ask2" | "place" | "allow" | "raw" | "wrapped" | "reply";
export interface Mail {
  /** 한 번 떠나면 도착할 때까지 같은 이름 */
  id: string;
  from: string;
  to: string;
  way: readonly [Spot, Spot];
  said: Said;
  fate: "ok" | "refused" | "dropped";
}
export interface RelayState {
  mail: Mail | null;
  place: boolean;
  allowed: boolean;
  /** 이번 단계에 새로 적힌 줄 */
  fresh: "place" | "allowed" | null;
  /** 셋째 시나리오: 지금까지 견준 것 */
  sizes: { note: boolean; bound: boolean; channel: boolean; second: boolean } | null;
}

export function describe(s: RelayState): string {
  if (s.sizes)
    return [
      `voice ${VOICE}`,
      s.sizes.note ? `indication ${VOICE + EXTRA.note}` : "",
      s.sizes.bound ? `${CHANNEL} is ${B}` : "",
      s.sizes.channel ? `channel ${VOICE + EXTRA.channel}` : "",
      s.sizes.second
        ? `per second ${EXTRA.note * PER_SECOND} -> ${EXTRA.channel * PER_SECOND}`
        : "",
    ]
      .filter(Boolean)
      .join(" | ");
  return [
    s.mail
      ? `${s.mail.way.join(" -> ")} ${s.mail.said} (${s.mail.from} -> ${s.mail.to}) ${s.mail.fate}`
      : "",
    s.place ? `place ${PLACE}` : "no place",
    s.allowed ? `allowed ${host(B)}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<RelayState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<RelayState>) => {
    const frames: Frame<RelayState>[] = [];
    let s: RelayState = {
      mail: null,
      place: false,
      allowed: false,
      fresh: null,
      sizes: null,
      ...start,
    };
    return {
      frames,
      show: (change: Partial<RelayState>, ko: string, en: string) => {
        s = { ...s, mail: null, fresh: null, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };
  const toDesk = (id: string, said: Said): Mail => ({
    id,
    from: A,
    to: DESK,
    way: ["a", "t"],
    said,
    fate: "ok",
  });
  const toA = (id: string, said: Said): Mail => ({
    id,
    from: DESK,
    to: A,
    way: ["t", "a"],
    said,
    fate: "ok",
  });

  const desk = run({});
  desk.show(
    { mail: toDesk("ask", "ask") },
    "A 가 가운데의 중계 서버에게 자리를 하나 달라고 합니다.",
    "A asks the relay server in the middle for a place.",
  );
  desk.show(
    { mail: { ...toA("who", "who"), fate: "refused" } },
    "서버는 401 로 거절합니다. 아무나 남의 회선을 쓰지 못하게 누구인지 묻습니다.",
    "The server refuses with 401. It asks who this is, so strangers cannot use its line.",
  );
  desk.show(
    { mail: toDesk("ask2", "ask2") },
    "A 가 이름과, 비밀번호로 만든 확인값을 넣어 다시 부탁합니다.",
    "A asks again, with its name and a check value made from its password.",
  );
  desk.show(
    { mail: toA("place", "place"), place: true, fresh: "place" },
    "서버가 제 포트 하나를 떼어 줍니다. 192.0.2.50:50035 가 10분 동안 A 의 자리입니다.",
    "The server sets one of its ports aside. 192.0.2.50:50035 is A's place for 10 minutes.",
  );

  const guard = new Place();
  const visit = (id: string): Mail => ({
    id,
    from: B,
    to: PLACE,
    way: ["b", "t"],
    said: "raw",
    fate: guard.takes(B) ? "ok" : "dropped",
  });
  const talk = run({ place: true });
  talk.show(
    { mail: visit("b1") },
    "B 가 A 의 자리로 보냅니다. A 가 허락한 상대가 아니라서 서버가 버립니다.",
    "B sends to A's place. A has not allowed B, so the server throws it away.",
  );
  guard.allow(B);
  talk.show(
    { mail: toDesk("allow", "allow"), allowed: true, fresh: "allowed" },
    "A 가 B 의 주소를 허락해 달라고 합니다. 이 허락은 5분 동안 통합니다.",
    "A asks the server to allow B's address. The permission holds for 5 minutes.",
  );
  talk.show(
    { mail: visit("b2") },
    "B 가 다시 보냅니다. 이번에는 서버가 받습니다.",
    "B sends again. This time the server takes it.",
  );
  talk.show(
    { mail: toA("w1", "wrapped") },
    "서버가 B 의 것을 싸서 A 에게 넘깁니다. 누가 보냈는지 속에 적어 줍니다.",
    "The server wraps B's packet and hands it to A, noting inside who sent it.",
  );
  talk.show(
    { mail: toDesk("w2", "reply") },
    "A 도 답을 싸서 서버에 줍니다. 누구에게 갈 것인지 속에 적습니다.",
    "A wraps its answer for the server too, noting inside whom it is for.",
  );
  talk.show(
    { mail: { ...visit("w3"), from: PLACE, to: B, way: ["t", "b"] } },
    "서버가 풀어서 A 의 자리에서 내보냅니다. B 에게는 상대가 서버로 보입니다.",
    "The server unwraps it and sends it out from A's place. To B, the server is the peer.",
  );

  const size = run({
    place: true,
    allowed: true,
    sizes: { note: false, bound: false, channel: false, second: false },
  });
  const known = { note: true, bound: false, channel: false, second: false };
  size.show(
    {},
    "목소리 한 조각은 160바이트입니다. 이것만 주면 서버는 누구에게 보낼지 모릅니다.",
    "One piece of voice is 160 bytes. With that alone the server cannot tell whom it is for.",
  );
  size.show(
    { sizes: known },
    "받을 사람의 주소까지 적어 싸면 36바이트가 더 붙어 196바이트입니다.",
    "Wrapped with the receiver's address, it carries 36 more bytes: 196 in all.",
  );
  size.show(
    { sizes: { ...known, bound: true } },
    "A 와 서버가 번호를 하나 정합니다. 이제부터 0x4001 은 203.0.113.9:6000 입니다.",
    "So A and the server agree on a number. From now on 0x4001 means 203.0.113.9:6000.",
  );
  size.show(
    { sizes: { ...known, bound: true, channel: true } },
    "번호와 길이만 적으면 되니 4바이트입니다. 모두 164바이트입니다.",
    "Only the number and the length are written: 4 bytes. That makes 164 in all.",
  );
  size.show(
    { sizes: { note: true, bound: true, channel: true, second: true } },
    "1초에 50조각을 보내면 덧붙는 것이 1,800바이트에서 200바이트로 줄어듭니다.",
    "At 50 pieces a second, the extra bytes drop from 1,800 to 200.",
  );

  return [
    { label: say("자리 얻기", "Getting a place"), frames: desk.frames },
    { label: say("허락한 상대만", "Only the allowed"), frames: talk.frames },
    { label: say("싸는 법 두 가지", "Two wrappings"), frames: size.frames },
  ];
}
