import { describe, expect, it } from "vitest";
import { ALL, ANY, DhcpClient, DhcpServer, MACS, retryWait, t1Of, t2Of, type Row } from "./dhcp";
import { OLD_IP, SCENARIOS, SERVER_IP, dhcpFrames, receivers, stateLine } from "./frames";
import { MSG_COUNT } from "./layout";

const free = (...ips: string[]): Row[] =>
  ips.map((ip) => ({ ip, state: "free", who: null, until: null }));
const serverA = (rows = free("192.0.2.100", "192.0.2.101")) =>
  new DhcpServer("A", SERVER_IP.A, rows);
/** 네 메시지로 주소를 받아 BOUND 까지 */
function lease(s: DhcpServer, now = 0) {
  const c = new DhcpClient();
  const offer = s.handle(c.discover(now), now)!;
  c.receive(offer);
  const ack = s.handle(c.select(offer, now), now)!;
  c.receive(ack);
  c.bind();
  return { c, offer, ack };
}
const states = (name: (typeof SCENARIOS)[number]) => dhcpFrames(name, "ko").map((f) => f.state);

describe("처음 받기 (CASE-260, CASE-261, CASE-262)", () => {
  it("CASE-260: DISCOVER, OFFER, REQUEST, ACK 가 같은 xid 로 오가고 포트는 68 과 67 이다", () => {
    const s = states("first");
    const dhcp = s.flatMap((x) => (x.current && x.current.kind !== "ARP" ? [x.current] : []));
    expect(dhcp.map((m) => m.kind)).toEqual(["DISCOVER", "OFFER", "REQUEST", "ACK"]);
    expect(new Set(dhcp.map((m) => m.xid)).size).toBe(1);
    expect(dhcp.map((m) => [m.src, m.dst])).toEqual([
      ["0.0.0.0:68", "255.255.255.255:67"],
      ["192.0.2.2:67", "192.0.2.100:68"],
      ["0.0.0.0:68", "255.255.255.255:67"],
      ["192.0.2.2:67", "192.0.2.100:68"],
    ]);
    expect(s.map((x) => x.tables[0].rows[0].state)).toEqual([
      "free",
      "free",
      "offered",
      "offered",
      "leased",
      "leased",
      "leased",
    ]);
  });
  it("CASE-260: 주소는 ACK 를 받고 ARP Probe 에 답이 없을 때 걸린다", () => {
    const s = states("first");
    expect(s[5].current).toMatchObject({ kind: "ARP", src: ANY, dst: "192.0.2.100" });
    expect(s.map((x) => x.client.ip)).toEqual([null, null, null, null, null, null, "192.0.2.100"]);
    expect(s[6].client.state).toBe("BOUND");
  });
  it("CASE-261: 고른 뒤의 REQUEST 는 브로드캐스트이고 ciaddr 는 0.0.0.0, 옵션 50 과 54 가 있다", () => {
    const r = states("first")[3].current!;
    expect(r).toMatchObject({ to: "all", dst: `${ALL}:67`, ciaddr: ANY, yiaddr: ANY });
    expect(r.options).toEqual({ requested: "192.0.2.100", server: "192.0.2.2" });
  });
  it("CASE-262: 임대 3600초의 T1 은 1800, T2 는 3150 이고 REQUEST 를 보낸 때부터 센다", () => {
    expect([t1Of(3600), t2Of(3600)]).toEqual([1800, 3150]);
    expect([t1Of(120), t2Of(120)]).toEqual([60, 105]);
    const { c } = lease(serverA(), 10);
    expect(c.lease).toMatchObject({ start: 10, t1: 1810, t2: 3160, end: 3610 });
  });
  it("xid 가 다른 응답은 버린다", () => {
    const s = serverA();
    const c = new DhcpClient();
    const offer = s.handle(c.discover(0), 0)!;
    expect(c.receive({ ...offer, xid: offer.xid + 1 })).toBe(false);
    expect(c.receive(offer)).toBe(true);
  });
});

