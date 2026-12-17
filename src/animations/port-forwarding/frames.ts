// 포트 포워딩과 헤어핀 (NET-008). 공유기를 문이 하나 있는 벽으로 본다: 규칙이 없으면 8080번 문은 닫혀 있다.
// 규칙은 Map 하나다: 바깥 포트 -> 안쪽 끝점. 규칙이 맞으면 도착지만 바꾼다(리눅스의 DNAT).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const ADDR = {
  guest: "192.0.2.77:40000",
  router: "198.51.100.40",
  door: "198.51.100.40:8080",
  a: "192.168.0.10",
  /** 헤어핀에서 A 가 쓰는 출발 끝점과, 공유기가 바꿔 적은 출발 끝점 */
  aFrom: "192.168.0.10:50000",
  hairpin: "198.51.100.40:50000",
  b: "192.168.0.20:80",
} as const;

/** 손님 쪽 문 앞, 안쪽 문 앞, A 앞, B 앞 */
export type Place = "outside" | "inside" | "a" | "b";

export interface PortForwardState {
  open: boolean;
  packet: {
    kind: "request" | "reply";
    at: Place;
    src: string;
    dst: string;
    changed: readonly ("src" | "dst")[];
  } | null;
  /** 안쪽 누구에게 줄지 모른다 */
  unknown: boolean;
  refused: boolean;
  /** 헤어핀: 손님이 안쪽 PC A 다 */
  inner: boolean;
}

export function describe(s: PortForwardState): string {
  const p = s.packet;
  return [
    `door 8080 ${s.open ? `open to ${ADDR.b}` : "closed"}`,
    p ? `${p.kind} at ${p.at} ${p.src} -> ${p.dst}` : "no packet",
    ...(s.unknown ? ["who inside?"] : []),
    ...(s.refused ? ["refused"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<PortForwardState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const rules = new Map<string, string>();

  function story(start: Partial<PortForwardState>) {
    const frames: Frame<PortForwardState>[] = [];
    let s: PortForwardState = {
      open: false,
      packet: null,
      unknown: false,
      refused: false,
      inner: false,
      ...start,
    };
    return {
      frames,
      push(next: Partial<PortForwardState>, ko: string, en: string) {
        s = { ...s, unknown: false, refused: false, ...next };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  }
  const packet = (
    kind: "request" | "reply",
    at: Place,
    src: string,
    dst: string,
    ...changed: ("src" | "dst")[]
  ) => ({ packet: { kind, at, src, dst, changed } });

  const guest = story({});
  guest.push(
    {},
    "바깥 손님이 공유기의 8080번 포트로 접속하려 합니다.",
    "A guest outside wants to connect to port 8080 of the router.",
  );
  guest.push(
    packet("request", "outside", ADDR.guest, ADDR.door),
    "패킷이 공유기에 닿습니다. 안에서 먼저 보낸 적이 없는 상대입니다.",
    "The packet reaches the router. Nobody inside has talked to this guest before.",
  );
  guest.push(
    { unknown: rules.get(ADDR.door) === undefined },
    "표에 줄이 없어 안쪽 누구에게 줄지 알 수 없습니다.",
    "The table has no line for it, so the router cannot tell who inside should get it.",
  );
  guest.push(
    { refused: rules.get(ADDR.door) === undefined },
    "그래서 안으로 들이지 않습니다.",
    "So the packet is not let in.",
  );
  rules.set(ADDR.door, ADDR.b);
  guest.push(
    { packet: null, open: true },
    "규칙을 넣습니다. 8080번으로 온 것은 B 의 80번으로 보냅니다.",
    "Now we add a rule: whatever comes to 8080 goes to port 80 of B.",
  );
  guest.push(
    packet("request", "outside", ADDR.guest, ADDR.door),
    "손님이 다시 접속합니다. 이번에는 규칙이 맞습니다.",
    "The guest tries again, and this time a rule matches.",
  );
  const to = rules.get(ADDR.door)!;
  guest.push(
    packet("request", "inside", ADDR.guest, to, "dst"),
    "공유기가 도착지만 B 의 주소로 바꿔 들여보냅니다.",
    "The router changes only the destination, to B's address, and lets it in.",
  );
  guest.push(
    packet("request", "b", ADDR.guest, to),
    "출발지는 그대로라 B 는 손님의 진짜 주소를 봅니다.",
    "The source is untouched, so B sees the guest's real address.",
  );
  guest.push(
    packet("reply", "inside", ADDR.b, ADDR.guest),
    "B 가 답장합니다. 출발지는 B 의 사설 주소입니다.",
    "B replies. The source is B's private address.",
  );
  guest.push(
    packet("reply", "outside", ADDR.door, ADDR.guest, "src"),
    "공유기가 출발지를 되돌립니다. 손님은 접속한 주소에서 답을 받습니다.",
    "The router puts the source back, so the answer comes from the address the guest used.",
  );

  const hairpin = story({ open: true, inner: true });
  hairpin.push(
    {},
    "이번에는 안쪽 A 가 B 를 바깥 주소로 찾아갑니다.",
    "This time A, inside, reaches for B through the outside address.",
  );
  hairpin.push(
    packet("request", "inside", ADDR.aFrom, ADDR.door),
    "도착지가 공유기의 주소라 패킷은 공유기로 올라갑니다.",
    "The destination is the router's address, so the packet goes up to the router.",
  );
  hairpin.push(
    packet("request", "inside", ADDR.aFrom, to, "dst"),
    "규칙대로 도착지를 B 로 바꿉니다.",
    "Following the rule, the router changes the destination to B.",
  );
  hairpin.push(
    packet("request", "inside", ADDR.hairpin, to, "src"),
    "출발지도 공유기의 주소로 바꿉니다. 답장도 공유기를 거치게 하려는 것입니다.",
    "It changes the source too, to its own address, so that the reply comes back this way.",
  );
  hairpin.push(
    packet("request", "b", ADDR.hairpin, to),
    "머리핀처럼 꺾여 안쪽 B 에게 갑니다. B 는 공유기를 상대로 봅니다.",
    "Bent like a hairpin, it comes back in to B, which sees the router as its peer.",
  );
  hairpin.push(
    packet("reply", "inside", ADDR.b, ADDR.hairpin),
    "B 의 답장도 공유기로 옵니다. A 에게 바로 갔다면 A 가 못 알아봅니다.",
    "B's reply goes to the router. Sent straight to A, it would come from an unknown address.",
  );
  hairpin.push(
    packet("reply", "a", ADDR.door, ADDR.aFrom, "src", "dst"),
    "두 주소를 모두 되돌려 A 에게 전합니다. A 는 바깥 주소와 통한 줄 압니다.",
    "The router undoes both changes. To A, the answer came from the outside address it asked.",
  );
  return [
    { label: say("바깥에서", "From outside"), frames: guest.frames },
    { label: say("헤어핀", "Hairpin"), frames: hairpin.frames },
  ];
}
