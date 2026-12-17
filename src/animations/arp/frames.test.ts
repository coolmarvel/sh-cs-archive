import { describe, expect, it } from "vitest";
import {
  HOSTS,
  REMOTE_IP,
  receive,
  sameNetwork,
  scenarios,
  type ArpMessage,
  type Cache,
} from "./frames";

const [lan, far] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("같은 네트워크 판단", () => {
  it("/24 에서 192.168.0.x 는 같은 네트워크, 203.0.113.20 과 192.168.1.10 은 아니다", () => {
    expect(sameNetwork(HOSTS.a.ip, HOSTS.b.ip)).toBe(true);
    expect(sameNetwork(HOSTS.a.ip, REMOTE_IP)).toBe(false);
    expect(sameNetwork(HOSTS.a.ip, "192.168.1.10")).toBe(false);
    expect(sameNetwork(HOSTS.a.ip, "192.168.1.10", 0xffff0000)).toBe(true);
  });
});

describe("RFC 826 의 받기 규칙", () => {
  const request: ArpMessage = {
    op: "request",
    senderIp: HOSTS.a.ip,
    senderMac: HOSTS.a.mac,
    targetIp: HOSTS.b.ip,
  };
  it("대상이면 보낸 쪽을 적고 답한다", () => {
    const cache: Cache = new Map();
    expect(receive("b", cache, request)).toMatchObject({ op: "reply", senderMac: HOSTS.b.mac });
    expect(cache.get(HOSTS.a.ip)).toBe(HOSTS.a.mac);
  });
  it("대상이 아니면 새 줄을 만들지 않지만, 이미 아는 줄은 새 값으로 고친다", () => {
    const empty: Cache = new Map();
    expect(receive("c", empty, request)).toBeNull();
    expect(empty.size).toBe(0);
    const old: Cache = new Map([[HOSTS.a.ip, "02:00:00:00:00:99"]]);
    receive("c", old, request);
    expect(old.get(HOSTS.a.ip)).toBe(HOSTS.a.mac);
  });
});

describe("CASE-056 ARP 요청과 응답", () => {
  it("질문은 모두에게, 답과 데이터는 한 곳에게만 간다", () => {
    expect(lan.flatMap((s) => (s.packet ? [[s.packet.kind, s.packet.at]] : []))).toEqual([
      ["question", "door"],
      ["question", "all"],
      ["answer", "door"],
      ["data", "b"],
    ]);
    expect(lan[3]).toMatchObject({ owner: "b", ignored: ["c", "r"] });
  });
  it("B 는 답하기 전에 A 를 적고, A 의 캐시는 답을 받은 뒤에 찬다", () => {
    expect(lan.findIndex((s) => s.noted === "b")).toBeLessThan(
      lan.findIndex((s) => s.packet?.kind === "answer"),
    );
    expect(lan.at(-1)?.mac).toBe(HOSTS.b.mac);
  });
});

describe("CASE-058 다른 네트워크로", () => {
  it("먼 목적지가 아니라 라우터를 묻고, 프레임은 라우터에게 간다", () => {
    expect(far.at(-1)).toMatchObject({
      dest: REMOTE_IP,
      ask: HOSTS.r.ip,
      mac: HOSTS.r.mac,
      owner: "r",
      packet: { kind: "data", at: "r" },
    });
  });
});
