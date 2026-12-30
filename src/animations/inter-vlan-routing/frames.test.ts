import { describe, expect, it } from "vitest";
import { IP, route, scenarios, vlanFor } from "./frames";

const [stick, inside] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
/** 패킷이 지나간 자리마다의 태그, 받을 장비, TTL */
const trail = (states: typeof stick) =>
  states.flatMap((s) =>
    s.at ? [`${s.at} ${s.packet.tag ?? "-"} ${s.packet.mac} ${s.packet.ttl}`] : [],
  );

describe("CASE-709 VLAN 사이 라우팅", () => {
  it("목적지 IP 로 나갈 VLAN 을 고른다. 모르는 대역이면 없다", () => {
    expect(vlanFor(IP.server)).toBe(20);
    expect(vlanFor(IP.gate10)).toBe(10);
    expect(vlanFor("192.168.30.1")).toBeNull();
  });

  it("라우터는 TTL 을 하나 줄이고 다음 장비 앞으로 새로 싼다", () => {
    const up = { tag: 10, mac: "router", ttl: 64 } as const;
    expect(route(up, true)).toEqual({ tag: 20, mac: "server", ttl: 63 });
    expect(route({ ...up, tag: null }, false)).toEqual({ tag: null, mac: "server", ttl: 63 });
  });

  it("장면: 선 하나면 10 으로 올라가 20 으로 내려온다. 실험에서 잡은 두 줄과 같다", () => {
    expect(trail(stick)).toEqual([
      "a - router 64",
      "up 10 router 64",
      "router 10 router 64",
      "down 20 server 63",
      "server - server 63",
    ]);
    expect(stick.find((s) => s.at === "down")?.changed).toEqual(["tag", "mac", "ttl"]);
  });

  it("장면: 스위치 안에 있으면 태그가 한 번도 붙지 않는다", () => {
    expect(trail(inside)).toEqual([
      "a - router 64",
      "router - router 64",
      "down - server 63",
      "server - server 63",
    ]);
  });
});
