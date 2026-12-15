// 포트와 소켓 장면의 프레임 생성 (NET-013). 서버 컴퓨터와 클라이언트 컴퓨터의 소켓 표, 곧 ss 한 줄과 같은 정보를 들고,
// socket, bind, listen, accept, connect, close 를 실제 규칙대로 돌려 단계마다 push 한다.
// - bind: 같은 프로토콜, 같은 포트에 주소가 겹치는(같거나 한쪽이 0.0.0.0) 소켓이 있으면 EADDRINUSE.
//   두 소켓이 모두 SO_REUSEADDR 이고 먼저 있던 소켓이 LISTEN 이 아니면 허락한다(socket(7), 실험 Lab, Lab2, Lab3).
//   1024 아래 포트는 권한 없는 프로세스에게 EACCES (ip(7)). 포트 0 은 임시 포트를 고른다.
// - connect, 묶지 않은 UDP 소켓: 그 컴퓨터의 임시 포트 후보 가운데 아직 아무도 쓰지 않는 첫 번호로 자동 bind (ip(7)).
// - 받은 조각: TCP 는 네 값이 모두 맞는 연결 소켓, 없고 SYN 이면 그 포트의 LISTEN 소켓(구체 주소 우선).
//   UDP 는 상대가 맞는 연결된 소켓, 없으면 상대를 정하지 않은 소켓. 둘 다 프로토콜이 같아야 한다.
// - fd 는 프로세스마다 따로, 0, 1, 2 를 뺀 가장 작은 빈 번호(socket(2)).
// 핸드셰이크와 FIN 교환은 한 단계로 줄였다(자세한 것은 TCP 3-way 핸드셰이크 레슨).
// 자바로 치면 SocketTable 은 운영체제 안의 Map<네 값, 소켓>이고, fd 는 프로세스가 그 소켓을 가리키는 번호표다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Proto = "tcp" | "udp";
/** ss 의 상태 이름. "-" 는 아직 아무 상태도 아닌 새 소켓 */
export type SockState =
  "-" | "LISTEN" | "ESTAB" | "FIN-WAIT-2" | "CLOSE-WAIT" | "TIME-WAIT" | "UNCONN";

export interface Endpoint {
  addr: string;
  port: number;
}

export interface Proc {
  name: string;
  pid: number;
  /** 1024 아래 포트에 bind 할 수 있는가 */
  privileged: boolean;
}

export interface Sock {
  /** 장면에서 줄을 이어 그리는 열쇠 */
  id: string;
  proto: Proto;
  state: SockState;
  /** null 이면 아직 bind 하지 않음 */
  local: Endpoint | null;
  /** null 이면 상대를 정하지 않음(ss 의 *:*) */
  peer: Endpoint | null;
  /** 이 소켓을 가진 프로세스의 pid, 없으면 null(TIME-WAIT 처럼 프로세스가 놓은 소켓) */
  pid: number | null;
  /** 프로세스 안의 fd, 없으면 null(accept 큐에서 기다리는 연결, 닫은 뒤의 소켓) */
  fd: number | null;
  reuse: boolean;
  /** accept 큐에서 기다리는 연결이면 그 LISTEN 소켓의 id */
  queuedOn: string | null;
  /** TIME-WAIT 의 남은 초 */
  timer: number | null;
}

export interface Host {
  id: "server" | "h1" | "h2";
  addr: string;
  procs: Proc[];
  socks: Sock[];
  /** 자동 bind 가 차례로 살펴보는 임시 포트 후보 (실제 커널은 범위 안에서 고른다) */
  ephemeral: number[];
}

export type PacketKind = "SYN" | "DATA" | "FIN" | "UDP";

export interface Packet {
  proto: Proto;
  kind: PacketKind;
  src: Endpoint;
  dst: Endpoint;
  /** 받은 컴퓨터 */
  to: Host["id"];
  /** 전해진 소켓 id, 아무 소켓도 받지 않으면 null */
  sock: string | null;
}

export interface Call {
  host: Host["id"];
  pid: number;
  /** 시스템 호출 한 줄, 예: bind(3, 0.0.0.0:8080) */
  text: string;
  /** "3", "0", "EADDRINUSE" 처럼 돌려준 값 */
  result: string;
  ok: boolean;
  /** 자바에서 보이는 예외, 없으면 null */
  java: string | null;
}

export const SCENARIOS = ["three", "inuse", "timewait", "udp"] as const;
export type PortsScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<PortsScenario, string>> = {
  ko: {
    three: "한 포트에 연결 셋",
    inuse: "이미 쓰는 포트",
    timewait: "TIME-WAIT 뒤 다시 켜기",
    udp: "UDP 소켓",
  },
  en: {
    three: "Three connections, one port",
    inuse: "A port already in use",
    timewait: "Restart after TIME-WAIT",
    udp: "UDP sockets",
  },
};

