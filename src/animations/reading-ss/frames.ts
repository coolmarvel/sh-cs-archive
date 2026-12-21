// ss 와 netstat 읽기 (NET-013). 위는 ss 의 한 줄, 아래는 그 줄이 말하는 소켓이다. 숫자는 리눅스 6.18 에서
// C 로 짠 서버 하나(pid 28)를 시간표대로 움직이며 ss -tanp 로 잰 값 그대로다: accept 전 LISTEN Recv-Q 1,
// 읽기 전 HELLO 로 Recv-Q 5, iptables 로 ACK 를 버린 동안 WORLD 로 Send-Q 5, 먼저 닫은 뒤 프로세스 없는 TIME-WAIT.
// Recv-Q 와 Send-Q 는 맺은 연결과 듣는 소켓에서 뜻이 다르다(tcp_diag).
// 자바로 치면 toString() 이 찍은 필드를 객체의 실제 값과 견주어 읽는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const COLUMNS = ["State", "Recv-Q", "Send-Q", "Local", "Peer", "Process"] as const;
export type Column = (typeof COLUMNS)[number];
export const SERVER = "198.51.100.20:8080";
export const CLIENT = "192.0.2.10:50000";
/** 실험의 서버가 listen(fd, 50) 으로 넘긴 backlog. somaxconn(기본 4096)보다 작아 그대로 보인다 */
export const BACKLOG = 50;
/** 실험에서 ss -tanp 가 users:(("server",pid=28,fd=4)) 로 보인 서버의 프로세스 번호 */
export const PID = 28;

export interface SocketView {
  state: "ESTAB" | "LISTEN" | "TIME-WAIT";
  /** 프로그램이 아직 안 읽은 데이터 */
  unread: string;
  /** 보냈지만 ACK 를 못 받은 데이터 */
  unacked: string;
  /** accept 를 기다리는 연결 수 */
  waiting: number;
  program: string | null;
}

/** 소켓을 ss 의 한 줄로. LISTEN 이면 두 큐의 뜻이 바뀐다 */
export function row(s: SocketView): Record<Column, string> {
  const listen = s.state === "LISTEN";
  return {
    State: s.state,
    "Recv-Q": String(listen ? s.waiting : s.unread.length),
    "Send-Q": String(listen ? BACKLOG : s.unacked.length),
    Local: listen ? "0.0.0.0:8080" : SERVER,
    Peer: listen ? "0.0.0.0:*" : CLIENT,
    Process: s.program ?? "",
  };
}

export interface ReadingSsState {
  socket: SocketView | null;
  look: readonly Column[];
  /** 움직이는 것 */
  move: "in" | "read" | "out" | "ack" | "connect" | "accept" | null;
}

export function describe(s: ReadingSsState): string {
  return s.socket
    ? COLUMNS.map((c) => `${c} ${row(s.socket!)[c] || "empty"}`).join(" | ")
    : "no line";
}

