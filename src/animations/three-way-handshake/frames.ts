// 3-way 핸드셰이크 (NET-001): 양쪽이 자기 시작 번호를 알리고 확인을 듣는다. 번호와 상태는 Endpoint 가 낸 값이다.
// 둘째 시나리오는 길에서 헤매던 옛 SYN(700)이 먼저 닿는 경우(RFC 9293 3.5절, 그림 8과 같은 차례)다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint, flagText, type ConnState, type Segment } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export const CLIENT_ISN = 1000;
export const SERVER_ISN = 5000;
export const OLD_ISN = 700;

/** 한쪽이 아는 것: 내 시작 번호와 확인받았는지, 상대의 시작 번호 */
export interface Knows {
  state: ConnState;
  mine: number | null;
  confirmed: boolean;
  peer: number | null;
}

export interface Envelope {
  id: "syn" | "syn-ack" | "ack" | "old" | "old-answer" | "rst";
  from: "client" | "server";
  /** 놓이는 줄 (위에서부터) */
  lane: number;
  flags: string;
  seq: number;
  ack: number | null;
  /** 길 가운데에서 늦어지는 중 */
  stuck: boolean;
}

export interface HandshakeState {
  lanes: number;
  client: Knows;
  server: Knows;
  envelopes: Envelope[];
  /** 이번 단계에 움직인 봉투 */
  now: Envelope["id"] | null;
  done: boolean;
  /** 이번에 볼 곳: 빈칸, 상태 이름 */
  look: "slots" | "states" | null;
}

