// 전송 계층 (NET-003): IP 주소는 컴퓨터까지, 도착 포트는 그 안의 프로그램까지 데려다 준다.
// 커널이 하는 일은 Map 찾기 하나로 본다: "TCP 9000" -> 채팅 서버. 자바로 치면 HashMap<Port, Program> 이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const MACHINE_IP = "198.51.100.20";

export type Proto = "TCP" | "UDP";
export type ProgramId = "chat" | "web" | "dns";
export const PROGRAMS: readonly { id: ProgramId; proto: Proto; port: number }[] = [
  { id: "chat", proto: "TCP", port: 9000 },
  { id: "web", proto: "TCP", port: 443 },
  { id: "dns", proto: "UDP", port: 53 },
];

/** 프로그램이 잡고 기다리는 번호표. 같은 번호라도 프로토콜이 다르면 다른 줄이다 */
const waiting = new Map(PROGRAMS.map((p) => [`${p.proto} ${p.port}`, p.id]));
export const programFor = (proto: Proto, port: number) => waiting.get(`${proto} ${port}`);

export interface TransportState {
  packet: {
    /** 몇 번째 패킷인가 */
    n: number;
    proto: Proto;
    port: number;
    /** 컴퓨터 문 앞, 전송 계층 */
    at: "door" | "desk";
  } | null;
  /** 누구의 것인지 아직 모른다 */
  ask: boolean;
  /** 포트를 읽어 찾은 프로그램 */
  found: ProgramId | null;
  /** 데이터를 받은 프로그램. 마지막이 이번 단계에 받은 쪽이다 */
  got: readonly ProgramId[];
  /** 세 포트 번호가 어디서 온 수인지 말하는 중 */
  known: boolean;
  /** 이야기를 모으는 마지막 단계 */
  done: boolean;
}

export function describe(s: TransportState): string {
  return [
    s.packet
      ? `packet ${s.packet.n} at ${s.packet.at}, ${s.packet.proto} port ${s.packet.port}`
      : "no packet",
    ...(s.ask ? ["whose?"] : []),
    ...(s.found ? [`port belongs to ${s.found}`] : []),
    ...(s.known ? ["443 and 53 are standard ports, 9000 is an example"] : []),
    `delivered: ${s.got.join(", ") || "none"}`,
    ...(s.done ? ["same address, three ports, three programs"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TransportState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<TransportState>[] = [];
  let s: TransportState = {
    packet: null,
    ask: false,
    found: null,
    got: [],
    known: false,
    done: false,
  };
  const push = (next: Partial<TransportState>, ko: string, en: string) => {
    s = { ...s, ask: false, found: null, known: false, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const packet = (n: number, proto: Proto, port: number) => ({
    door: { packet: { n, proto, port, at: "door" as const } },
    ask: { packet: { n, proto, port, at: "desk" as const }, ask: true },
    read: {
      packet: { n, proto, port, at: "desk" as const },
      found: programFor(proto, port) ?? null,
    },
    give: () => ({ packet: null, got: [...s.got, programFor(proto, port)!] }),
  });

  push(
    {},
    "컴퓨터 한 대에서 프로그램 셋이 포트 번호를 하나씩 잡고 기다립니다.",
    "On one computer, three programs wait, each holding a port number.",
  );
  push(
    { known: true },
    "웹의 443과 DNS 의 53은 표준이 정한 번호이고, 9000은 예시입니다.",
    "443 for the web and 53 for DNS are set by standards. 9000 is just an example.",
  );
  const first = packet(1, "TCP", 9000);
  push(
    first.door,
    "인터넷에서 패킷이 왔습니다. 필요한 칸만 그리면 도착 주소, 도착 포트, 데이터입니다.",
    "A packet comes in from the internet. Shown: only its address, its port and its data.",
  );
  push(
    first.ask,
    "예시 주소 198.51.100.20 덕분에 이 컴퓨터까지 왔습니다. 셋 중 누구의 것일까요?",
    "The example address 198.51.100.20 got it to this computer. But which program is it for?",
  );
  push(
    first.read,
    "그래서 전송 계층이 도착 포트를 읽습니다. 9000은 채팅 서버의 번호입니다.",
    "So the transport layer reads the destination port. 9000 belongs to the chat server.",
  );
  push(
    first.give(),
    "포트도 할 일을 마쳤습니다. 헤더를 떼고 데이터만 채팅 서버에게 넘깁니다.",
    "The port has done its job too. Only the data goes on to the chat server.",
  );
  const second = packet(2, "TCP", 443);
  push(
    second.read,
    "같은 주소로 또 왔습니다. 이번 포트는 443, 웹 서버의 번호입니다.",
    "Another one for the same address. This port is 443, the web server's.",
  );
  push(
    second.give(),
    "주소는 같아도 포트가 달라 다른 프로그램이 받습니다.",
    "Same address, different port, so a different program gets it.",
  );
  const third = packet(3, "UDP", 53);
  push(
    third.read,
    "보라색은 UDP 로 온 것입니다. 포트는 TCP 와 똑같은 자리에 있습니다.",
    "Violet means it came over UDP. The port sits in the very same place as in TCP.",
  );
  push(
    third.give(),
    "53번에서 기다리던 DNS 서버가 데이터를 받습니다.",
    "The DNS server, waiting on port 53, gets the data.",
  );
  push(
    { done: true },
    "주소는 셋 다 같았습니다. 주소는 컴퓨터를, 포트는 프로그램을 찾아 줍니다.",
    "All three had the same address. The address finds the computer, the port the program.",
  );
  return [{ label: say("포트로 찾기", "By port"), frames }];
}