export interface PortsState {
  scenario: PortsScenario;
  hosts: Host[];
  packet: Packet | null;
  call: Call | null;
  /** 이번 단계에 바뀐 것: sock:<id>, call, packet */
  changed: string[];
}

export const ANY = "0.0.0.0";
export const SERVER_ADDR = "198.51.100.20";
export const H1_ADDR = "192.0.2.10";
export const H2_ADDR = "203.0.113.7";

export const fmt = (e: Endpoint | null) => (e ? `${e.addr}:${e.port}` : "*:*");
const same = (a: Endpoint | null, b: Endpoint | null) =>
  !!a && !!b && a.addr === b.addr && a.port === b.port;
/** 받는 쪽 주소 규칙: 소켓 주소가 같거나 0.0.0.0 */
const covers = (local: Endpoint, dst: Endpoint) =>
  local.port === dst.port && (local.addr === dst.addr || local.addr === ANY);

export type Captions = Record<Locale, string>;

/**
 * bind 규칙. 성공하면 null, 실패하면 errno 이름.
 * 같은 프로토콜, 같은 포트에 주소가 겹치는(같거나 어느 한쪽이 0.0.0.0) 소켓이 있으면 EADDRINUSE,
 * 다만 두 소켓이 모두 SO_REUSEADDR 이고 먼저 있던 소켓이 LISTEN 이 아니면 허락한다.
 * 리눅스 커널의 실제 검사는 SO_REUSEPORT, 사용자 id, 장치 묶기까지 보지만 이 레슨은 그 셋을 쓰지 않는다.
 */
export function bindError(
  socks: readonly Sock[],
  k: Sock,
  ep: Endpoint,
  privileged: boolean,
): "EADDRINUSE" | "EACCES" | null {
  if (ep.port !== 0 && ep.port < 1024 && !privileged) return "EACCES";
  for (const o of socks) {
    if (o === k || o.proto !== k.proto || !o.local || o.local.port !== ep.port) continue;
    const overlap = o.local.addr === ep.addr || o.local.addr === ANY || ep.addr === ANY;
    if (!overlap) continue;
    if (k.reuse && o.reuse && o.state !== "LISTEN") continue;
    return "EADDRINUSE";
  }
  return null;
}

class Machine {
  frames: Frame<PortsState>[] = [];
  s: PortsState;
  constructor(
    scenario: PortsScenario,
    hosts: Host[],
    private locale: Locale,
  ) {
    this.s = { scenario, hosts, packet: null, call: null, changed: [] };
  }
  host(id: Host["id"]): Host {
    return this.s.hosts.find((h) => h.id === id)!;
  }
  sock(id: string): Sock {
    for (const h of this.s.hosts) {
      const k = h.socks.find((x) => x.id === id);
      if (k) return k;
    }
    throw new Error(`no socket ${id}`);
  }
  hostOf(id: string): Host {
    return this.s.hosts.find((h) => h.socks.some((x) => x.id === id))!;
  }
  /** 0, 1, 2 를 뺀 가장 작은 빈 fd */
  lowestFd(host: Host, pid: number): number {
    const used = new Set(host.socks.filter((x) => x.pid === pid && x.fd !== null).map((x) => x.fd));
    let fd = 3;
    while (used.has(fd)) fd++;
    return fd;
  }
  push(caption: Captions) {
    this.s.changed = [...new Set(this.s.changed)];
    this.frames.push({ caption: caption[this.locale], state: structuredClone(this.s) });
    this.s = { ...this.s, packet: null, call: null, changed: [] };
  }
  mark(...keys: string[]) {
    this.s.changed.push(...keys);
  }
  setCall(host: Host["id"], pid: number, text: string, result: string, java: string | null = null) {
    const ok = !/^E[A-Z]+$/.test(result);
    this.s.call = { host, pid, text, result, ok, java };
    this.mark("call");
  }

  socket(hostId: Host["id"], pid: number, id: string, proto: Proto, reuse: boolean): Sock {
    const host = this.host(hostId);
    const fd = this.lowestFd(host, pid);
    const k: Sock = {
      id,
      proto,
      state: "-",
      local: null,
      peer: null,
      pid,
      fd,
      reuse,
      queuedOn: null,
      timer: null,
    };
    host.socks.push(k);
    this.mark(`sock:${id}`);
    const type = proto === "tcp" ? "SOCK_STREAM" : "SOCK_DGRAM";
    this.setCall(hostId, pid, `socket(AF_INET, ${type}, 0)`, String(fd));
    return k;
  }