export function describe(s: HandshakeState): string {
  const side = (k: Knows) =>
    `${k.state} mine ${k.mine ?? "-"}${k.confirmed ? " confirmed" : ""} peer ${k.peer ?? "-"}`;
  const now = s.envelopes.find((e) => e.id === s.now);
  return `client ${side(s.client)} | server ${side(s.server)}${now ? ` | ${now.flags} seq ${now.seq}${now.ack === null ? "" : ` ack ${now.ack}`}${now.stuck ? " delayed" : ""}` : ""}${s.look ? ` | look at ${s.look}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<HandshakeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const knows = (e: Endpoint): Knows => ({
    state: e.state,
    mine: e.nxt === null ? null : e.iss,
    confirmed: e.una !== null && e.una > e.iss,
    peer: e.rcv === null ? null : e.rcv - 1,
  });

  function story(lanes: number) {
    const client = new Endpoint(CLIENT_ISN);
    const server = new Endpoint(SERVER_ISN, "LISTEN");
    const frames: Frame<HandshakeState>[] = [];
    let envelopes: Envelope[] = [];
    return {
      client,
      server,
      frames,
      /** 봉투를 길에 올린다 (같은 id 면 새 모습으로 바꾼다) */
      put(
        id: Envelope["id"],
        from: Envelope["from"],
        lane: number,
        s: Segment,
        stuck = false,
      ): void {
        envelopes = [
          ...envelopes.filter((e) => e.id !== id),
          { id, from, lane, flags: flagText(s), seq: s.seq, ack: s.ack, stuck },
        ];
      },
      clear(...ids: Envelope["id"][]) {
        envelopes = envelopes.filter((e) => !ids.includes(e.id));
      },
      push(now: Envelope["id"] | null, ko: string, en: string, next: Partial<HandshakeState> = {}) {
        frames.push({
          state: {
            lanes,
            client: knows(client),
            server: knows(server),
            envelopes: [...envelopes],
            now,
            done: false,
            look: null,
            ...next,
          },
          caption: say(ko, en),
        });
      },
    };
  }

  const a = story(3);
  a.push(
    null,
    "서버는 손님을 기다립니다(LISTEN). 클라이언트는 아직 기록이 없습니다(CLOSED).",
    "The server waits for callers (LISTEN). The client has no record yet (CLOSED).",
  );
  a.push(
    null,
    "빈칸에는 양쪽의 시작 번호가 들어갑니다. 1000과 5000을 예로 들겠습니다.",
    "The empty slots are for both starting numbers. We will use 1000 and 5000.",
    { look: "slots" },
  );
  const syn = a.client.connect();
  const synAck = a.server.receive(syn)!;
  a.put("syn", "client", 0, syn);
  // 서버의 번호는 다음 봉투에서 보인다
  const heard = { ...knows(a.server), mine: null };
  a.push(
    "syn",
    "클라이언트가 SYN 을 보냅니다. 내 번호는 1000부터라는 알림입니다.",
    "The client sends a SYN. It announces: my numbers start at 1000.",
    { server: heard },
  );
  a.push(
    null,
    "SYN-SENT 는 답을, SYN-RECEIVED 는 마지막 ACK 를 기다리는 상태입니다.",
    "SYN-SENT waits for the answer. SYN-RECEIVED has had a SYN and waits for the last ACK.",
    { server: heard, look: "states" },
  );
  const asked = knows(a.client);
  const ack = a.client.receive(synAck)!;
  a.put("syn-ack", "server", 1, synAck);
  a.push(
    "syn-ack",
    "서버가 SYN+ACK 하나로 두 가지를 답합니다. 먼저, 내 번호는 5000부터입니다.",
    "The server answers two things in one SYN+ACK. First: my numbers start at 5000.",
    { client: { ...asked, peer: SERVER_ISN } },
  );
  a.push(
    null,
    "그리고 ack 1001, 1000을 받았으니 다음은 1001입니다. 클라이언트는 연결됐습니다.",
    "And ack 1001: got 1000, next is 1001. The client now counts as connected.",
  );
  a.server.receive(ack);
  a.put("ack", "client", 2, ack);
  a.push(
    "ack",
    "마지막 ACK 입니다. seq 1001은 내 다음 번호, ack 5001은 5000을 받았다는 뜻입니다.",
    "The last ACK. seq 1001 is the client's next number; ack 5001 says it got 5000.",
  );
  a.push(
    null,
    "양쪽이 두 번호를 알고 확인까지 들었습니다. 이것이 연결입니다(ESTABLISHED).",
    "Both know both numbers and have heard them confirmed. That is a connection (ESTABLISHED).",
    { done: true },
  );

  const b = story(4);
  const old: Segment = { flags: ["SYN"], seq: OLD_ISN, ack: null, len: 0 };
  b.put("old", "client", 1, old, true);
  b.push(
    null,
    "지난번에 보낸 SYN 하나가 아직 길에서 헤매고 있습니다. 번호는 700입니다.",
    "A SYN from an earlier attempt is still wandering the network. Its number is 700.",
  );
  const fresh = b.client.connect();
  b.put("syn", "client", 0, fresh, true);
  b.push(
    "syn",
    "클라이언트가 새로 SYN 1000을 보냈지만, 이번 것은 길에서 늦어집니다.",
    "The client sends a new SYN, 1000, but this one is held up on the way.",
  );
  const wrong = b.server.receive(old)!;
  b.put("old", "client", 1, old);
  b.push(
    "old",
    "옛 SYN 700이 먼저 도착합니다. 서버는 이것이 옛것인지 알 수 없습니다.",
    "The old SYN, 700, arrives first. The server cannot know that it is old.",
    { server: { ...knows(b.server), mine: null } },
  );
  const rst = b.client.receive(wrong)!;
  b.put("old-answer", "server", 2, wrong);
  b.push(
    "old-answer",
    "그래서 700 다음인 701로 답합니다. 클라이언트가 기다리던 것은 1001입니다.",
    "So it answers with 701, the number after 700. The client was waiting for 1001.",
  );
  b.server.receive(rst);
  b.put("rst", "client", 3, rst);
  b.push(
    "rst",
    "클라이언트는 그 701을 적어 RST, 거절을 보냅니다. 서버는 700을 지웁니다.",
    "The client refuses with RST, quoting that 701. The server erases 700.",
  );
  const right = b.server.receive(fresh)!;
  b.clear("old", "old-answer", "rst");
  b.put("syn", "client", 0, fresh);
  b.push("syn", "늦었던 SYN 1000이 이제야 도착합니다.", "The delayed SYN, 1000, arrives at last.", {
    server: { ...knows(b.server), mine: null },
  });
  const last = b.client.receive(right)!;
  b.put("syn-ack", "server", 1, right);
  b.push(
    "syn-ack",
    "이번 답은 1001입니다. 기다리던 번호라 클라이언트가 받아들입니다.",
    "This time the answer is 1001, the number it was waiting for, so the client accepts.",
  );
  b.server.receive(last);
  b.put("ack", "client", 2, last);
  b.push(
    "ack",
    "마지막 ACK 로 양쪽이 같은 번호를 확인했습니다.",
    "With the last ACK, both sides have confirmed the same numbers.",
  );
  b.push(
    null,
    "서버가 답을 되물어 확인받기에 옛 SYN 에 속지 않습니다. 그래서 세 번입니다.",
    "The server asks back before trusting a SYN, so old ones cannot fool it. Hence three.",
    { done: true },
  );

  return [
    { label: say("연결 맺기", "Opening"), frames: a.frames },
    { label: say("오래된 SYN", "An old SYN"), frames: b.frames },
  ];
}