describe("갱신과 재바인딩 (CASE-263, CASE-264)", () => {
  it("CASE-263: T1 의 REQUEST 는 빌려준 서버에게만 가고, ciaddr 를 쓰고 50 과 54 를 비운다", () => {
    const s = states("renew");
    expect(s[1].current).toMatchObject({
      to: "A",
      src: "192.0.2.100:68",
      dst: "192.0.2.2:67",
      dstMac: MACS.A,
      ciaddr: "192.0.2.100",
      options: {},
    });
    expect(s[2].client.lease).toMatchObject({ t1: 3600, t2: 4950, end: 5400 });
    expect(s.every((x) => x.client.ip === "192.0.2.100")).toBe(true);
  });
  it("CASE-264: 남은 시간의 절반씩, 60초보다 짧지 않게 기다려 다시 보내고 T2 에 브로드캐스트한다", () => {
    expect([retryWait(1350), retryWait(130), retryWait(100)]).toEqual([675, 65, 60]);
    const { c } = lease(serverA());
    const t1 = c.lease!.t1;
    c.renew(t1);
    expect(c.retries(t1)).toEqual([2475, 2812, 2981, 3065, 3125]);
    const s = states("renew");
    expect(s.map((x) => x.now)).toEqual([0, 1800, 1800, 3000, 3600, 4925, 4950, 4950]);
    expect(s[6].current).toMatchObject({ to: "all", ciaddr: "192.0.2.100", options: {} });
    expect(s[7].current).toMatchObject({ kind: "ACK", from: "B", yiaddr: "192.0.2.100" });
    expect(s[7].client.lease).toMatchObject({ server: "B", end: 8550 });
  });
  it("CASE-264: 기록이 없는 서버는 REBINDING 의 REQUEST 에 침묵하고, 끝나면 주소를 지운다", () => {
    const { c } = lease(serverA());
    const b = new DhcpServer("B", SERVER_IP.B, free("192.0.2.150"));
    expect(b.handle(c.rebind(c.lease!.t2), c.lease!.t2)).toBeNull();
    c.drop();
    expect([c.ip, c.state]).toEqual([null, "INIT"]);
  });
});

describe("두 서버와 NAK (CASE-265, CASE-266)", () => {
  it("CASE-265: 옵션 54 가 자기 주소가 아닌 서버는 답하지 않고 제안을 거둔다", () => {
    const s = states("two");
    expect(s[4].current!.options.server).toBe(SERVER_IP.A);
    expect(s[4].tables[1].rows[0].state).toBe("offered");
    expect(s[5].tables[1].rows[0]).toMatchObject({ state: "free", who: null });
    expect(s.filter((x) => x.current?.kind === "ACK").map((x) => x.current!.from)).toEqual(["A"]);
    expect(s[7].tables.map((t) => t.rows[0].state)).toEqual(["leased", "free"]);
  });
  it("CASE-266: 다른 망의 옛 주소는 NAK 브로드캐스트, 새 xid 로 처음부터", () => {
    const s = states("nak");
    expect(s[1].current).toMatchObject({ kind: "REQUEST", to: "all", ciaddr: ANY });
    expect(s[1].current!.options).toEqual({ requested: OLD_IP });
    expect(s[2].current).toMatchObject({ kind: "NAK", to: "all", dst: `${ALL}:68`, yiaddr: ANY });
    expect(s[2].client).toMatchObject({ state: "INIT", remembered: null });
    expect(s[3].current!.xid).not.toBe(s[1].current!.xid);
    expect(s[7].client.ip).toBe("192.0.2.100");
  });
  it("CASE-266: 망은 맞지만 기록이 없으면 침묵, 기록이 있으면 REQUEST 와 ACK 둘로 끝난다", () => {
    const c = new DhcpClient();
    c.remembered = "192.0.2.101";
    expect(serverA().handle(c.reboot(0), 0)).toBeNull();
    const s = serverA();
    const { c: known } = lease(s);
    known.restart();
    expect(known.ip).toBeNull();
    expect(s.handle(known.reboot(5), 5)).toMatchObject({ kind: "ACK", yiaddr: "192.0.2.100" });
  });
});

