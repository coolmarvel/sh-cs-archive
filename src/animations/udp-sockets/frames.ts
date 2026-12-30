// UDP 소켓 (NET-013). 연결이 없어 듣는 소켓과 연결 소켓이 나뉘지 않는다. 소켓 하나가 우편함이고,
// 누가 보낸 편지든 온 차례로 쌓인다. connect 를 부르면 상대 하나를 정해 다른 사람의 편지를 거른다.
// 자바로 치면 DatagramSocket 하나와 DatagramPacket 의 주소다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const PORT = 9000;
export type Peer = "A" | "B" | "C";
/** 편지. reply 는 우리 프로그램이 보내는 답장 */
export interface Letter {
  id: string;
  from: Peer;
}

export class Mailbox {
  letters: readonly Letter[] = [];
  /** connect 로 정한 상대 */
  peer: Peer | null = null;
  arrive(letter: Letter): boolean {
    if (this.peer !== null && letter.from !== this.peer) return false;
    this.letters = [...this.letters, letter];
    return true;
  }
  receive(): Letter | null {
    const [first, ...rest] = this.letters;
    this.letters = rest;
    return first ?? null;
  }
}

export interface UdpSocketsState {
  peers: readonly Peer[];
  box: readonly Letter[];
  /** 이번 단계에 막 온 편지들의 id */
  fresh: readonly string[];
  peer: Peer | null;
  /** 지금 프로그램이 꺼내 든 편지 */
  inHand: Letter | null;
  reply: Peer | null;
  dropped: Letter | null;
  now: Peer | "box" | "app" | "names" | null;
}

export function describe(s: UdpSocketsState): string {
  return [
    `one socket :${PORT}`,
    ...(s.peer ? [`connected to ${s.peer}`] : []),
    `queue ${s.box.map((l) => l.from).join(",") || "empty"}`,
    ...(s.inHand ? [`receive returns the letter of ${s.inHand.from}`] : []),
    ...(s.reply ? [`reply to ${s.reply}`] : []),
    ...(s.dropped ? [`letter of ${s.dropped.from} is not delivered`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<UdpSocketsState>[] {
  const ko = locale === "ko";
  const tape = () => {
    const frames: Frame<UdpSocketsState>[] = [];
    const box = new Mailbox();
    const peers: Peer[] = [];
    return {
      frames,
      box,
      peers,
      push(
        next: Partial<Pick<UdpSocketsState, "inHand" | "reply" | "dropped" | "now">>,
        k: string,
        e: string,
      ) {
        const before = frames.at(-1)?.state.box ?? [];
        frames.push({
          state: {
            peers: [...peers],
            box: box.letters,
            fresh: box.letters.filter((l) => !before.includes(l)).map((l) => l.id),
            peer: box.peer,
            inHand: null,
            reply: null,
            dropped: null,
            now: null,
            ...next,
          },
          caption: ko ? k : e,
        });
      },
    };
  };

  const one = tape();
  one.push(
    { now: "box" },
    "UDP 서버의 소켓은 9000번에 하나뿐입니다. 누구 편지든 받는 우편함입니다.",
    "A UDP server has just one socket, on port 9000: a mailbox that takes anyone's letters.",
  );
  one.peers.push("A");
  one.box.arrive({ id: "a1", from: "A" });
  one.push(
    { now: "A" },
    "A 가 연결도 없이 바로 데이터그램을 보냅니다. 우편함에 쌓입니다.",
    "A sends a datagram right away, with no connection. It lands in the mailbox.",
  );
  one.peers.push("B", "C");
  one.box.arrive({ id: "b1", from: "B" });
  one.box.arrive({ id: "c1", from: "C" });
  one.push(
    { now: "names" },
    "B 와 C 의 것도 같은 우편함에 쌓입니다. 편지마다 보낸 이의 주소가 적혀 있습니다.",
    "Those of B and C pile up in the same mailbox. Each letter carries its sender's address.",
  );
  const letter = one.box.receive()!;
  one.push(
    { inHand: letter, now: "app" },
    "receive() 는 먼저 온 편지부터 하나씩 꺼냅니다. 이번 것은 A 의 편지입니다.",
    "receive() takes them out one at a time, oldest first. This one is from A.",
  );
  one.push(
    { inHand: letter, reply: "A", now: "app" },
    "누구에게 답할지는 편지에 적힌 주소를 보고 정합니다. A 에게 답장을 보냅니다.",
    "To answer, the program reads the address on the letter, and sends a reply to A.",
  );
  one.push(
    { now: "box" },
    "보내는 PC 가 몇이든 소켓은 하나입니다. 듣는 소켓도 accept() 도 없습니다.",
    "However many PCs send, there is one socket. No listening socket, no accept().",
  );

  const con = tape();
  con.peers.push("A", "B");
  con.push(
    { now: "box" },
    "이번에는 A 하고만 이야기할 소켓입니다.",
    "This time the socket is meant to talk to A only.",
  );
  con.box.peer = "A";
  con.push(
    { now: "box" },
    "connect() 로 상대를 A 로 정합니다. UDP 에서는 아무것도 보내지 않고 적어만 둡니다.",
    "connect() sets the peer to A. With UDP nothing is sent: the kernel only writes it down.",
  );
  con.box.arrive({ id: "a1", from: "A" });
  con.push(
    { now: "A" },
    "A 의 편지는 그대로 우편함에 들어옵니다.",
    "Letters from A come into the mailbox as before.",
  );
  const stranger: Letter = { id: "b1", from: "B" };
  con.box.arrive(stranger);
  con.push(
    { dropped: stranger, now: "B" },
    "B 의 편지는 커널이 거릅니다. 프로그램은 그런 편지가 온 줄도 모릅니다.",
    "The kernel filters out B's letter. The program never learns that it came.",
  );
  con.push(
    { reply: "A", now: "app" },
    "보낼 때도 주소를 안 적어도 됩니다. 늘 A 에게 갑니다.",
    "When sending, no address is needed. It always goes to A.",
  );

  return [
    { label: ko ? "우편함 하나" : "One mailbox", frames: one.frames },
    { label: ko ? "상대를 정한 소켓" : "With a fixed peer", frames: con.frames },
  ];
}
