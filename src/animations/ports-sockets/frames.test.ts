// 포트와 소켓 장면 엔진 검사 (NET-013, CASE-140 ~ CASE-145). bind 규칙의 기대값은 실험 출력(lab/)에서 옮겼다.
import { describe, expect, it } from "vitest";
import {
  ANY,
  H1_ADDR,
  H2_ADDR,
  SCENARIOS,
  SCENARIO_LABELS,
  SERVER_ADDR,
  bindError,
  fmt,
  portsFrames,
  stateLine,
  type PortsState,
  type Sock,
  type SockState,
} from "./frames";

const banned =
  /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf\u2026]/u;

const states = (sc: (typeof SCENARIOS)[number]) => portsFrames(sc, "ko").map((f) => f.state);
const host = (s: PortsState, id: "server" | "h1" | "h2") => s.hosts.find((h) => h.id === id)!;
const tuple = (k: Sock) => `${k.proto} ${fmt(k.local)} ${fmt(k.peer)}`;

/** 실험 소켓을 짧게 만든다 */
const sock = (
  addr: string,
  port: number,
  state: SockState,
  reuse: boolean,
  proto: "tcp" | "udp" = "tcp",
): Sock => ({
  id: `${addr}:${port}:${state}`,
  proto,
  state,
  local: { addr, port },
  peer: null,
  pid: 1,
  fd: 3,
  reuse,
  queuedOn: null,
  timer: null,
});
const fresh = (reuse: boolean, proto: "tcp" | "udp" = "tcp"): Sock => ({
  ...sock(ANY, 0, "-", reuse, proto),
  id: "new",
  local: null,
});

describe("단계 수", () => {
  it("연결 셋 11, 이미 쓰는 포트 7, TIME-WAIT 10, UDP 8", () => {
    expect(SCENARIOS.map((sc) => portsFrames(sc, "ko").length)).toEqual([11, 7, 10, 8]);
  });

  it("두 언어의 단계 수와 상태가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = portsFrames(sc, "ko");
      const en = portsFrames(sc, "en");
      expect(en.length).toBe(ko.length);
      expect(en.map((f) => stateLine(f.state))).toEqual(ko.map((f) => stateLine(f.state)));
    }
  });
});

describe("CASE-140 한 포트에 연결 셋", () => {
  const s = states("three");
  const last = s[s.length - 1];

  it("socket 은 가장 작은 빈 fd 3, bind 와 listen 뒤 LISTEN 0.0.0.0:8080 *:*", () => {
    expect(s[1].call).toMatchObject({ text: "socket(AF_INET, SOCK_STREAM, 0)", result: "3" });
    expect(stateLine(s[3])).toBe(
      "198.51.100.20[100/3 tcp LISTEN 0.0.0.0:8080 *:* r]; 100: listen(3, 50) = 0",
    );
  });

  it("connect 한 연결은 accept 전까지 fd 없이 큐에 있고, accept 가 4, 5, 6 을 차례로 준다", () => {
    const q = host(s[4], "server").socks.find((k) => k.queuedOn)!;
    expect(q).toMatchObject({ fd: null, queuedOn: "L", state: "ESTAB" });
    expect(s[4].packet).toMatchObject({ kind: "SYN", sock: "L" });
    expect([s[5], s[7], s[8]].map((x) => x.call!.result)).toEqual(["4", "5", "6"]);
  });

  it("서버의 소켓 넷이 모두 8080, 연결 셋은 로컬이 같고 상대로 갈린다", () => {
    const srv = host(last, "server").socks;
    expect(srv.map((k) => `${k.fd} ${k.state}`)).toEqual([
      "3 LISTEN",
      "4 ESTAB",
      "5 ESTAB",
      "6 ESTAB",
    ]);
    expect(new Set(srv.map((k) => k.local!.port))).toEqual(new Set([8080]));
    const conns = srv.filter((k) => k.state === "ESTAB");
    expect(new Set(conns.map((k) => fmt(k.local)))).toEqual(new Set([`${SERVER_ADDR}:8080`]));
    expect(conns.map((k) => fmt(k.peer))).toEqual([
      `${H1_ADDR}:50000`,
      `${H1_ADDR}:50001`,
      `${H2_ADDR}:50000`,
    ]);
    expect(new Set(conns.map(tuple)).size).toBe(3);
  });

  it("fd 는 프로세스마다 따로 센다: A, B, C 가 모두 fd 3, 같은 컴퓨터의 B 는 다음 임시 포트", () => {
    const h1 = host(last, "h1").socks;
    expect(h1.map((k) => `${k.pid}/${k.fd} ${fmt(k.local)}`)).toEqual([
      `300/3 ${H1_ADDR}:50000`,
      `301/3 ${H1_ADDR}:50001`,
    ]);
    expect(host(last, "h2").socks[0]).toMatchObject({ pid: 400, fd: 3 });
  });

  it("데이터 조각은 네 값이 맞는 연결로 간다: B 는 fd 5, C 는 fd 6", () => {
    expect(s[9].packet).toMatchObject({ kind: "DATA", sock: "B-srv" });
    expect(stateLine(s[9])).toContain("tcp DATA 192.0.2.10:50001>198.51.100.20:8080 -> 100/5");
    expect(stateLine(s[10])).toContain("tcp DATA 203.0.113.7:50000>198.51.100.20:8080 -> 100/6");
  });
});

