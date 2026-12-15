import { describe, expect, it } from "vitest";
import {
  IP_HEADER,
  SCENARIOS,
  SCENARIO_LABELS,
  addRange,
  dataRange,
  holes,
  ipFragFrames,
  splitPacket,
  stateLine,
  type IpFragState,
  type Packet,
} from "./frames";

const base: Packet = {
  key: "d",
  kind: "datagram",
  proto: "ICMP",
  src: "10.0.1.10",
  dst: "10.0.2.10",
  id: 1,
  ttl: 64,
  df: false,
  mf: false,
  offset: 0,
  totalLength: 1500,
  at: "A",
};
const shape = (ps: Packet[]) => ps.map((p) => [p.totalLength, p.offset, p.mf]);

describe("조각 나누기 계산 (RFC 791)", () => {
  it("1500바이트를 MTU 576 으로: 572, 572, 396 과 오프셋 0, 69, 138 (실험 e2)", () => {
    expect(shape(splitPacket(base, 576, "f"))).toEqual([
      [572, 0, true],
      [572, 69, true],
      [396, 138, false],
    ]);
  });

  it("4000바이트를 MTU 1500 으로: 데이터 1480, 1480, 1020 과 오프셋 0, 185, 370", () => {
    const fs = splitPacket({ ...base, totalLength: 4000 }, 1500, "f");
    expect(fs.map((f) => f.totalLength - IP_HEADER)).toEqual([1480, 1480, 1020]);
    expect(shape(fs)).toEqual([
      [1500, 0, true],
      [1500, 185, true],
      [1040, 370, false],
    ]);
  });

  it("조각을 다시 쪼개면 원래 MF 를 이어받고 오프셋이 이어진다: 4000 -> 1500 -> 576 은 8조각 (실험 e3)", () => {
    const all = splitPacket({ ...base, totalLength: 4000 }, 1500, "f").flatMap((f) =>
      splitPacket(f, 576, `${f.key}.`),
    );
    expect(all.map((f) => [f.offset * 8, f.mf, f.totalLength])).toEqual([
      [0, true, 572],
      [552, true, 572],
      [1104, true, 396],
      [1480, true, 572],
      [2032, true, 572],
      [2584, true, 396],
      [2960, true, 572],
      [3512, false, 488],
    ]);
  });

  it("자바 DatagramSocket 의 UDP 4000바이트: IP 데이터 4008 이 1500, 1500, 1068 (실험 e4)", () => {
    const fs = splitPacket(
      { ...base, proto: "ICMP", totalLength: IP_HEADER + 8 + 4000 },
      1500,
      "f",
    );
    expect(fs.map((f) => f.totalLength)).toEqual([1500, 1500, 1068]);
  });

  it("UDP 65507바이트는 1500 링크에서 45조각, 마지막은 오프셋 65120 의 415바이트 (실험 e4)", () => {
    const fs = splitPacket({ ...base, totalLength: 65535 }, 1500, "f");
    expect(fs).toHaveLength(45);
    expect([fs[44].offset * 8, fs[44].totalLength, fs[44].mf]).toEqual([65120, 415, false]);
  });

  it("마지막이 아닌 조각의 데이터는 8의 배수, 모든 조각은 MTU 이하", () => {
    for (const mtu of [68, 576, 1000, 1280, 1492]) {
      const fs = splitPacket({ ...base, totalLength: 9000 }, mtu, "f");
      fs.forEach((f, i) => {
        expect(f.totalLength).toBeLessThanOrEqual(mtu);
        if (i < fs.length - 1) expect((f.totalLength - IP_HEADER) % 8).toBe(0);
      });
      const sum = fs.reduce((n, f) => n + f.totalLength - IP_HEADER, 0);
      expect(sum).toBe(9000 - IP_HEADER);
    }
  });

  it("DF 가 켜졌으면 쪼갤 수 없고, MTU 안이면 그대로", () => {
    expect(() => splitPacket({ ...base, df: true }, 576, "f")).toThrow();
    expect(splitPacket(base, 1500, "f")).toEqual([base]);
  });
});

describe("다시 맞추기 범위와 구멍 (RFC 815)", () => {
  it("범위를 잇고, 가운데 구멍을 찾는다", () => {
    const have = addRange(addRange([], { from: 1104, length: 376 }), { from: 0, length: 552 });
    expect(have).toEqual([
      { from: 0, length: 552 },
      { from: 1104, length: 376 },
    ]);
    expect(holes({ id: 1, have, total: 1480, deadline: 1, status: "open" })).toEqual([
      { from: 552, length: 552 },
    ]);
    expect(addRange(have, { from: 552, length: 552 })).toEqual([{ from: 0, length: 1480 }]);
  });

  it("전체 길이를 모르면 받은 끝까지만 본다", () => {
    expect(
      holes({
        id: 1,
        have: [{ from: 552, length: 552 }],
        total: null,
        deadline: 1,
        status: "open",
      }),
    ).toEqual([{ from: 0, length: 552 }]);
    expect(dataRange({ ...base, offset: 69, totalLength: 572 })).toEqual({
      from: 552,
      length: 552,
    });
  });
});

const frames = (sc: (typeof SCENARIOS)[number]) => ipFragFrames(sc, "ko");
const last = (sc: (typeof SCENARIOS)[number]) => frames(sc).at(-1)!.state;
const at = (s: IpFragState, key: string) => s.packets.find((p) => p.key === key);

