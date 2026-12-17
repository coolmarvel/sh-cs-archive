// 주소가 둘인 이유 (NET-005). 패킷 하나가 구간 둘을 건넌다. 구간마다 받을 장비의 MAC 을 적은 새 프레임에 담는다.
// 다음에 받을 장비는 nextHop 이 고른다: 같은 망이면 목적지에게 바로, 아니면 라우터에게.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Place = "pc" | "router" | "server";

export const PC_IP = "192.168.0.10";
export const SERVER_IP = "203.0.113.20";
export const MAC: Record<Place, string> = {
  pc: "02:00:00:00:00:0a",
  router: "02:00:00:00:00:01",
  server: "02:00:00:00:00:77",
};
/** 장비마다 바로 닿는 망(/24). 라우터만 두 망에 걸쳐 있다 */
const LINKS: Record<Place, readonly string[]> = {
  pc: ["192.168.0"],
  router: ["192.168.0", "203.0.113"],
  server: ["203.0.113"],
};

export const net24 = (ip: string) => ip.split(".").slice(0, 3).join(".");

/** 목적지가 바로 닿는 망에 있으면 그 장비, 아니면 라우터 */
export function nextHop(at: Place, dstIp: string): Place {
  return LINKS[at].includes(net24(dstIp)) ? "server" : "router";
}

export interface FrameBox {
  hop: number;
  to: Place;
}

export interface HopState {
  at: Place;
  /** 패킷을 지금 담고 있는 프레임 */
  frame: FrameBox | null;
  /** 할 일을 마치고 버린 프레임 */
  used: readonly FrameBox[];
  /** 이번 단계에 읽는 주소 */
  read: "ip" | "mac" | null;
  /** 다음에 받을 장비로 고른 곳 */
  next: Place | null;
  moving: boolean;
}

export function describe(s: HopState): string {
  return [
    `packet at ${s.at} to IP ${SERVER_IP}`,
    s.frame ? `frame ${s.frame.hop} to MAC ${MAC[s.frame.to]}` : "no frame",
    `used frames ${s.used.length}`,
    ...(s.next ? [`next ${s.next}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<HopState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<HopState>[] = [];
  let s: HopState = { at: "pc", frame: null, used: [], read: null, next: null, moving: false };
  const push = (next: Partial<HopState>, ko: string, en: string) => {
    s = { ...s, read: null, next: null, moving: false, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };

  push(
    {},
    "PC 가 패킷을 만들었습니다. IP 주소는 최종 목적지인 서버입니다.",
    "The PC has made a packet. Its IP address names the final destination, the server.",
  );
  const first = nextHop("pc", SERVER_IP);
  push(
    { next: first, read: "ip" },
    "서버는 다른 네트워크에 있습니다. 먼저 라우터에게 맡겨야 합니다.",
    "The server is on another network, so the packet must go to the router first.",
  );
  const one: FrameBox = { hop: 1, to: first };
  push(
    { frame: one, read: "mac" },
    "그래서 라우터의 MAC 주소를 적은 프레임에 담습니다.",
    "So the PC puts it in a frame that carries the router's MAC address.",
  );
  push(
    { at: first, moving: true },
    "프레임은 MAC 주소를 보고 한 구간을 건너갑니다.",
    "The frame crosses one link, following the MAC address.",
  );
  push(
    { frame: null, used: [one] },
    "라우터가 프레임을 벗깁니다. 이 프레임의 일은 여기까지입니다.",
    "The router takes the frame off. That frame's job ends here.",
  );
  const second = nextHop("router", SERVER_IP);
  push(
    { read: "ip", next: second },
    "안에 적힌 IP 주소를 읽습니다. 이번에는 서버가 바로 옆에 있습니다.",
    "It reads the IP address inside. This time the server is right next door.",
  );
  const two: FrameBox = { hop: 2, to: second };
  push(
    { frame: two, read: "mac" },
    "서버의 MAC 주소를 적은 새 프레임에 다시 담습니다.",
    "It puts the packet in a new frame, now with the server's MAC address.",
  );
  push(
    { at: second, moving: true },
    "새 프레임이 다음 구간을 건너갑니다.",
    "The new frame crosses the next link.",
  );
  push(
    { frame: null, used: [one, two] },
    "프레임은 둘을 썼지만 패킷의 IP 주소는 처음 그대로입니다.",
    "It took two frames, yet the packet's IP address is the same as at the start.",
  );
  return [{ label: say("두 구간", "Two links"), frames }];
}