describe("CASE-141 이미 쓰는 포트", () => {
  const s = states("inuse");

  it("다른 프로세스의 fd 도 3, 와일드카드와 구체 주소 bind 가 모두 EADDRINUSE", () => {
    expect(s[1].call).toMatchObject({ pid: 200, result: "3" });
    expect(s[2].call).toMatchObject({
      text: "bind(3, 0.0.0.0:8080)",
      result: "EADDRINUSE",
      ok: false,
      java: "BindException: Address already in use",
    });
    expect(s[3].call).toMatchObject({ text: "bind(3, 198.51.100.20:8080)", result: "EADDRINUSE" });
    expect(host(s[3], "server").socks[1].local).toBeNull();
  });

  it("80 은 권한이 없어 EACCES, 포트 0 은 임시 포트 41035", () => {
    expect(s[4].call).toMatchObject({ result: "EACCES", java: "BindException: Permission denied" });
    expect(host(s[5], "server").socks[1].local).toEqual({ addr: ANY, port: 41035 });
    expect(s[5].call!.ok).toBe(true);
  });

  it("끝에는 LISTEN 이 둘", () => {
    expect(stateLine(s[6])).toBe(
      "198.51.100.20[100/3 tcp LISTEN 0.0.0.0:8080 *:* r, 200/3 tcp LISTEN 0.0.0.0:41035 *:* r]; 200: listen(3, 50) = 0",
    );
  });
});

describe("CASE-142 TIME-WAIT 뒤 다시 켜기", () => {
  const s = states("timewait");
  const tw = (x: PortsState) => host(x, "server").socks.find((k) => k.id === "A-srv");

  it("먼저 닫은 서버 쪽이 FIN-WAIT-2 를 거쳐 TIME-WAIT 60초, 주인 없는 소켓으로 남는다", () => {
    expect(tw(s[1])).toMatchObject({ state: "FIN-WAIT-2", fd: null, pid: null });
    expect(host(s[1], "h1").socks[0].state).toBe("CLOSE-WAIT");
    expect(tw(s[2])).toMatchObject({ state: "TIME-WAIT", timer: 60 });
    expect(host(s[2], "h1").socks).toEqual([]);
    expect(stateLine(s[3])).toBe(
      "198.51.100.20[- tcp TIME-WAIT 198.51.100.20:8080 192.0.2.10:50000 r tw58]; 100: close(3) = 0",
    );
  });

  it("SO_REUSEADDR 를 끈 새 소켓은 EADDRINUSE, 켠 소켓은 bind 와 listen 이 된다", () => {
    expect(s[4].call!.text).toBe("setsockopt(3, SO_REUSEADDR, 0)");
    expect(s[5].call).toMatchObject({ text: "bind(3, 0.0.0.0:8080)", result: "EADDRINUSE" });
    expect(s[6].call!.text).toBe("setsockopt(3, SO_REUSEADDR, 1)");
    expect(s[7].call).toMatchObject({ text: "bind(3, 0.0.0.0:8080)", result: "0" });
    expect(host(s[8], "server").socks.map((k) => k.state)).toEqual(["TIME-WAIT", "LISTEN"]);
  });

  it("시간이 다 되면 TIME-WAIT 줄이 사라진다", () => {
    expect(tw(s[9])).toBeUndefined();
    expect(stateLine(s[9])).toBe("198.51.100.20[101/3 tcp LISTEN 0.0.0.0:8080 *:* r]");
  });
});