describe("시나리오 단계 (CASE-120, CASE-121, CASE-122)", () => {
  it("단계 수: 라우터가 쪼갬 7, 조각 잃음 10, DF 와 경로 MTU 10", () => {
    expect(SCENARIOS.map((sc) => frames(sc).length)).toEqual([7, 10, 10]);
    for (const sc of SCENARIOS) expect(ipFragFrames(sc, "en")).toHaveLength(frames(sc).length);
  });

  it("CASE-120 라우터가 쪼갬: R 이 셋으로 쪼개고 B 가 1480바이트로 맞춘다", () => {
    const f = frames("fragment");
    expect(stateLine(f[0].state)).toBe(
      "t 0ms; dgram@A len 1500 id 33661 off 0; reasm -; A pmtu 1500",
    );
    expect(stateLine(f[2].state)).toBe(
      "t 1ms; frag1@R len 572 id 33661 off 0 MF, frag2@R len 572 id 33661 off 69 MF, frag3@R len 396 id 33661 off 138; reasm -; A pmtu 1500",
    );
    expect(f[2].state.packets.every((p) => p.ttl === 63)).toBe(true);
    expect(f[2].state.counters).toMatchObject({ fragOKs: 1, fragCreates: 3 });
    expect(stateLine(f[4].state)).toContain("reasm id 33661 have 0-551 of ? until 30002ms");
    expect(stateLine(f[5].state)).toContain("reasm id 33661 have 0-1103 of ? until 30002ms");
    expect(stateLine(f[6].state)).toBe(
      "t 2ms; no packets; reasm id 33661 done 1480; A pmtu 1500; B got ICMP Echo 1480",
    );
    expect(f[6].state.counters).toMatchObject({ reasmReqds: 3, reasmOKs: 1, reasmFails: 0 });
  });

  it("CASE-121 조각 잃음: 구멍이 남아 30초 뒤 버리고 Time Exceeded 코드 1", () => {
    const f = frames("lost");
    expect(at(f[3].state, "frag2")?.at).toBe("lost");
    const waiting = f[5].state;
    expect(stateLine(waiting)).toContain(
      "reasm id 33661 have 0-551,1104-1479 of 1480 until 30002ms",
    );
    expect(holes(waiting.reasm)).toEqual([{ from: 552, length: 552 }]);
    const expired = f[6].state;
    expect(expired.t).toBe(30002);
    expect(stateLine(expired)).toBe(
      "t 30002ms; icmp@B len 576 id 43912 off 0 icmp 11/1; reasm id 33661 expired; A pmtu 1500",
    );
    expect(expired.packets[0].icmp).toMatchObject({ quoteKey: "frag1", quoteBytes: 548 });
    expect(expired.counters).toMatchObject({
      reasmReqds: 2,
      reasmOKs: 0,
      reasmFails: 1,
      reasmTimeout: 1,
    });
    const end = last("lost");
    expect(at(end, "icmp")).toMatchObject({ at: "A", ttl: 63 });
    expect(end.delivered).toBeNull();
  });

  it("CASE-122 DF 와 경로 MTU: R 이 버리고 Frag Needed 576, A 는 MSS 536 으로 다시 보낸다", () => {
    const f = frames("pmtud");
    expect(stateLine(f[0].state)).toBe(
      "t 0ms; seg@A len 1500 id 25350 off 0 DF; reasm -; A pmtu 1500 mss 1460",
    );
    expect(stateLine(f[3].state)).toBe(
      "t 1ms; icmp@R len 576 id 24459 off 0 icmp 3/4 mtu 576; reasm -; A pmtu 1500 mss 1460",
    );
    expect(f[3].state.packets[0].icmp).toMatchObject({
      type: 3,
      code: 4,
      mtu: 576,
      quoteBytes: 548,
    });
    expect(stateLine(f[6].state)).toBe(
      "t 2ms; seg1@A len 576 id 25351 off 0 DF, seg2@A len 576 id 25352 off 0 DF, seg3@A len 428 id 25353 off 0 DF; reasm -; A pmtu 576 mss 536",
    );
    const end = last("pmtud");
    expect(end.counters).toMatchObject({ fragOKs: 0, fragCreates: 0, reasmReqds: 0 });
    expect(end.packets.map((p) => [p.at, p.ttl, p.mf, p.offset])).toEqual([
      ["B", 63, false, 0],
      ["B", 63, false, 0],
      ["B", 63, false, 0],
    ]);
    expect(end.packets.reduce((n, p) => n + p.totalLength - 40, 0)).toBe(1460);
    expect(stateLine(end)).toContain("B got TCP 1460");
  });

  it("단계마다 바뀐 것을 적고, 설명은 비지 않으며 한국어는 180자를 넘지 않는다", () => {
    for (const sc of SCENARIOS)
      for (const loc of ["ko", "en"] as const)
        for (const fr of ipFragFrames(sc, loc)) {
          expect(fr.state.changed.length).toBeGreaterThan(0);
          expect(fr.caption.length).toBeGreaterThan(10);
          if (loc === "ko") expect(fr.caption.length).toBeLessThanOrEqual(180);
        }
  });

  it("시나리오 이름과 금지 글리프", () => {
    expect(SCENARIO_LABELS.ko.lost).toBe("조각 잃음");
    const banned =
      /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf\u2026]/u;
    for (const sc of SCENARIOS)
      for (const loc of ["ko", "en"] as const)
        for (const fr of ipFragFrames(sc, loc)) expect(fr.caption).not.toMatch(banned);
  });
});
