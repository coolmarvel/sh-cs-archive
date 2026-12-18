// seq 와 ack 따라가기 (NET-001): 방향마다 번호 띠가 하나씩 있다. 보낸 만큼 띠가 길어지고, 상대의 ack 가 오면 초록이 된다.
// 번호는 Endpoint 가 낸다. 요청 100바이트, 응답 300바이트, ISN 1000 과 5000.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint, type Segment } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export const CLIENT_ISN = 1000;
export const SERVER_ISN = 5000;

/** 띠 위의 한 토막: 번호 하나를 쓰는 SYN, FIN 과 바이트마다 번호를 쓰는 데이터 */
export interface Piece {
  kind: "SYN" | "data" | "FIN";
  from: number;
  to: number;
  acked: boolean;
}

export interface Letter {
  from: "client" | "server";
  /** 무엇을 담은 봉투인가. 연결된 뒤에는 어느 봉투에나 ACK 깃발과 ack 번호가 있다 */
  kind: "request" | "response" | "ack" | "fin";
  seq: number;
  ack: number;
  len: number;
}

export interface FlowState {
  client: Piece[];
  server: Piece[];
  letter: Letter | null;
  /** 봉투에서 이번에 읽을 줄 */
  look: "seq" | "ack" | null;
  /** 데이터를 주고받기 시작한 뒤 오간 봉투의 수 */
  count: number;
}