describe("CASE-143 UDP 소켓", () => {
  const s = states("udp");

  it("TCP 가 듣는 8080 에 UDP 소켓도 bind 되고 UNCONN 이다", () => {
    expect(host(s[1], "server").socks.map((k) => `${k.proto} ${k.state} ${fmt(k.local)}`)).toEqual([
      "tcp LISTEN 0.0.0.0:8080",
      "udp UNCONN 0.0.0.0:8080",
    ]);
  });

  it("DatagramSocket() 은 0.0.0.0 과 임시 포트에 곧바로 묶인다", () => {
    expect(host(s[2], "h1").socks[0]).toMatchObject({
      proto: "udp",
      state: "UNCONN",
      local: { addr: ANY, port: 50000 },
      peer: null,
    });
    expect(s[2].call!.text).toBe("bind(3, 0.0.0.0:0)");
  });

  it("A 와 C 의 데이터그램이 모두 fd 4 로 간다, 상대마다 소켓이 생기지 않는다", () => {
    expect(s[3].packet).toMatchObject({ proto: "udp", sock: "U" });
    expect(s[4].packet).toMatchObject({ proto: "udp", sock: "U" });
    expect(host(s[4], "server").socks).toHaveLength(2);
  });

  it("답장은 C 의 소켓이 받는다", () => {
    expect(stateLine(s[5])).toContain("udp UDP 198.51.100.20:8080>203.0.113.7:50000 -> 400/3");
  });

  it("connect 한 UDP 소켓은 ESTAB, 로컬 주소가 정해지고, 다른 상대의 데이터그램은 받지 않는다", () => {
    const b = host(s[6], "h1").socks[1];
    expect(b).toMatchObject({ state: "ESTAB", local: { addr: H1_ADDR, port: 50001 } });
    expect(fmt(b.peer)).toBe("198.51.100.20:8080");
    expect(s[7].packet).toMatchObject({ sock: null });
    expect(stateLine(s[7])).toContain("-> drop");
  });
});