describe("충돌, 반납, 만료, 바닥난 주소 (CASE-267, CASE-268, CASE-269)", () => {
  it("CASE-267: DECLINE 을 받은 서버는 그 주소를 빼고 다음 주소를 제안한다", () => {
    const s = serverA();
    const c = new DhcpClient();
    const offer = s.handle(c.discover(0), 0)!;
    c.receive(offer);
    c.receive(s.handle(c.select(offer, 0), 0)!);
    const d = c.decline(0);
    expect(d).toMatchObject({ to: "all", ciaddr: ANY });
    expect(d.options).toEqual({ requested: "192.0.2.100", server: SERVER_IP.A });
    expect(s.handle(d, 0)).toBeNull();
    expect(s.rows[0].state).toBe("declined");
    expect(s.handle(c.discover(10), 10)!.yiaddr).toBe("192.0.2.101");
  });
  it("CASE-268: RELEASE 는 빌려준 서버에게만 가고 답이 없으며 기록을 비운다", () => {
    const s = serverA();
    const { c } = lease(s);
    const m = c.release(100);
    expect(m).toMatchObject({ to: "A", ciaddr: "192.0.2.100", options: { server: SERVER_IP.A } });
    expect(s.handle(m, 100)).toBeNull();
    expect([s.rows[0].state, c.ip]).toEqual(["free", null]);
  });
  it("CASE-269: 빈 주소가 없으면 OFFER 를 보내지 않고, 임대가 끝나면 다시 내준다", () => {
    const s = serverA(free("192.0.2.100"));
    lease(s);
    const other = { ...new DhcpClient().discover(10), from: "P" as const };
    expect(s.handle(other, 10)).toBeNull();
    expect(s.handle(other, 3600)!.yiaddr).toBe("192.0.2.100");
  });
});

describe("프레임", () => {
  it("단계 수와 메시지 수가 배치의 값과 맞는다", () => {
    expect(SCENARIOS.map((sc) => states(sc).length)).toEqual([7, 8, 8, 8]);
    for (const sc of SCENARIOS) expect(states(sc).at(-1)!.log).toHaveLength(MSG_COUNT[sc]);
  });
  it("두 언어의 상태가 같고 설명은 '니다.' 와 '.' 로 끝난다", () => {
    for (const sc of SCENARIOS) {
      const ko = dhcpFrames(sc, "ko");
      const en = dhcpFrames(sc, "en");
      expect(ko.map((f) => f.state)).toEqual(en.map((f) => f.state));
      for (const f of ko) expect(f.caption).toMatch(/니다\.$/);
      for (const f of en) expect(f.caption).toMatch(/^[^ㄱ-힝]+\.$/);
    }
  });
  it("상태 줄과 받는 쪽", () => {
    const s = states("two");
    expect(stateLine(s[3])).toBe(
      "t=0 | OFFER B->C | SELECTING no address | A 192.0.2.100 offered, B 192.0.2.150 offered",
    );
    expect(receivers(s[1].current!, s[1].servers)).toEqual(["A", "B", "P"]);
    expect(receivers(states("nak")[2].current!, ["A"])).toEqual(["C", "P"]);
  });
  it("모르는 주소의 DECLINE 과 RELEASE 는 아무것도 바꾸지 않는다", () => {
    const s = serverA();
    const { c } = lease(s);
    const m = { ...c.release(1), options: { server: SERVER_IP.B } };
    s.handle(m, 1);
    expect(s.rows[0].state).toBe("leased");
  });
});