  /** 아직 아무 소켓도 쓰지 않는 첫 임시 포트 후보 */
  pickEphemeral(host: Host, proto: Proto): number {
    const p = host.ephemeral.find(
      (n) => !host.socks.some((x) => x.proto === proto && x.local?.port === n),
    );
    if (p === undefined) throw new Error("no ephemeral port");
    return p;
  }

  bind(id: string, ep: Endpoint): string {
    const host = this.hostOf(id);
    const k = this.sock(id);
    const proc = host.procs.find((p) => p.pid === k.pid)!;
    const err = bindError(host.socks, k, ep, proc.privileged);
    const text = `bind(${k.fd}, ${fmt(ep)})`;
    if (err) {
      const java =
        err === "EACCES"
          ? "BindException: Permission denied"
          : "BindException: Address already in use";
      this.setCall(host.id, k.pid!, text, err, java);
      return err;
    }
    const port = ep.port === 0 ? this.pickEphemeral(host, k.proto) : ep.port;
    k.local = { addr: ep.addr, port };
    if (k.proto === "udp") k.state = "UNCONN";
    this.mark(`sock:${id}`);
    this.setCall(host.id, k.pid!, text, "0");
    return "0";
  }

  listen(id: string, backlog: number) {
    const host = this.hostOf(id);
    const k = this.sock(id);
    k.state = "LISTEN";
    this.mark(`sock:${id}`);
    this.setCall(host.id, k.pid!, `listen(${k.fd}, ${backlog})`, "0");
  }

  setReuse(id: string, on: boolean) {
    const host = this.hostOf(id);
    const k = this.sock(id);
    k.reuse = on;
    this.setCall(host.id, k.pid!, `setsockopt(${k.fd}, SO_REUSEADDR, ${on ? 1 : 0})`, "0");
  }

  /** 받은 조각을 받을 소켓을 찾는다 */
  lookup(host: Host, p: Packet): Sock | null {
    const live = host.socks.filter((x) => x.proto === p.proto && x.local);
    const conn = live.find(
      (x) => x.peer && same(x.local, p.dst) && same(x.peer, p.src) && x.state !== "LISTEN",
    );
    if (conn) return conn;
    if (p.proto === "tcp") {
      if (p.kind !== "SYN") return null;
      const ls = live.filter((x) => x.state === "LISTEN" && covers(x.local!, p.dst));
      return ls.find((x) => x.local!.addr === p.dst.addr) ?? ls[0] ?? null;
    }
    const open = live.filter((x) => !x.peer && covers(x.local!, p.dst));
    return open.find((x) => x.local!.addr === p.dst.addr) ?? open[0] ?? null;
  }

  deliver(kind: PacketKind, proto: Proto, src: Endpoint, dst: Endpoint): Sock | null {
    const to = this.s.hosts.find((h) => h.addr === dst.addr)!;
    const p: Packet = { proto, kind, src, dst, to: to.id, sock: null };
    const k = this.lookup(to, p);
    p.sock = k ? k.id : null;
    this.s.packet = p;
    this.mark("packet");
    return k;
  }

  /** connect: 자동 bind, SYN 이 서버의 LISTEN 소켓에 닿아 핸드셰이크가 끝나고, 새 연결이 accept 큐에 선다 */
  connectTcp(hostId: Host["id"], pid: number, id: string, server: Endpoint): Sock {
    const host = this.host(hostId);
    const k = this.socket(hostId, pid, id, "tcp", false);
    k.local = { addr: host.addr, port: this.pickEphemeral(host, "tcp") };
    k.peer = server;
    const listener = this.deliver("SYN", "tcp", k.local, server);
    if (!listener || listener.state !== "LISTEN") throw new Error("SYN not taken by a listener");
    k.state = "ESTAB";
    const shost = this.hostOf(listener.id);
    shost.socks.push({
      id: `${id}-srv`,
      proto: "tcp",
      state: "ESTAB",
      local: { ...server },
      peer: { ...k.local },
      pid: listener.pid,
      fd: null,
      reuse: listener.reuse,
      queuedOn: listener.id,
      timer: null,
    });
    this.mark(`sock:${id}-srv`);
    this.setCall(hostId, pid, `connect(${k.fd}, ${fmt(server)})`, "0");
    return k;
  }

  accept(listenerId: string): Sock {
    const host = this.hostOf(listenerId);
    const l = this.sock(listenerId);
    const k = host.socks.find((x) => x.queuedOn === listenerId);
    if (!k) throw new Error("accept queue empty");
    k.queuedOn = null;
    k.fd = this.lowestFd(host, l.pid!);
    this.mark(`sock:${k.id}`);
    this.setCall(host.id, l.pid!, `accept(${l.fd})`, String(k.fd));
    return k;
  }

