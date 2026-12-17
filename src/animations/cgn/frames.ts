// NAT 뒤의 NAT (NET-008). 집 공유기 바깥에 사업자의 CGN 이 하나 더 있다. NAT 마다 표(Map)가 하나씩이고,
// 나갈 때는 두 표에 차례로 적으며 두 번 바뀌고, 들어올 때는 두 표에 모두 길이 있어야 집까지 온다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const ADDR = {
  pc: "192.168.0.10",
  home: "100.64.12.34",
  cgn: "198.51.100.7",
} as const;

/** 카드가 있는 망: 집, 사업자 망, 인터넷 */
export type Band = "home" | "isp" | "net";

/** NAT 하나: 바깥 주소 하나와 표. 표의 열쇠는 바깥 끝점, 값은 안쪽 끝점 */
export class Nat {
  private readonly table = new Map<string, string>();
  constructor(readonly outside: string) {}
  out(src: string): string {
    this.table.set(this.outside, src);
    return this.outside;
  }
  forward(outside: string, inside: string): void {
    this.table.set(outside, inside);
  }
  in(dst: string): string | null {
    return this.table.get(dst) ?? null;
  }
}

export interface CgnState {
  inbound: boolean;
  packet: {
    kind: "request" | "reply" | "guest";
    band: Band;
    value: string;
    changed: boolean;
  } | null;
  /** 두 NAT 의 8080번 길. null 이면 이 장면에서 다루지 않는다 */
  homeRule: boolean | null;
  cgnRule: boolean | null;
  blocked: boolean;
  /** 지금 일하는 NAT */
  busy: "home" | "cgn" | null;
}

export function describe(s: CgnState): string {
  const p = s.packet;
  return [
    ...(s.homeRule === null ? [] : [`home rule ${s.homeRule}, cgn rule ${s.cgnRule}`]),
    p ? `${p.kind} in ${p.band} ${p.kind === "request" ? "from" : "to"} ${p.value}` : "no packet",
    ...(s.blocked ? ["blocked at cgn"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<CgnState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(start: Partial<CgnState>) {
    const frames: Frame<CgnState>[] = [];
    let s: CgnState = {
      inbound: false,
      packet: null,
      homeRule: null,
      cgnRule: null,
      blocked: false,
      busy: null,
      ...start,
    };
    return {
      frames,
      push(next: Partial<CgnState>, ko: string, en: string) {
        s = { ...s, blocked: false, busy: null, ...next };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  }
  const packet = (
    kind: "request" | "reply" | "guest",
    band: Band,
    value: string,
    changed = false,
  ) => ({ packet: { kind, band, value, changed } });

  const home = new Nat(ADDR.home);
  const cgn = new Nat(ADDR.cgn);
  const go = story({});
  go.push(
    {},
    "공유기 바깥에 사업자의 NAT 가 하나 더 있습니다. CGN 이라 합니다.",
    "Beyond the router sits one more NAT, the provider's. It is called a CGN.",
  );
  go.push(
    packet("request", "home", ADDR.pc),
    "PC 가 보낸 패킷의 출발지는 집의 사설 주소입니다.",
    "The PC's packet starts with a private home address as its source.",
  );
  const first = home.out(ADDR.pc);
  go.push(
    { ...packet("request", "isp", first, true), busy: "home" },
    "집 공유기가 한 번 바꿉니다. 100.64 는 사업자 망 안에서만 쓰는 주소입니다.",
    "The home router changes it once. 100.64 addresses are used only inside the provider's network.",
  );
  const second = cgn.out(first);
  go.push(
    { ...packet("request", "net", second, true), busy: "cgn" },
    "CGN 이 또 바꿉니다. 이제야 공인 주소입니다.",
    "The CGN changes it again. Only now is it a public address.",
  );
  go.push(
    packet("reply", "net", second),
    "서버는 그 공인 주소로 답장합니다.",
    "The server replies to that public address.",
  );
  go.push(
    { ...packet("reply", "isp", cgn.in(second)!, true), busy: "cgn" },
    "CGN 이 자기 표를 보고 되돌립니다.",
    "The CGN looks in its own table and undoes its change.",
  );
  go.push(
    { ...packet("reply", "home", home.in(first)!, true), busy: "home" },
    "집 공유기가 자기 표를 보고 한 번 더 되돌립니다.",
    "The home router looks in its table and undoes the other one.",
  );
  go.push(
    { packet: null },
    "NAT 둘이 저마다 표를 들고, 나갈 때 한 번씩 바꾸고 올 때 한 번씩 되돌립니다.",
    "Two NATs, two tables: each changes the packet once on the way out and back once on return.",
  );

  const home2 = new Nat(ADDR.home);
  const cgn2 = new Nat(ADDR.cgn);
  const port = (ip: string) => `${ip}:8080`;
  home2.forward(port(ADDR.home), `${ADDR.pc}:80`);
  const come = story({ inbound: true, homeRule: true, cgnRule: false });
  come.push(
    {},
    "집 공유기에 8080번 포트 포워딩을 걸어 두었습니다.",
    "The home router has a port forwarding rule for 8080.",
  );
  come.push(
    packet("guest", "net", port(ADDR.cgn)),
    "바깥 손님이 공인 주소로 접속합니다. 그 주소는 CGN 의 것입니다.",
    "A guest connects to the public address. That address belongs to the CGN.",
  );
  come.push(
    { blocked: cgn2.in(port(ADDR.cgn)) === null, busy: "cgn" },
    "CGN 의 표에는 줄이 없습니다. 집까지 오지도 못합니다.",
    "The CGN has no line for it, so the packet never even gets to the home.",
  );
  cgn2.forward(port(ADDR.cgn), port(ADDR.home));
  come.push(
    { packet: null, cgnRule: true, busy: "cgn" },
    "CGN 은 사업자의 것입니다. 사업자가 여기에도 8080번의 길을 내 줬다고 합시다.",
    "The CGN belongs to the provider. Suppose the provider opens 8080 there too.",
  );
  const isp = cgn2.in(port(ADDR.cgn))!;
  come.push(
    { ...packet("guest", "isp", isp, true), busy: "cgn" },
    "손님이 다시 옵니다. 이번에는 CGN 이 집 공유기로 넘깁니다.",
    "The guest comes again, and this time the CGN passes it to the home router.",
  );
  come.push(
    { ...packet("guest", "home", home2.in(isp)!, true), busy: "home" },
    "집 공유기의 규칙이 PC 로 넘깁니다. 길 둘이 다 있어야 합니다.",
    "The home router's rule passes it to the PC. Both ways in are needed.",
  );
  return [
    { label: say("나가는 패킷", "Going out"), frames: go.frames },
    { label: say("들어오는 연결", "Coming in"), frames: come.frames },
  ];
}
