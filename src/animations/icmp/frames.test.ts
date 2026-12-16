import { describe, expect, it } from "vitest";
import {
  ADDR_A,
  ADDR_B,
  COMMANDS,
  LINK_MTU,
  errorLength,
  icmpFrames,
  isIcmpError,
  lookup,
  makeError,
  packetName,
  quotedHead,
  receive,
  stageSummary,
  type IcmpScenario,
  type Packet,
} from "./frames";

const SCENARIOS: IcmpScenario[] = ["ping", "traceroute", "mtu"];

function echo(length: number, ttl: number, df = true): Packet {
  return {
    src: ADDR_A,
    dst: ADDR_B,
    ttl,
    length,
    df,
    tos: 0,
    proto: 1,
    icmp: { kind: "echoRequest", type: 8, code: 0, ident: 28200, seq: 1 },
  };
}

describe("ICMP 망 엔진", () => {
  it("가장 긴 접두사로 다음 홉과 링크 MTU 를 고른다", () => {
    expect(lookup("A", ADDR_B)).toMatchObject({ next: "R1", mtu: 1500 });
    expect(lookup("R1", ADDR_B)).toMatchObject({ next: "R2", mtu: 1400 });
    expect(lookup("R2", ADDR_B)).toMatchObject({ next: "B", mtu: 1500 });
    expect(lookup("R2", ADDR_A)).toMatchObject({ next: "R1", iface: { addr: "10.0.2.2" } });
    expect(lookup("R1", "10.0.9.1")).toBeNull();
    expect(LINK_MTU).toEqual([1500, 1400, 1500]);
  });

  it("라우터: TTL 1 은 버리고 Time Exceeded, 출발 주소는 돌아가는 인터페이스, 담긴 TTL 은 받은 값", () => {
    const out = receive("R2", { ...echo(84, 1) });
    expect(out.kind).toBe("timeExceeded");
    if (out.kind !== "timeExceeded" || !out.error) throw new Error();
    const e = out.error;
    expect(e).toMatchObject({
      src: "10.0.2.2",
      dst: ADDR_A,
      ttl: 64,
      tos: 0xc0,
      length: 112,
      df: false,
    });
    expect(e.icmp).toMatchObject({ type: 11, code: 0 });
    expect(e.icmp!.quoted).toMatchObject({ ttl: 1, length: 84, head: { ident: 28200, seq: 1 } });
  });

  it("라우터: DF 가 켜진 1500 은 1400 링크 앞에서 Frag Needed(다음 홉 MTU 1400), 576바이트 상한", () => {
    const out = receive("R1", echo(1500, 64));
    expect(out.kind).toBe("fragNeeded");
    if (out.kind !== "fragNeeded" || !out.error) throw new Error();
    expect(out.error.icmp).toMatchObject({ type: 3, code: 4, mtu: 1400 });
    expect(out.error.length).toBe(576);
    expect(out.error.src).toBe("10.0.1.1");
    // MTU 검사가 TTL 을 줄이기 전이라 담긴 TTL 은 64 (실험에서 본 값)
    expect(out.error.icmp!.quoted!.ttl).toBe(64);
    // DF 가 꺼져 있으면 버리지 않고 넘긴다(장면은 쪼개기를 그리지 않는다)
    expect(receive("R1", echo(1500, 64, false)).kind).toBe("forward");
    // 1400 은 들어간다
    expect(receive("R1", echo(1400, 64))).toMatchObject({ kind: "forward", next: "R2" });
  });

  it("경로가 없으면 Net Unreachable, ICMP 오류에 대해서는 ICMP 오류를 만들지 않는다", () => {
    const lost = receive("R1", { ...echo(84, 64), dst: "10.0.9.1" });
    expect(lost.kind).toBe("netUnreachable");
    if (lost.kind !== "netUnreachable") throw new Error();
    expect(lost.error!.icmp).toMatchObject({ type: 3, code: 0 });
    // 리눅스는 받을 때 경로부터 찾으므로 TTL 1 이어도 경로가 없으면 Net Unreachable
    expect(receive("R1", { ...echo(84, 1), dst: "10.0.9.1" }).kind).toBe("netUnreachable");
    const err = makeError("R1", echo(84, 1), "timeExceeded")!;
    expect(isIcmpError(err)).toBe(true);
    // TTL 1 인 오류 메시지가 라우터에 닿아도 또 다른 오류는 없다
    const again = receive("R1", { ...err, ttl: 1, dst: ADDR_B });
    expect(again).toEqual({ kind: "timeExceeded", error: null });
  });

  it("호스트: Echo 요청에는 주소를 바꾼 Echo 응답, 닫힌 UDP 포트에는 Port Unreachable", () => {
    const r = receive("B", echo(84, 62));
    expect(r.kind).toBe("echoReply");
    if (r.kind !== "echoReply") throw new Error();
    expect(r.reply).toMatchObject({ src: ADDR_B, dst: ADDR_A, ttl: 64, length: 84, df: false });
    expect(r.reply.icmp).toMatchObject({ type: 0, code: 0, ident: 28200, seq: 1 });
    const u = receive("B", {
      src: ADDR_A,
      dst: ADDR_B,
      ttl: 1,
      length: 60,
      df: false,
      tos: 0,
      proto: 17,
      udp: { srcPort: 56687, dstPort: 33436 },
    });
    expect(u.kind).toBe("portUnreachable");
    if (u.kind !== "portUnreachable") throw new Error();
    expect(u.error).toMatchObject({ src: ADDR_B, length: 88 });
    expect(u.error!.icmp).toMatchObject({ type: 3, code: 3 });
    expect(quotedHead(u.error!.icmp!.quoted!)).toBe("UDP 56687 -> 33436");
  });

  it("오류 길이: 원래 84 -> 112, 60 -> 88, 1500 -> 576 (실험의 tcpdump 길이)", () => {
    expect(errorLength(echo(84, 1))).toBe(112);
    expect(errorLength({ ...echo(60, 1), proto: 17 })).toBe(88);
    expect(errorLength(echo(1500, 1))).toBe(576);
  });
});