  /** UDP 소켓 하나: 바로 0.0.0.0 과 임시 포트로 bind (자바 DatagramSocket() 과 같음) */
  udpAuto(hostId: Host["id"], pid: number, id: string): Sock {
    const host = this.host(hostId);
    const k = this.socket(hostId, pid, id, "udp", false);
    k.local = { addr: ANY, port: this.pickEphemeral(host, "udp") };
    k.state = "UNCONN";
    this.setCall(hostId, pid, `bind(${k.fd}, ${ANY}:0)`, "0");
    return k;
  }

  udpConnect(id: string, peer: Endpoint) {
    const host = this.hostOf(id);
    const k = this.sock(id);
    // 연결하면 보낼 길에 맞는 구체 주소가 정해진다 (실험 Lab3: 0.0.0.0 -> 127.0.0.1)
    k.local = { addr: host.addr, port: k.local!.port };
    k.peer = peer;
    k.state = "ESTAB";
    this.mark(`sock:${id}`);
    this.setCall(host.id, k.pid!, `connect(${k.fd}, ${fmt(peer)})`, "0");
  }

  removeSock(id: string) {
    const host = this.hostOf(id);
    host.socks = host.socks.filter((x) => x.id !== id);
  }
}

const proc = (name: string, pid: number): Proc => ({ name, pid, privileged: false });
const S8080: Endpoint = { addr: SERVER_ADDR, port: 8080 };

function hostsBase(): Host[] {
  return [
    {
      id: "server",
      addr: SERVER_ADDR,
      procs: [proc("server", 100)],
      socks: [],
      ephemeral: [41035],
    },
    {
      id: "h1",
      addr: H1_ADDR,
      procs: [proc("A", 300), proc("B", 301)],
      socks: [],
      ephemeral: [50000, 50001],
    },
    { id: "h2", addr: H2_ADDR, procs: [proc("C", 400)], socks: [], ephemeral: [50000] },
  ];
}

/** 서버 pid 100 이 0.0.0.0:8080 에서 듣는 상태(자바 ServerSocket 의 리눅스 기본처럼 SO_REUSEADDR 켬) */
function listening(m: Machine) {
  m.socket("server", 100, "L", "tcp", true);
  m.bind("L", { addr: ANY, port: 8080 });
  m.listen("L", 50);
  m.s.changed = [];
  m.s.call = null;
}