describe("CASE-144 bind 규칙이 실험과 맞는다", () => {
  const LO = "127.0.0.1";
  it("같은 주소와 포트의 LISTEN: EADDRINUSE (Lab: same 127.0.0.1:18080)", () => {
    expect(
      bindError([sock(LO, 18080, "LISTEN", true)], fresh(true), { addr: LO, port: 18080 }, false),
    ).toBe("EADDRINUSE");
  });
  it("구체 주소가 LISTEN 이면 와일드카드도 EADDRINUSE (Lab: wildcard 0.0.0.0:18080)", () => {
    expect(
      bindError([sock(LO, 18080, "LISTEN", true)], fresh(true), { addr: ANY, port: 18080 }, false),
    ).toBe("EADDRINUSE");
  });
  it("와일드카드가 LISTEN 이면 구체 주소도 EADDRINUSE (Lab2: specific 127.0.0.1:18083)", () => {
    expect(
      bindError([sock(ANY, 18083, "LISTEN", true)], fresh(true), { addr: LO, port: 18083 }, false),
    ).toBe("EADDRINUSE");
  });
  it("다른 구체 주소는 같은 포트라도 된다 (Lab: other 127.0.0.2:18080)", () => {
    expect(
      bindError(
        [sock(LO, 18080, "LISTEN", true)],
        fresh(true),
        { addr: "127.0.0.2", port: 18080 },
        false,
      ),
    ).toBeNull();
  });
  it("TIME-WAIT 은 두 소켓이 모두 SO_REUSEADDR 일 때만 지나간다 (Lab: restart reuse=false/true, Lab2)", () => {
    const old = sock(LO, 18080, "TIME-WAIT", true);
    expect(bindError([old], fresh(false), { addr: LO, port: 18080 }, false)).toBe("EADDRINUSE");
    expect(bindError([old], fresh(true), { addr: LO, port: 18080 }, false)).toBeNull();
    const oldOff = sock(LO, 18084, "TIME-WAIT", false);
    expect(bindError([oldOff], fresh(true), { addr: LO, port: 18084 }, false)).toBe("EADDRINUSE");
  });
  it("와일드카드로 듣던 서버의 TIME-WAIT 뒤 와일드카드 다시 켜기 (Lab3)", () => {
    const old = sock(LO, 18085, "TIME-WAIT", true);
    expect(bindError([old], fresh(false), { addr: ANY, port: 18085 }, false)).toBe("EADDRINUSE");
    expect(bindError([old], fresh(true), { addr: ANY, port: 18085 }, false)).toBeNull();
  });
  it("TIME-WAIT 이 클라이언트 임시 포트에 있으면 서버 포트는 비어 있다 (Lab: restart 18082 reuse=false)", () => {
    expect(
      bindError(
        [sock(LO, 40258, "TIME-WAIT", false)],
        fresh(false),
        { addr: LO, port: 18082 },
        false,
      ),
    ).toBeNull();
  });
  it("TCP 와 UDP 는 같은 포트를 따로 쓴다 (Lab5)", () => {
    expect(
      bindError(
        [sock(LO, 18087, "LISTEN", true)],
        fresh(false, "udp"),
        { addr: LO, port: 18087 },
        false,
      ),
    ).toBeNull();
  });
  it("1024 아래는 권한이 있어야 한다 (Lab: privileged 127.0.0.1:80 Permission denied), 포트 0 은 검사하지 않는다", () => {
    expect(bindError([], fresh(true), { addr: LO, port: 80 }, false)).toBe("EACCES");
    expect(bindError([], fresh(true), { addr: LO, port: 80 }, true)).toBeNull();
    expect(bindError([], fresh(true), { addr: LO, port: 1024 }, false)).toBeNull();
    expect(bindError([], fresh(true), { addr: LO, port: 0 }, false)).toBeNull();
  });
});

describe("CASE-145 문구", () => {
  it("한국어 단계 설명은 모두 니다 로 끝난다", () => {
    for (const sc of SCENARIOS)
      for (const f of portsFrames(sc, "ko")) expect(f.caption).toMatch(/니다\.$/);
  });

  it("두 언어 모두 금지 글리프와 굵게가 없다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const sc of SCENARIOS) {
        expect(SCENARIO_LABELS[locale][sc]).not.toMatch(banned);
        for (const f of portsFrames(sc, locale)) {
          expect(f.caption).not.toMatch(banned);
          expect(f.caption).not.toMatch(/\*\*/);
          expect(stateLine(f.state)).not.toMatch(banned);
        }
      }
    }
  });

  it("영어 단계 설명에 한글이 섞이지 않는다", () => {
    for (const sc of SCENARIOS)
      for (const f of portsFrames(sc, "en")) expect(f.caption).not.toMatch(/[가-힣]/);
  });

  it("문서용 주소만 쓴다 (RFC 5737)", () => {
    for (const sc of SCENARIOS)
      for (const f of portsFrames(sc, "ko"))
        for (const h of f.state.hosts)
          expect(h.addr).toMatch(/^(192\.0\.2|198\.51\.100|203\.0\.113)\./);
  });

  it("프레임은 서로의 상태를 공유하지 않는다", () => {
    const fr = portsFrames("three", "ko");
    fr[0].state.hosts[0].socks.push(sock(ANY, 1, "LISTEN", false));
    expect(fr[1].state.hosts[0].socks).toHaveLength(1);
  });
});
