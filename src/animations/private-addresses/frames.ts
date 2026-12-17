// 사설 주소와 공인 주소 (NET-008). 같은 사설 주소를 쓰는 두 집에 답장을 보내면 길이 없고, 집마다 다른 공인 주소를 주면 길이 하나다.
// 답장의 길은 findRoute 가 실제로 찾는다: 인터넷에 알려진 주소(공인)만 길이 있다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type HomeId = "ours" | "next";
/** 카드가 서는 자리: PC 앞, 공유기 앞, 인터넷, 서버 앞 */
export type Place = "pc" | "router" | "net" | "server";

export const PC_IP = "192.168.0.10";
export const SERVER_IP = "203.0.113.80";
export const PUBLIC_IP: Record<HomeId, string> = {
  ours: "198.51.100.40",
  next: "198.51.100.77",
};

/** 인터넷의 길 찾기: 알려진 공인 주소 -> 그 집. 사설 주소는 알리지 않으므로 여기에 없다 */
export function findRoute(dst: string, announced: ReadonlyMap<string, HomeId>): HomeId | null {
  return announced.get(dst) ?? null;
}

export interface PrivateState {
  packet: {
    kind: "request" | "reply";
    at: Place;
    /** 요청이면 출발지, 답장이면 도착지. 이 장면은 우리 집 쪽 주소 하나만 본다 */
    home: string;
    /** 이번 단계에 공유기가 바꿨나 */
    changed: boolean;
  } | null;
  /** 집마다 공유기와 공인 주소가 있나 */
  routers: boolean;
  /** 답장이 길을 못 찾고 버려졌나 */
  lost: boolean;
}

export function describe(s: PrivateState): string {
  const homes = s.routers
    ? `homes ${PUBLIC_IP.ours} and ${PUBLIC_IP.next}`
    : `homes ${PC_IP} and ${PC_IP}`;
  const p = s.packet;
  if (!p) return homes;
  return `${homes} | ${p.kind} at ${p.at} ${p.kind === "request" ? "from" : "to"} ${p.home}${s.lost ? " lost" : ""}`;
}

export function scenarios(locale: Locale): Scenario<PrivateState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const announced = new Map<string, HomeId>();
  const frames: Frame<PrivateState>[] = [];
  let s: PrivateState = { packet: null, routers: false, lost: false };
  const push = (next: Partial<PrivateState>, ko: string, en: string) => {
    s = { ...s, lost: false, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const card = (kind: "request" | "reply", at: Place, home: string, changed = false) => ({
    packet: { kind, at, home, changed },
  });

  push(
    {},
    "우리 집과 옆집 PC 가 같은 사설 주소를 씁니다. 집 안에서는 문제가 없습니다.",
    "Our PC and the one next door use the same private address. Inside each home that is fine.",
  );
  push(
    card("request", "server", PC_IP),
    "우리 집 PC 가 서버에 패킷을 보냅니다.",
    "The PC in our home sends a packet to the server.",
  );
  push(
    card("reply", "server", PC_IP),
    "서버는 받은 출발지를 도착지로 적어 답장을 씁니다.",
    "The server writes a reply, addressed to the source it received.",
  );
  push(
    { ...card("reply", "net", PC_IP), lost: findRoute(PC_IP, announced) === null },
    "인터넷에는 이 주소로 가는 길이 없습니다. 어느 집인지 모릅니다.",
    "The Internet has no route to this address. It cannot tell which home is meant.",
  );
  for (const id of ["ours", "next"] as const) announced.set(PUBLIC_IP[id], id);
  push(
    { packet: null, routers: true },
    "그래서 집마다 공유기를 두고, 하나뿐인 공인 주소를 줍니다.",
    "So each home gets a router with a public address that nobody else has.",
  );
  push(
    card("request", "router", PC_IP),
    "PC 가 다시 보냅니다. 패킷은 먼저 공유기로 갑니다.",
    "The PC sends again. The packet goes to the router first.",
  );
  push(
    card("request", "router", PUBLIC_IP.ours, true),
    "공유기가 출발지를 자기의 공인 주소로 바꿉니다.",
    "The router replaces the source with its own public address.",
  );
  push(
    card("request", "server", PUBLIC_IP.ours),
    "서버가 보는 출발지는 이제 공인 주소입니다.",
    "The source the server sees is now a public address.",
  );
  const home = findRoute(PUBLIC_IP.ours, announced);
  if (home !== "ours") throw new Error("공인 주소의 길이 우리 집이 아니다");
  push(
    card("reply", "router", PUBLIC_IP.ours),
    "이 주소는 한 곳뿐이라 답장이 우리 집 공유기로 옵니다.",
    "Only one place has this address, so the reply reaches our router.",
  );
  push(
    card("reply", "pc", PC_IP, true),
    "공유기가 도착지를 되돌려 PC 에게 전해 줍니다.",
    "The router puts the PC's address back and hands the reply over.",
  );
  push(
    { packet: null },
    "옆집도 자기 공인 주소로 똑같이 합니다. 그래서 안쪽 주소는 겹쳐도 됩니다.",
    "Next door does the same with its own public address, so inside addresses may repeat.",
  );
  return [{ label: say("답장의 길", "The way back"), frames }];
}