function three(m: Machine) {
  m.push({
    ko: "서버 컴퓨터에서 서버 프로그램 pid 100 이 막 시작해 아직 소켓이 없습니다. 클라이언트는 192.0.2.10 의 A, B 와 203.0.113.7 의 C 입니다.",
    en: "The server program, pid 100, has just started on the server host and has no sockets yet. The clients are A and B on 192.0.2.10 and C on 203.0.113.7.",
  });
  m.socket("server", 100, "L", "tcp", true);
  m.push({
    ko: "socket() 이 TCP 소켓을 만들고 fd 3 을 돌려줍니다. 0, 1, 2 는 표준 입출력이 쓰고 있어 비어 있는 가장 작은 번호가 3 입니다. 아직 주소도 포트도 없습니다.",
    en: "socket() creates a TCP socket and returns fd 3. 0, 1 and 2 are taken by standard input and output, so 3 is the lowest free number. The socket has no address or port yet.",
  });
  m.bind("L", { addr: ANY, port: 8080 });
  m.push({
    ko: "bind 로 0.0.0.0:8080 을 붙입니다. 0.0.0.0 은 이 컴퓨터의 모든 주소라는 뜻이라, 어느 주소로 들어온 8080 도 이 소켓의 몫이 됩니다.",
    en: "bind attaches 0.0.0.0:8080. 0.0.0.0 means every address of this host, so port 8080 on any of its addresses belongs to this socket.",
  });
  m.listen("L", 50);
  m.push({
    ko: "listen 으로 LISTEN 상태가 됩니다. 상대를 정하지 않아 *:* 입니다. 자바라면 new ServerSocket(8080) 한 줄이 여기까지 합니다.",
    en: "listen puts it in the LISTEN state. It has no peer, so the peer shows as *:*. In Java, the single line new ServerSocket(8080) gets this far.",
  });
  m.connectTcp("h1", 300, "A", S8080);
  m.push({
    ko: "A 가 connect 하면 운영체제가 빈 임시 포트 50000 을 붙이고 SYN 을 보냅니다. 맞는 연결이 없으니 듣는 소켓 fd 3 이 받고, 맺어진 연결은 fd 없이 accept 큐에 섭니다.",
    en: "When A calls connect, its OS attaches the free ephemeral port 50000 and sends a SYN. No connection matches, so listening socket fd 3 takes it, and the connection waits in the accept queue without an fd.",
  });
  m.accept("L");
  m.push({
    ko: "accept 가 큐의 연결을 꺼내 새 fd 4 를 돌려주고, fd 3 은 그대로 LISTEN 입니다. 새 소켓의 로컬 주소는 0.0.0.0 이 아니라 A 가 찾아온 198.51.100.20 입니다.",
    en: "accept takes the connection off the queue and returns a new fd 4, while fd 3 stays in LISTEN. The new socket's local address is not 0.0.0.0 but 198.51.100.20, where A connected.",
  });
  m.connectTcp("h1", 301, "B", S8080);
  m.push({
    ko: "같은 컴퓨터의 B 도 접속합니다. B 는 다른 프로세스라 fd 번호가 따로 세어져 또 3 입니다. 임시 포트 50000 은 A 가 쓰고 있어 50001 이 붙습니다.",
    en: "B on the same host connects too. B is a different process with its own fd numbering, so it also gets fd 3. Ephemeral port 50000 is taken by A, so B gets 50001.",
  });
  m.accept("L");
  m.push({
    ko: "accept 가 fd 5 를 돌려줍니다. 서버 쪽 연결 소켓 둘은 로컬이 198.51.100.20:8080 으로 같고 상대 포트만 다릅니다.",
    en: "accept returns fd 5. The two connected sockets on the server share the local 198.51.100.20:8080 and differ only in the peer port.",
  });
  m.connectTcp("h2", 400, "C", S8080);
  m.accept("L");
  m.push({
    ko: "다른 컴퓨터의 C 도 접속하고 accept 가 fd 6 을 돌려줍니다. C 의 포트 50000 은 A 와 같은 번호지만 상대 주소가 달라 네 값이 다릅니다.",
    en: "C on another host connects as well, and accept returns fd 6. C's port 50000 is the same number as A's, but the peer address differs, so the four values differ.",
  });
  m.deliver("DATA", "tcp", { addr: H1_ADDR, port: 50001 }, S8080);
  m.push({
    ko: "B 의 데이터 조각은 출발과 도착의 주소와 포트, 네 값이 맞는 fd 5 로 갑니다. A 와는 출발 포트가, C 와는 출발 주소가 다릅니다. 듣는 소켓은 새 연결의 SYN 만 받습니다.",
    en: "B's segment goes to fd 5, whose four values (source and destination address and port) match. It differs from A in source port and from C in source address. The listening socket only takes SYNs.",
  });
  m.deliver("DATA", "tcp", { addr: H2_ADDR, port: 50000 }, S8080);
  m.push({
    ko: "C 의 조각은 출발 포트가 A 와 같은 50000 이어도 출발 주소 203.0.113.7 이 달라 fd 6 으로 갑니다. 8080 하나에 소켓이 넷이고, 그 가운데 셋이 연결입니다.",
    en: "C's segment has the same source port 50000 as A, but its source address 203.0.113.7 differs, so it goes to fd 6. Port 8080 now has four sockets, three of them connections.",
  });
}

function inuse(m: Machine) {
  listening(m);
  m.host("server").procs.push(proc("server2", 200));
  m.push({
    ko: "서버 pid 100 이 0.0.0.0:8080 에서 듣고 있습니다. 같은 컴퓨터에서 두 번째 서버 프로그램 pid 200 을 띄웁니다.",
    en: "Server pid 100 is listening on 0.0.0.0:8080. A second server program (pid 200) starts on the same host.",
  });
  m.socket("server", 200, "X", "tcp", true);
  m.push({
    ko: "pid 200 의 socket() 도 fd 3 을 받습니다. fd 는 프로세스마다 따로 세는 번호라 pid 100 의 fd 3 과 부딪치지 않습니다.",
    en: "socket() in pid 200 also gets fd 3. fds are numbered per process, so this does not clash with fd 3 in pid 100.",
  });
  m.bind("X", { addr: ANY, port: 8080 });
  m.push({
    ko: "0.0.0.0:8080 에 bind 하면 EADDRINUSE 입니다. 자바에서는 BindException: Address already in use 가 납니다. 소켓은 주소 없이 남습니다.",
    en: "bind to 0.0.0.0:8080 fails with EADDRINUSE. In Java this is BindException: Address already in use. The socket stays without an address.",
  });
  m.bind("X", S8080);
  m.push({
    ko: "구체 주소 198.51.100.20:8080 도 안 됩니다. 듣는 소켓이 0.0.0.0 에 묶여 있으면 그 포트는 어느 로컬 주소로도 bind 할 수 없습니다.",
    en: "The specific address 198.51.100.20:8080 is refused too. While a listening socket is bound to 0.0.0.0 on that port, no local address can be bound to it.",
  });
  m.bind("X", { addr: ANY, port: 80 });
  m.push({
    ko: "1024 아래인 80 은 권한이 있는 프로세스만 bind 할 수 있어 EACCES, 자바에서는 BindException: Permission denied 입니다.",
    en: "Port 80 is below 1024, so only a privileged process may bind it: EACCES, or BindException: Permission denied in Java.",
  });
  m.bind("X", { addr: ANY, port: 0 });
  m.push({
    ko: "포트 0 을 주면 운영체제가 빈 임시 포트를 골라 줍니다. 여기서는 41035 입니다. 자바라면 new ServerSocket(0) 뒤에 getLocalPort() 로 번호를 알아냅니다.",
    en: "Port 0 asks the operating system to pick a free ephemeral port, here 41035. In Java, new ServerSocket(0) followed by getLocalPort() tells you the number.",
  });
  m.listen("X", 50);
  m.push({
    ko: "이제 LISTEN 소켓이 둘입니다. 같은 프로토콜에서 포트가 다르니 서로 막지 않습니다.",
    en: "There are now two listening sockets. Same protocol, different ports, so neither blocks the other.",
  });
}