export function describe(s: FlowState): string {
  const tape = (list: Piece[]) =>
    list
      .map((p) => `${p.kind} ${p.from}${p.to > p.from ? `-${p.to}` : ""}${p.acked ? " acked" : ""}`)
      .join(", ");
  const l = s.letter;
  return `client ${tape(s.client)} | server ${tape(s.server)}${l ? ` | from ${l.from} ${l.kind} seq ${l.seq} ack ${l.ack} len ${l.len}${s.look ? ` (read ${s.look})` : ""}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<FlowState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story() {
    const ends = {
      client: Endpoint.established(CLIENT_ISN, SERVER_ISN),
      server: Endpoint.established(SERVER_ISN, CLIENT_ISN),
    };
    const sent: Record<"client" | "server", Omit<Piece, "acked">[]> = {
      client: [{ kind: "SYN", from: CLIENT_ISN, to: CLIENT_ISN }],
      server: [{ kind: "SYN", from: SERVER_ISN, to: SERVER_ISN }],
    };
    const frames: Frame<FlowState>[] = [];
    let count = 0;
    const push = (letter: Letter | null, look: FlowState["look"], ko: string, en: string) => {
      // 마지막 확인까지 받은 쪽은 기록을 지워 una 가 없다: 모두 확인된 것이다
      const tape = (who: "client" | "server"): Piece[] =>
        sent[who].map((p) => ({ ...p, acked: p.to < (ends[who].una ?? Infinity) }));
      frames.push({
        state: { client: tape("client"), server: tape("server"), letter, look, count },
        caption: say(ko, en),
      });
    };
    return {
      frames,
      show: (ko: string, en: string) => push(null, null, ko, en),
      /** 봉투 하나가 건너가고, 받은 쪽의 기록까지 바뀐 모습 */
      send(from: "client" | "server", s: Segment, look: FlowState["look"], ko: string, en: string) {
        const fin = s.flags.includes("FIN");
        if (s.len > 0) sent[from].push({ kind: "data", from: s.seq, to: s.seq + s.len - 1 });
        if (fin) sent[from].push({ kind: "FIN", from: s.seq + s.len, to: s.seq + s.len });
        ends[from === "client" ? "server" : "client"].receive(s);
        count++;
        const kind = fin ? "fin" : s.len === 0 ? "ack" : from === "client" ? "request" : "response";
        push({ from, kind, seq: s.seq, ack: s.ack!, len: s.len }, look, ko, en);
      },
      /** 방금 그 봉투의 다른 줄을 읽는다 */
      read: (look: "seq" | "ack", ko: string, en: string) =>
        push(frames.at(-1)!.state.letter, look, ko, en),
      ends,
    };
  }

  const ride = story();
  const { client: c, server: s } = ride.ends;
  ride.show(
    "양쪽이 1000과 5000에서 시작했고, SYN 이 하나씩 썼습니다. 초록은 확인된 번호입니다.",
    "They started at 1000 and 5000, and each SYN used one. Green means acknowledged.",
  );
  ride.send(
    "client",
    c.send(100),
    "seq",
    "요청 100바이트를 보냅니다. seq 1001은 그 첫 바이트의 번호입니다.",
    "A 100-byte request goes out. seq 1001 is the number of its first byte.",
  );
  ride.read(
    "ack",
    "ack 5001은 서버의 5000번까지 받았으니 다음은 5001을 달라는 뜻입니다.",
    "ack 5001 says: I have the server's numbers up to 5000, so send 5001 next.",
  );
  ride.send(
    "server",
    s.send(300),
    "seq",
    "서버가 응답 300바이트를 보냅니다. 서버의 번호라서 seq 는 5001입니다.",
    "The server sends a 300-byte response. These are its own numbers, so seq is 5001.",
  );
  ride.read(
    "ack",
    "ack 1101은 요청을 1100번까지 받았다는 뜻입니다. 확인이 응답에 얹혀 갑니다.",
    "ack 1101 says the request arrived up to 1100. The acknowledgment rides along.",
  );
  ride.send(
    "client",
    c.ack(),
    "ack",
    "확인만 보냅니다. ack 5301은 5300번까지 받았다는 뜻이고, 번호는 쓰지 않습니다.",
    "Only an ACK goes out: ack 5301 says it got up to 5300. It uses no number itself.",
  );
  ride.send(
    "client",
    c.close(),
    "seq",
    "클라이언트가 다 보냈다는 FIN 을 보냅니다. 데이터가 없어도 번호 하나를 씁니다.",
    "The client sends a FIN: I am done. Even without data, it takes one number.",
  );
  ride.send(
    "server",
    s.close(),
    "ack",
    "서버도 FIN 을 보냅니다. ack 1102는 클라이언트의 FIN, 1101까지 받았다는 뜻입니다.",
    "The server sends its FIN too. ack 1102 says the client's FIN, 1101, has arrived.",
  );
  ride.send(
    "client",
    c.ack(),
    "ack",
    "ack 5302는 서버의 FIN 5301의 확인입니다. 두 띠가 초록, 번호는 방향마다 따로입니다.",
    "ack 5302 confirms the server's FIN, 5301. Both tapes are green; each direction counted its own.",
  );

  const apart = story();
  const { client: c2, server: s2 } = apart.ends;
  apart.show(
    "시작은 같습니다. 다만 이번에는 서버가 응답을 만드는 데 시간이 걸립니다.",
    "The same start, but this time the server needs a while to build its response.",
  );
  apart.send(
    "client",
    c2.send(100),
    "seq",
    "클라이언트가 요청 100바이트, 1001번부터 1100번까지를 보냅니다.",
    "The client sends a 100-byte request, numbers 1001 to 1100.",
  );
  apart.send(
    "server",
    s2.ack(),
    "ack",
    "응답이 아직 없어 확인만 먼저 보냅니다. 1100까지 받았으니 ack 1101입니다.",
    "The response is not ready, so only the ACK goes first: got up to 1100, so ack 1101.",
  );
  apart.send(
    "server",
    s2.send(300),
    "ack",
    "뒤이어 응답이 나갑니다. 새로 받은 것이 없으니 ack 는 그대로 1101입니다.",
    "The response follows. Nothing new has arrived, so its ack is still 1101.",
  );
  apart.send(
    "client",
    c2.ack(),
    "ack",
    "클라이언트가 5300까지 확인합니다. 봉투가 넷, 얹어 보낼 때보다 하나 많습니다.",
    "The client confirms up to 5300. Four envelopes, one more than when it rode along.",
  );

  return [
    { label: say("얹어 보내기", "Riding along"), frames: ride.frames },
    { label: say("따로 보내기", "Sent apart"), frames: apart.frames },
  ];
}