export function scenarios(locale: Locale): Scenario<ReadingSsState>[] {
  const ko = locale === "ko";
  const tape = (first: SocketView) => {
    const frames: Frame<ReadingSsState>[] = [];
    let socket: SocketView | null = first;
    return {
      frames,
      push(
        look: readonly Column[],
        change: Partial<SocketView> | null,
        move: ReadingSsState["move"],
        k: string,
        e: string,
      ) {
        socket = change === null || socket === null ? null : { ...socket, ...change };
        frames.push({ state: { socket, look, move }, caption: ko ? k : e });
      },
    };
  };
  const base: SocketView = {
    state: "ESTAB",
    unread: "",
    unacked: "",
    waiting: 0,
    program: `server ${PID}`,
  };

  const est = tape(base);
  est.push(
    [],
    {},
    null,
    "위가 ss 의 한 줄, 아래가 그 줄이 말하는 소켓입니다. 맺어진 연결 하나입니다.",
    "On top is one line of ss, below is the socket it describes: one open connection.",
  );
  est.push(
    ["State"],
    {},
    null,
    "State 는 지금 상태입니다. ESTAB 은 맺어진 연결이라는 뜻입니다.",
    "State is what the socket is doing now. ESTAB means an established connection.",
  );
  est.push(
    ["Local", "Peer"],
    {},
    null,
    "Local 은 이 컴퓨터 쪽, Peer 는 상대 쪽의 주소와 포트입니다.",
    "Local is the address and port on this computer, Peer those on the other side.",
  );
  est.push(
    ["Process"],
    {},
    null,
    `Process 는 소켓을 쓰는 프로그램입니다. server 이고 프로세스 번호가 ${PID} 입니다.`,
    `Process is the program using the socket: server, with process number ${PID}.`,
  );
  est.push(
    ["Recv-Q"],
    { unread: "HELLO" },
    "in",
    "HELLO 가 왔는데 프로그램이 아직 안 읽었습니다. Recv-Q 가 5바이트가 됩니다.",
    "HELLO has arrived, but the program has not read it yet. Recv-Q becomes 5 bytes.",
  );
  est.push(
    ["Recv-Q"],
    { unread: "" },
    "read",
    "프로그램이 읽으면 0 으로 돌아옵니다. 계속 크면 프로그램이 못 따라가는 것입니다.",
    "Once the program reads it, back to 0. If it stays high, the program is not keeping up.",
  );
  est.push(
    ["Send-Q"],
    { unacked: "WORLD" },
    "out",
    "WORLD 를 보냈지만 받았다는 답이 아직 없습니다. Send-Q 가 5바이트입니다.",
    "WORLD was sent, but the other side has not confirmed it yet. Send-Q is 5 bytes.",
  );
  est.push(
    ["Send-Q"],
    { unacked: "" },
    "ack",
    "확인 ACK 가 오면 0 입니다. 계속 크면 길이 막혔거나 상대가 안 읽는 것입니다.",
    "When the ACK comes it is 0. If it stays high, the path is blocked or the peer is not reading.",
  );

  const lis = tape({ ...base, state: "LISTEN" });
  lis.push(
    ["State", "Peer"],
    {},
    null,
    "듣는 소켓의 줄입니다. 상대가 아직 없어 Peer 가 0.0.0.0:* 입니다.",
    "The line of a listening socket. It has no peer yet, so Peer is 0.0.0.0:*.",
  );
  lis.push(
    ["Local"],
    {},
    null,
    "Local 이 0.0.0.0:8080 이면 이 컴퓨터의 모든 주소에서 듣는다는 뜻입니다.",
    "Local 0.0.0.0:8080 means it listens on every address of this computer.",
  );
  lis.push(
    ["Send-Q"],
    {},
    null,
    `듣는 소켓의 Send-Q 는 바이트가 아닙니다. listen() 에 넘긴 줄의 크기, ${BACKLOG} 입니다.`,
    `For a listening socket, Send-Q is not bytes but the size of the line given to listen(): ${BACKLOG}.`,
  );
  lis.push(
    ["Recv-Q"],
    { waiting: 1 },
    "connect",
    "손님이 연결했지만 accept() 전입니다. Recv-Q 는 기다리는 연결 수라 1 입니다.",
    "A guest has connected, before accept(). Recv-Q counts the waiting connections: 1.",
  );
  lis.push(
    ["Recv-Q"],
    { waiting: 0 },
    "accept",
    "accept() 하면 0 으로 돌아옵니다. 계속 쌓이면 프로그램이 못 받아 주는 것입니다.",
    "After accept() it is 0 again. If it keeps growing, the program is not accepting fast enough.",
  );

  const wait = tape({ ...base, state: "TIME-WAIT", program: null });
  wait.push(
    ["State"],
    {},
    null,
    "이 컴퓨터가 먼저 닫은 연결입니다. 상태가 TIME-WAIT 로 바뀌었습니다.",
    "A connection this computer closed first. Its state is now TIME-WAIT.",
  );
  wait.push(
    ["Process"],
    {},
    null,
    "Process 칸이 비었습니다. 프로그램은 이미 손을 뗐고 커널만 기억합니다.",
    "Process is empty. The program has let go of it, and only the kernel remembers.",
  );
  wait.push(
    ["Local", "Peer"],
    {},
    null,
    "주소와 포트는 그대로 잡혀 있습니다. 찾아서 끌 프로그램은 없습니다.",
    "The addresses and ports are still held. There is no program to find and stop.",
  );
  wait.push(
    [],
    null,
    null,
    "리눅스에서는 60초가 지나면 소켓도, ss 의 줄도 저절로 사라집니다.",
    "On Linux, after 60 seconds both the socket and its line disappear on their own.",
  );

  return [
    { label: ko ? "맺은 연결" : "Connection", frames: est.frames },
    { label: ko ? "듣는 소켓" : "Listening", frames: lis.frames },
    { label: "TIME-WAIT", frames: wait.frames },
  ];
}