function timewait(m: Machine) {
  listening(m);
  m.connectTcp("h1", 300, "A", S8080);
  m.accept("L");
  m.s.changed = [];
  m.s.call = null;
  m.s.packet = null;
  m.push({
    ko: "서버가 0.0.0.0:8080 에서 듣고 A 와의 연결이 fd 4 입니다. 리눅스의 자바 ServerSocket 처럼 SO_REUSEADDR 를 켜고 열었고, accept 한 소켓도 이 값을 물려받습니다.",
    en: "The server listens on 0.0.0.0:8080, and its connection with A is fd 4. Like a Java ServerSocket on Linux, it opened with SO_REUSEADDR on, and the accepted socket inherits it.",
  });
  // 서버가 먼저 닫는다: FIN 이 A 에 닿고 A 가 확인해 서버 쪽은 FIN-WAIT-2, A 는 CLOSE-WAIT
  const srv = m.sock("A-srv");
  const a = m.sock("A");
  m.deliver("FIN", "tcp", srv.local!, srv.peer!);
  m.setCall("server", 100, `close(${srv.fd})`, "0");
  srv.fd = null;
  srv.pid = null;
  srv.state = "FIN-WAIT-2";
  a.state = "CLOSE-WAIT";
  m.mark("sock:A-srv", "sock:A");
  m.push({
    ko: "서버가 먼저 close(4) 합니다. fd 4 는 프로세스에서 사라지지만 소켓은 커널에 남아 FIN 을 보내고, A 가 확인하면 FIN-WAIT-2 가 됩니다. A 쪽은 CLOSE-WAIT 입니다.",
    en: "The server calls close(4) first. fd 4 disappears from the process, but the socket stays in the kernel, sends a FIN and moves to FIN-WAIT-2 when A acknowledges. A's side is in CLOSE-WAIT.",
  });
  m.deliver("FIN", "tcp", a.local!, a.peer!);
  m.setCall("h1", 300, `close(${a.fd})`, "0");
  m.removeSock("A");
  srv.state = "TIME-WAIT";
  srv.timer = 60;
  m.mark("sock:A-srv");
  m.push({
    ko: "A 도 닫습니다. A 의 FIN 을 받은 서버 쪽 소켓이 마지막 ACK 를 보내고 TIME-WAIT 에 들어갑니다. 먼저 닫은 쪽이 TIME-WAIT 를 맡고, 리눅스는 60초를 기다립니다.",
    en: "A closes too. The server-side socket gets A's FIN, sends the last ACK and enters TIME-WAIT. The side that closed first keeps TIME-WAIT, and Linux waits 60 seconds.",
  });
  m.setCall("server", 100, "close(3)", "0");
  m.removeSock("L");
  m.host("server").procs = [];
  srv.timer = 58;
  m.push({
    ko: "서버 프로그램을 다시 켜려고 끝냅니다. 듣는 소켓이 닫혀 LISTEN 줄이 사라집니다. 198.51.100.20:8080 의 TIME-WAIT 줄은 어느 프로세스의 것도 아닌 채 남습니다.",
    en: "The server program exits to be restarted. The listening socket closes and its LISTEN line disappears. The TIME-WAIT line on 198.51.100.20:8080 stays, owned by no process.",
  });
  m.host("server").procs.push(proc("server", 101));
  m.socket("server", 101, "N1", "tcp", true);
  m.setReuse("N1", false);
  srv.timer = 57;
  m.push({
    ko: "새 서버 프로세스 pid 101 이 fd 3 을 받고 이번에는 SO_REUSEADDR 를 끕니다. 자바라면 bind 전에 setReuseAddress(false) 를 부른 것입니다.",
    en: "The new server process (pid 101) gets fd 3 from socket() and this time turns SO_REUSEADDR off. In Java this is setReuseAddress(false) before bind.",
  });
  m.bind("N1", { addr: ANY, port: 8080 });
  m.push({
    ko: "0.0.0.0:8080 에 bind 하면 EADDRINUSE 입니다. 듣는 소켓은 없지만 TIME-WAIT 소켓이 아직 8080 을 쥐고 있습니다.",
    en: "bind to 0.0.0.0:8080 fails with EADDRINUSE. Nothing is listening, but the TIME-WAIT socket still holds port 8080.",
  });
  m.setCall("server", 101, "close(3)", "0");
  m.removeSock("N1");
  m.socket("server", 101, "N2", "tcp", true);
  m.setReuse("N2", true);
  srv.timer = 56;
  m.push({
    ko: "그 소켓을 닫고 다시 만든 소켓, 또 fd 3 에 SO_REUSEADDR 를 켭니다. 리눅스에서 실험해 보니 자바 ServerSocket 은 아무것도 하지 않아도 이 값이 켜져 있었습니다.",
    en: "That socket is closed, and the new one (fd 3 again) has SO_REUSEADDR turned on. In an experiment on Linux, a Java ServerSocket had this on without being asked.",
  });
  m.bind("N2", { addr: ANY, port: 8080 });
  m.push({
    ko: "이번에는 bind 가 됩니다. 남은 소켓이 LISTEN 이 아닌 TIME-WAIT 이고, 두 소켓이 모두 SO_REUSEADDR 를 켰기 때문입니다.",
    en: "This time bind succeeds. The leftover socket is in TIME-WAIT, not LISTEN, and both sockets have SO_REUSEADDR on.",
  });
  m.listen("N2", 50);
  srv.timer = 55;
  m.push({
    ko: "새 서버가 다시 8080 에서 듣습니다. 옛 연결의 TIME-WAIT 줄은 시간이 다 될 때까지 옆에 남습니다.",
    en: "The new server listens on 8080 again. The old connection's TIME-WAIT line stays beside it until its time runs out.",
  });
  m.removeSock("A-srv");
  m.mark("sock:A-srv");
  m.push({
    ko: "TIME-WAIT 에 들어간 지 60초가 지나 그 줄이 사라집니다. 이만큼 기다렸다면 SO_REUSEADDR 없이도 8080 을 bind 할 수 있었습니다.",
    en: "60 seconds after entering TIME-WAIT, that line disappears. Had the server waited this long, it could have bound 8080 even without SO_REUSEADDR.",
  });
}