describe("ICMP 프레임 (CASE-102 ~ 104)", () => {
  it("CASE-102 ping: 8단계, 왕복 TTL 64 -> 62, 출력 64 bytes ... ttl=62", () => {
    const f = icmpFrames("ping", "ko");
    expect(f).toHaveLength(8);
    expect(f.map((x) => x.state.event)).toEqual([
      "start",
      "send",
      "forward",
      "forward",
      "echoReply",
      "forward",
      "forward",
      "arrive",
    ]);
    expect(f.map((x) => x.state.flight?.packet.ttl ?? null)).toEqual([
      null,
      64,
      63,
      62,
      64,
      63,
      62,
      62,
    ]);
    expect(f.map((x) => x.state.flight?.at ?? null)).toEqual([
      null,
      "A",
      "R1",
      "R2",
      "B",
      "R2",
      "R1",
      "A",
    ]);
    expect(f[4].state.message!.icmp).toMatchObject({ type: 0, ident: 28200, seq: 1 });
    expect(f.at(-1)!.state.output).toEqual([
      "PING 10.0.3.10 (10.0.3.10) 56(84) bytes of data.",
      "64 bytes from 10.0.3.10: icmp_seq=1 ttl=62",
    ]);
    expect(f[1].state.command).toBe(COMMANDS.ping);
  });

  it("CASE-103 traceroute: 16단계, 홉 10.0.1.1, 10.0.2.2, 10.0.3.10, 마지막은 Port Unreachable", () => {
    const f = icmpFrames("traceroute", "ko");
    expect(f).toHaveLength(16);
    const end = f.at(-1)!.state;
    expect(end.hops).toEqual([
      { ttl: 1, addr: "10.0.1.1", kind: "timeExceeded" },
      { ttl: 2, addr: "10.0.2.2", kind: "timeExceeded" },
      { ttl: 3, addr: "10.0.3.10", kind: "portUnreachable" },
    ]);
    // 탐침의 도착 포트는 33434 부터 하나씩
    const ports = f
      .filter((x) => x.state.event === "send")
      .map((x) => x.state.flight!.packet.udp!.dstPort);
    expect(ports).toEqual([33434, 33435, 33436]);
    // 오류를 만든 노드와 담긴 TTL: 모두 1 (그 노드에 닿았을 때의 값)
    const errors = f.filter((x) => x.state.message && x.state.event !== "arrive");
    expect(
      errors.map((x) => [x.state.node, x.state.event, x.state.message!.icmp!.quoted!.ttl]),
    ).toEqual([
      ["R1", "timeExceeded", 1],
      ["R2", "timeExceeded", 1],
      ["B", "portUnreachable", 1],
    ]);
    // R2 의 Time Exceeded 는 R1 을 지나 TTL 63 으로 A 에 닿는다
    const arrivals = f.filter((x) => x.state.event === "arrive").map((x) => x.state.message!.ttl);
    expect(arrivals).toEqual([64, 63, 62]);
    expect(end.output.slice(1)).toEqual([" 1  10.0.1.1", " 2  10.0.2.2", " 3  10.0.3.10"]);
  });

  it("CASE-104 mtu: 12단계, Frag Needed 1400 을 기억하고 같은 크기는 거절, 1400 은 왕복", () => {
    const f = icmpFrames("mtu", "ko");
    expect(f).toHaveLength(12);
    expect(f.map((x) => x.state.event)).toEqual([
      "start",
      "send",
      "fragNeeded",
      "arrive",
      "refuse",
      "send",
      "forward",
      "forward",
      "echoReply",
      "forward",
      "forward",
      "arrive",
    ]);
    expect(f[2].state.message!.icmp).toMatchObject({ type: 3, code: 4, mtu: 1400 });
    expect(f[2].state.message!.length).toBe(576);
    expect(f.map((x) => x.state.pmtu)).toEqual([
      null,
      null,
      null,
      1400,
      1400,
      1400,
      1400,
      1400,
      1400,
      1400,
      1400,
      1400,
    ]);
    expect(f[4].state.flight).toBeNull();
    expect(f[5].state.flight!.packet.length).toBe(1400);
    expect(f.at(-1)!.state.output).toEqual([
      "PING 10.0.3.10 (10.0.3.10) 1472(1500) bytes of data.",
      "From 10.0.1.1 icmp_seq=1 Frag needed and DF set (mtu = 1400)",
      "PING 10.0.3.10 (10.0.3.10) 1472(1500) bytes of data.",
      "ping: sendmsg: Message too large",
      "PING 10.0.3.10 (10.0.3.10) 1372(1400) bytes of data.",
      "1380 bytes from 10.0.3.10: icmp_seq=1 ttl=62",
    ]);
  });

  it("두 언어의 단계 수와 상태가 같고 설명은 다르다", () => {
    for (const s of SCENARIOS) {
      const ko = icmpFrames(s, "ko");
      const en = icmpFrames(s, "en");
      expect(en.map((x) => x.state)).toEqual(ko.map((x) => x.state));
      ko.forEach((x, i) => expect(x.caption).not.toBe(en[i].caption));
    }
  });

  it("설명과 이름에 금지 글자(em-dash, en-dash, 유니코드 화살표, 원문자)가 없다", () => {
    const banned = /[\u2014\u2013\u2190-\u21ff\u2460-\u24ff]/;
    for (const s of SCENARIOS)
      for (const loc of ["ko", "en"] as const)
        for (const x of icmpFrames(s, loc)) {
          expect(x.caption).not.toMatch(banned);
          if (x.state.flight) expect(packetName(x.state.flight.packet, loc)).not.toMatch(banned);
        }
  });

  it("장면 요약", () => {
    const f = icmpFrames("traceroute", "en");
    expect(stageSummary(f[0].state)).toBe("start");
    expect(stageSummary(f[2].state)).toBe("R1 timeExceeded 11/0 ttl 64 len 88");
    expect(stageSummary(f.at(-1)!.state)).toBe("A arrive 3/3 ttl 62 len 88");
    expect(stageSummary(icmpFrames("mtu", "en")[4].state)).toBe("A refuse pmtu 1400");
  });
});
