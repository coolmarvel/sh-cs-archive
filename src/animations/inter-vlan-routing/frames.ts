// VLAN 사이 라우팅 (NET-016, CASE-709): 급여 A(VLAN 10)가 VLAN 20 의 서버에 보낸다. 라우터는 목적지 IP 로 나갈 VLAN 을 고르고,
// TTL 을 하나 줄이고, 프레임을 새로 싼다. 라우터가 선 하나로 매달린 경우와 스위치 안에 든 경우의 규칙이 같다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const IP = {
  a: "192.168.10.10",
  server: "192.168.20.30",
  gate10: "192.168.10.1",
  gate20: "192.168.20.1",
} as const;

/** 라우터가 아는 길: VLAN 마다 대역 하나 (모두 /24) */
const ROUTES: readonly { net: string; vlan: number }[] = [
  { net: "192.168.10.", vlan: 10 },
  { net: "192.168.20.", vlan: 20 },
];
export const vlanFor = (ip: string) => ROUTES.find(({ net }) => ip.startsWith(net))?.vlan ?? null;

export interface Packet {
  /** 태그 번호. 액세스 포트와 상자 안에서는 없다 */
  tag: number | null;
  /** 이 구간에서 받을 장비 */
  mac: "router" | "server";
  ttl: number;
}

/** 라우터가 하는 일: 길을 찾고 TTL 을 줄이고 다음 장비 앞으로 새로 싼다 */
export const route = (p: Packet, tagged: boolean): Packet => ({
  tag: tagged ? vlanFor(IP.server) : null,
  mac: "server",
  ttl: p.ttl - 1,
});

export interface RouteState {
  /** 라우터가 스위치 안에 들어 있다 (3계층 스위치) */
  inside: boolean;
  /** 패킷이 있는 곳. 없으면 쉬는 단계 */
  at: "a" | "up" | "router" | "down" | "server" | null;
  packet: Packet;
  /** 이번에 달라진 칸 */
  changed: readonly (keyof Packet)[];
  note: string | null;
}

export const describe = (s: RouteState): string =>
  [
    s.inside ? "router inside the switch" : "router on one cable",
    ...(s.at
      ? [
          `packet at ${s.at}`,
          s.packet.tag ? `tag ${s.packet.tag}` : "no tag",
          `to MAC of ${s.packet.mac}`,
          `ttl ${s.packet.ttl}`,
        ]
      : ["quiet"]),
    ...(s.changed.length ? [`changed ${s.changed.join(" ")}`] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<RouteState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(inside: boolean) {
    const frames: Frame<RouteState>[] = [];
    const fresh: Packet = { tag: null, mac: "router", ttl: 64 };
    let packet = fresh;
    const show = (
      at: RouteState["at"],
      next: Packet,
      ko: string,
      en: string,
      note: string | null = null,
    ) => {
      const keys = ["tag", "mac", "ttl"] as const;
      const changed = at === "a" ? [] : keys.filter((k) => next[k] !== packet[k]);
      packet = next;
      frames.push({ state: { inside, at, packet, changed, note }, caption: say(ko, en) });
    };
    return { frames, show, fresh, now: () => packet };
  }

  const stick = story(false);
  stick.show(
    null,
    stick.fresh,
    "급여 A 는 VLAN 10, 서버는 VLAN 20 입니다. 라우터는 선 하나로 스위치에 이어져 있습니다.",
    "Payroll A is in VLAN 10, the server in VLAN 20. One cable joins the router to the switch.",
  );
  stick.show(
    "a",
    stick.fresh,
    "서버의 대역이 다르니 A 는 게이트웨이인 라우터 앞으로 보냅니다.",
    "The server is on another subnet, so A addresses the frame to its gateway, the router.",
  );
  stick.show(
    "up",
    { ...stick.now(), tag: 10 },
    "스위치가 태그 10 을 달아 라우터로 올려 보냅니다.",
    "The switch adds tag 10 and sends the frame up to the router.",
  );
  stick.show(
    "router",
    stick.now(),
    "라우터가 목적지 IP 를 봅니다. 192.168.20 으로 시작하니 VLAN 20 쪽입니다.",
    "The router reads the destination IP. It starts with 192.168.20, so it belongs to VLAN 20.",
  );
  stick.show(
    "down",
    route(stick.now(), true),
    "TTL 을 줄이고 서버 앞으로 새로 싸서, 태그 20 을 달아 같은 선으로 내려보냅니다.",
    "It lowers the TTL, wraps a new frame for the server, tags it 20 and uses the same cable.",
  );
  stick.show(
    "server",
    { ...stick.now(), tag: null },
    "스위치는 20 이 적힌 포트로 태그를 떼고 내보냅니다. 서버가 받습니다.",
    "The switch takes the tag off and sends it out of the port marked 20. The server gets it.",
  );
  stick.show(
    null,
    stick.now(),
    "같은 선을 두 번 지났습니다. 올라갈 때는 10, 내려올 때는 20 입니다.",
    "It used the same cable twice: up as VLAN 10, down as VLAN 20.",
    say("한 선을 두 번: 10 으로 올라가 20 으로", "One cable twice: up as 10, down as 20"),
  );

  const box = story(true);
  box.show(
    null,
    box.fresh,
    "라우터를 안에 넣은 스위치도 있습니다. VLAN 마다 안쪽에 주소를 하나씩 둡니다.",
    "Some switches have the router built in. Inside, each VLAN gets an address of its own.",
  );
  box.show(
    "a",
    box.fresh,
    "A 가 하는 일은 같습니다. 게이트웨이 192.168.10.1 앞으로 보냅니다.",
    "A does just the same: it sends the frame to its gateway, 192.168.10.1.",
  );
  box.show(
    "router",
    box.now(),
    "받을 곳이 이 상자 안의 라우터입니다. 태그를 달아 내보낼 선이 없습니다.",
    "The receiver is the router in this very box. There is no cable to cross, so no tag.",
  );
  box.show(
    "down",
    route(box.now(), false),
    "하는 일도 같습니다. TTL 을 줄이고 서버 앞으로 새로 쌉니다.",
    "The work is the same too: lower the TTL and wrap a new frame for the server.",
  );
  box.show(
    "server",
    box.now(),
    "20 이 적힌 포트로 나가 서버가 받습니다.",
    "It leaves by the port marked 20 and the server gets it.",
  );
  box.show(
    null,
    box.now(),
    "선을 오르내리지 않으니 한 선에 몰릴 일이 없습니다. 이런 것을 3계층 스위치라고 합니다.",
    "With no trip up and down, no single cable gets crowded. This is called a layer 3 switch.",
    say("규칙은 같고, 상자 안에서 끝난다", "Same rules, all inside one box"),
  );

  return [
    { label: say("라우터를 선 하나로", "Router on one cable"), frames: stick.frames },
    { label: say("스위치 안의 라우터", "Router in the switch"), frames: box.frames },
  ];
}