function udp(m: Machine) {
  listening(m);
  m.push({
    ko: "서버 pid 100 이 TCP 0.0.0.0:8080 에서 듣고 있습니다. 같은 프로그램이 UDP 소켓도 하나 엽니다.",
    en: "Server pid 100 is listening on TCP 0.0.0.0:8080. The same program opens a UDP socket too.",
  });
  m.socket("server", 100, "U", "udp", false);
  m.bind("U", { addr: ANY, port: 8080 });
  m.push({
    ko: "UDP 소켓 fd 4 를 0.0.0.0:8080 에 bind 합니다. TCP 와 UDP 는 포트 번호를 따로 쓰므로 8080 이 겹쳐도 됩니다. 연결 없는 UDP 소켓은 ss 에서 UNCONN 입니다.",
    en: "UDP socket fd 4 is bound to 0.0.0.0:8080. TCP and UDP keep separate port numbers, so 8080 is fine. An unconnected UDP socket shows as UNCONN in ss.",
  });
  m.udpAuto("h1", 300, "A");
  m.push({
    ko: "A 가 자바의 new DatagramSocket() 처럼 UDP 소켓을 만들면 곧바로 0.0.0.0 과 임시 포트 50000 에 묶입니다. listen 도 connect 도 없습니다.",
    en: "When A creates a UDP socket, like Java's new DatagramSocket(), it is bound at once to 0.0.0.0 and ephemeral port 50000. There is no listen and no connect.",
  });
  m.deliver("UDP", "udp", { addr: H1_ADDR, port: 50000 }, S8080);
  m.setCall("h1", 300, `sendto(3, ${fmt(S8080)})`, "4");
  m.push({
    ko: "A 의 데이터그램은 UDP 라서 TCP 의 듣는 소켓이 아니라 UDP 8080 의 fd 4 가 받습니다. receive 는 보낸 쪽 192.0.2.10:50000 도 함께 알려 줍니다.",
    en: "A's datagram is UDP, so fd 4 on UDP 8080 receives it, not the TCP listening socket. receive also reports the sender, 192.0.2.10:50000.",
  });
  m.udpAuto("h2", 400, "C");
  m.deliver("UDP", "udp", { addr: H2_ADDR, port: 50000 }, S8080);
  m.setCall("h2", 400, `sendto(3, ${fmt(S8080)})`, "4");
  m.push({
    ko: "C 도 임시 포트 50000 의 UDP 소켓으로 보내고, 같은 fd 4 로 들어옵니다. UDP 에는 accept 가 없어 상대마다 소켓이 생기지 않고 소켓 하나가 모두 받습니다.",
    en: "C also sends from a UDP socket on ephemeral port 50000, and it arrives on the same fd 4. UDP has no accept, so no socket is made per peer; one socket receives from all of them.",
  });
  m.deliver("UDP", "udp", S8080, { addr: H2_ADDR, port: 50000 });
  m.setCall("server", 100, `sendto(4, ${H2_ADDR}:50000)`, "4");
  m.push({
    ko: "서버는 받은 데이터그램에 적힌 주소로 답을 보냅니다. 같은 fd 4 가 이번에는 보내는 쪽이고, C 의 소켓이 받습니다.",
    en: "The server replies to the address carried by the datagram it received. The same fd 4 is now the sender, and C's socket receives the reply.",
  });
  m.udpAuto("h1", 301, "B");
  m.udpConnect("B", S8080);
  m.push({
    ko: "B 는 UDP 소켓을 만들고 connect 합니다. 아무것도 오가지 않고 기본 상대와 로컬 주소 192.0.2.10 만 정해지며, ss 는 이 소켓을 ESTAB 으로 보여 줍니다.",
    en: "B creates a UDP socket and calls connect. Nothing is exchanged; only the default peer and the local address 192.0.2.10 are set, and ss shows the socket as ESTAB.",
  });
  m.deliver("UDP", "udp", { addr: H2_ADDR, port: 50000 }, { addr: H1_ADDR, port: 50001 });
  m.setCall("h2", 400, `sendto(3, ${H1_ADDR}:50001)`, "4");
  m.push({
    ko: "C 가 B 의 포트 50001 로 데이터그램을 보냅니다. B 의 소켓은 198.51.100.20:8080 에서 오는 것만 받으므로 이 데이터그램은 B 에게 전해지지 않습니다.",
    en: "C sends a datagram to B's port 50001. B's socket only receives from 198.51.100.20:8080, so this datagram is not delivered to B.",
  });
}

