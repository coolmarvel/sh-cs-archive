// 듣는 소켓과 연결 소켓 (NET-013). 듣는 소켓은 손님을 맞는 접수 창구이고, accept 가 손님마다 상담 창구, 곧 연결 소켓을 만든다.
// 자바로 치면 listener 는 ServerSocket, sockets 의 값은 accept() 가 돌려주는 Socket 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const PORT = 8080;
export const GUESTS = ["A", "B", "C"] as const;
export type Guest = (typeof GUESTS)[number];

/** 서버 프로세스: 듣는 소켓 하나와 손님마다의 연결 소켓. fd 는 비어 있는 가장 작은 번호 */
export class Server {
  readonly listener = 3;
  private queue: Guest[] = [];
  readonly sockets = new Map<Guest, number>();
  connect(guest: Guest) {
    this.queue.push(guest);
  }
  accept(): Guest {
    const guest = this.queue.shift();
    if (!guest) throw new Error("기다리는 연결이 없다");
    const used = new Set([this.listener, ...this.sockets.values()]);
    let fd = 3;
    while (used.has(fd)) fd++;
    this.sockets.set(guest, fd);
    return guest;
  }
  close(guest: Guest) {
    this.sockets.delete(guest);
  }
}

export interface ListeningSocketState {
  /** 나타난 손님들 */
  guests: readonly Guest[];
  /** 듣는 소켓 앞에 있는 손님 */
  atDesk: Guest | null;
  sockets: readonly { guest: Guest; fd: number }[];
  /** 이 단계에서 보는 것 */
  now: Guest | "desk" | "accept" | "ports" | "fds" | null;
  data: Guest | null;
  gone: readonly Guest[];
}

export function describe(s: ListeningSocketState): string {
  return [
    `listening socket fd 3 :${PORT}`,
    ...s.sockets.map((k) => `socket fd ${k.fd} :${PORT} for ${k.guest}`),
    ...(s.atDesk ? [`${s.atDesk} at the listening socket`] : []),
    ...(s.data ? [`data from ${s.data} goes to its own socket`] : []),
    ...(s.gone.length ? [`${s.gone.join(",")} closed`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ListeningSocketState>[] {
  const frames: Frame<ListeningSocketState>[] = [];
  const server = new Server();
  const guests: Guest[] = [];
  const gone: Guest[] = [];
  const push = (
    next: Partial<Pick<ListeningSocketState, "atDesk" | "now" | "data">>,
    ko: string,
    en: string,
  ) =>
    frames.push({
      state: {
        guests: [...guests],
        atDesk: null,
        sockets: [...server.sockets].map(([guest, fd]) => ({ guest, fd })),
        now: null,
        data: null,
        gone: [...gone],
        ...next,
      },
      caption: locale === "ko" ? ko : en,
    });
  const arrive = (guest: Guest) => {
    guests.push(guest);
    server.connect(guest);
  };

  push(
    { now: "desk" },
    "서버 프로그램이 8080번에 듣는 소켓을 열었습니다. 손님을 맞기만 하는 창구입니다.",
    "The server program has opened a listening socket on port 8080, a desk that only greets guests.",
  );
  arrive("A");
  push(
    { atDesk: "A", now: "desk" },
    "손님 A 가 연결합니다. 맞는 것은 듣는 소켓입니다.",
    "Guest A connects. It is the listening socket that receives A.",
  );
  server.accept();
  push(
    { now: "accept" },
    "서버가 accept() 를 부르면 A 만 맡을 연결 소켓이 새로 생깁니다.",
    "The server calls accept(), and a new connected socket appears, just for A.",
  );
  arrive("B");
  push(
    { atDesk: "B", now: "desk" },
    "듣는 소켓은 그대로 남아 있습니다. 바로 다음 손님 B 를 맞습니다.",
    "The listening socket is unchanged, and receives the next guest, B, right away.",
  );
  server.accept();
  push(
    { now: "accept" },
    "accept() 를 또 부르면 B 의 소켓이 생깁니다. 부를 때마다 하나입니다.",
    "Another accept() makes a socket for B. Each call makes one.",
  );
  arrive("C");
  server.accept();
  push(
    { now: "accept" },
    "C 도 같습니다. 듣는 소켓은 하나, 연결 소켓은 손님 수만큼입니다.",
    "The same goes for C. One listening socket, and as many connected sockets as guests.",
  );
  push(
    { data: "A", now: "A" },
    "A 가 보낸 데이터는 듣는 소켓을 거치지 않고 A 의 소켓으로 바로 갑니다.",
    "Data from A goes straight to A's socket, without passing the listening socket.",
  );
  push(
    { now: "ports" },
    "네 소켓의 포트는 모두 8080 입니다. 연결됐다고 새 포트로 옮기지 않습니다.",
    "All four sockets have port 8080. A connection is not moved to a new port.",
  );
  push(
    { now: "fds" },
    "3 부터 6 은 서버 프로그램이 소켓을 가리키는 번호, 파일 디스크립터입니다.",
    "3 to 6 are file descriptors, the numbers the server program uses for its sockets.",
  );
  server.close("A");
  gone.push("A");
  push(
    { now: "A" },
    "A 와 끝나면 A 의 소켓만 닫습니다. 듣는 소켓과 다른 손님은 그대로입니다.",
    "When A is done, only A's socket is closed. The listening socket and the others stay.",
  );
  return [{ label: "accept", frames }];
}