const RUN: Record<PortsScenario, (m: Machine) => void> = { three, inuse, timewait, udp };

export function portsFrames(scenario: PortsScenario, locale: Locale): Frame<PortsState>[] {
  const m = new Machine(scenario, hostsBase(), locale);
  RUN[scenario](m);
  return m.frames;
}

/** 소켓 한 줄: pid/fd, 프로토콜, 상태, 로컬, 상대 (ss 한 줄과 같은 정보) */
export function sockToken(k: Sock): string {
  const owner = k.pid === null ? "-" : `${k.pid}/${k.fd ?? "q"}`;
  const extra = `${k.reuse ? " r" : ""}${k.timer !== null ? ` tw${k.timer}` : ""}`;
  return `${owner} ${k.proto} ${k.state} ${k.local ? fmt(k.local) : "-"} ${fmt(k.peer)}${extra}`;
}

/** 조각을 받은 소켓을 pid/fd 로 (accept 큐의 연결은 q, 프로세스가 놓은 소켓은 상태 이름, 아무도 받지 않으면 drop) */
export function packetTarget(s: PortsState): string {
  const id = s.packet?.sock;
  if (!id) return "drop";
  for (const h of s.hosts) {
    const k = h.socks.find((x) => x.id === id);
    if (k) return k.pid === null ? k.state : `${k.pid}/${k.fd ?? "q"}`;
  }
  return "gone";
}

/** 장면 그림의 aria-label */
export function stateLine(s: PortsState): string {
  const hosts = s.hosts
    .filter((h) => h.socks.length)
    .map((h) => `${h.addr}[${h.socks.map(sockToken).join(", ")}]`)
    .join(" ");
  const pkt = s.packet
    ? `; ${s.packet.proto} ${s.packet.kind} ${fmt(s.packet.src)}>${fmt(s.packet.dst)} -> ${packetTarget(s)}`
    : "";
  const call = s.call ? `; ${s.call.pid}: ${s.call.text} = ${s.call.result}` : "";
  return `${hosts || "no sockets"}${pkt}${call}`;
}
