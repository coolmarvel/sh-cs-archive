// FIN: 연결 끊기 (NET-001). 방향마다 관이 하나씩 있고, FIN 은 자기가 보내는 관 하나만 닫는다.
// 상태와 번호는 Endpoint 가 낸다. 앞에서 요청 100바이트, 응답 300바이트를 주고받은 뒤다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint, type ConnState, type Segment } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export type Who = "client" | "server";
/** 열려 있다, FIN 이 건너가 확인을 기다린다, 확인까지 받아 닫혔다 */
export type Pipe = "open" | "closing" | "closed";

export interface Mail {
  from: Who;
  text: string;
  fin: boolean;
}

export interface CloseState {
  client: ConnState;
  server: ConnState;
  /** 보내는 쪽의 이름으로 부르는 두 관 */
  pipes: Record<Who, Pipe>;
  mail: Mail[];
}

export function describe(s: CloseState): string {
  const mail = s.mail.map((m) => `${m.from} sends ${m.text}`).join(", ");
  return `client ${s.client} | server ${s.server} | to server ${s.pipes.client} | to client ${s.pipes.server}${mail ? ` | ${mail}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<CloseState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story() {
    const ends = {
      client: Endpoint.established(1000, 5000),
      server: Endpoint.established(5000, 1000),
    };
    // 요청과 응답은 이미 오갔다
    ends.server.receive(ends.client.send(100));
    ends.client.receive(ends.server.send(300));
    ends.server.receive(ends.client.ack());
    const pipes: Record<Who, Pipe> = { client: "open", server: "open" };
    const frames: Frame<CloseState>[] = [];
    // FIN 에도 늘 ACK 깃발이 붙지만, 새로 확인하는 것이 있을 때만 이름에 적는다
    const mailOf = (from: Who, s: Segment, withAck = false): Mail => {
      const fin = s.flags.includes("FIN");
      const text =
        s.len > 0 ? say("남은 응답", "response") : fin ? (withAck ? "FIN+ACK" : "FIN") : "ACK";
      return { from, text, fin };
    };
    const push = (mail: Mail[], ko: string, en: string) =>
      frames.push({
        state: {
          client: ends.client.state,
          server: ends.server.state,
          pipes: { ...pipes },
          mail,
        },
        caption: say(ko, en),
      });
    /** 조각 하나가 건너가 받은 쪽의 상태까지 바뀐다 */
    const deliver = (from: Who, s: Segment) => {
      const to = from === "client" ? "server" : "client";
      ends[to].receive(s);
      if (s.flags.includes("FIN")) pipes[from] = "closing";
      // 내 FIN 이 확인받으면 상대가 보내던 확인이 이 관을 마저 닫는다
      if (pipes[to] === "closing" && ends[to].una === ends[to].nxt) pipes[to] = "closed";
    };
    return {
      ends,
      frames,
      push,
      show: (ko: string, en: string) => push([], ko, en),
      send(from: Who, s: Segment, ko: string, en: string, withAck = false) {
        deliver(from, s);
        push([mailOf(from, s, withAck)], ko, en);
      },
      /** 두 조각이 길에서 엇갈린다 */
      cross(a: Segment, b: Segment, ko: string, en: string) {
        deliver("client", a);
        deliver("server", b);
        push([mailOf("client", a), mailOf("server", b)], ko, en);
      },
    };
  }

  const four = story();
  four.show(
    "길이 방향마다 하나씩 있습니다. 양쪽 모두 연결된 상태, ESTABLISHED 입니다.",
    "There is one road each way. Both sides are connected: ESTABLISHED.",
  );
  four.send(
    "client",
    four.ends.client.close(),
    "클라이언트가 보내는 길만 닫습니다(shutdownOutput). FIN 은 다 보냈다는 뜻입니다.",
    "The client closes only its sending road (shutdownOutput). FIN means: nothing more to send.",
  );
  four.show(
    "FIN-WAIT-1 은 그 확인을, CLOSE-WAIT 는 자기 앱의 close 를 기다린다는 이름입니다.",
    "FIN-WAIT-1 waits for that to be acknowledged. CLOSE-WAIT waits for its app to close.",
  );
  four.send(
    "server",
    four.ends.server.ack(),
    "서버가 확인하면 위쪽 길만 닫힙니다. 이제 상대의 FIN 을 기다립니다(FIN-WAIT-2).",
    "The server acknowledges, and only the top road closes. FIN-WAIT-2 awaits the peer's FIN.",
  );
  four.send(
    "server",
    four.ends.server.send(300),
    "아래쪽은 열려 있으니 서버는 남은 응답을 마저 보낼 수 있습니다.",
    "The bottom road is still open, so the server can send the rest of its response.",
  );
  four.ends.server.receive(four.ends.client.ack());
  four.send(
    "server",
    four.ends.server.close(),
    "서버 앱이 close 를 불러 FIN 이 나갑니다. 이제 마지막 확인을 기다립니다(LAST-ACK).",
    "The server app calls close, and its FIN goes out. LAST-ACK awaits the final ACK.",
  );
  four.send(
    "client",
    four.ends.client.ack(),
    "그 확인으로 아래쪽도 닫힙니다. 서버의 기록은 사라집니다(CLOSED).",
    "That ACK closes the bottom road too, and the server's record is gone (CLOSED).",
  );
  four.show(
    "먼저 닫은 쪽은 잠시 더 기다립니다(TIME-WAIT). 확인이 사라졌을 때를 위해서입니다.",
    "The side that closed first waits a little longer (TIME-WAIT), in case that ACK got lost.",
  );
  four.ends.client.expire();
  four.show(
    "이제 양쪽 모두 끝났습니다. FIN 과 ACK 두 벌, 네 조각으로 두 길을 따로 닫았습니다.",
    "Now both are done. Two pairs of FIN and ACK, four pieces, closed two roads apart.",
  );

  const three = story();
  three.show(
    "이번에는 서버도 보낼 것이 남아 있지 않습니다.",
    "This time the server has nothing left to send either.",
  );
  three.send(
    "client",
    three.ends.client.close(),
    "클라이언트가 다 보냈다는 FIN 을 보냅니다.",
    "The client sends its FIN: nothing more to send.",
  );
  three.send(
    "server",
    three.ends.server.close(),
    "서버 앱이 곧바로 닫으면, 확인과 서버의 FIN 이 한 조각에 담겨 갑니다.",
    "If the server app closes right away, its ACK and its own FIN travel as one piece.",
    true,
  );
  three.send(
    "client",
    three.ends.client.ack(),
    "클라이언트가 확인하면 두 길이 모두 닫힙니다. 서버는 여기서 끝입니다.",
    "The client acknowledges, and both roads are closed. The server is finished.",
  );
  three.ends.client.expire();
  three.show(
    "클라이언트도 기다림을 마쳤습니다. 가운데 둘이 합쳐져 세 조각이면 됐습니다.",
    "The client has waited its time too. With the middle two merged, three pieces did it.",
  );

  const both = story();
  both.show(
    "양쪽 앱이 거의 같은 때에 close 를 부르려 합니다.",
    "Both apps are about to call close at nearly the same moment.",
  );
  both.cross(
    both.ends.client.close(),
    both.ends.server.close(),
    "두 FIN 이 길에서 엇갈립니다. 서로 상대가 먼저 닫은 줄 모르고 보냈습니다.",
    "The two FINs cross on the way. Neither side knew the other was closing.",
  );
  both.show(
    "CLOSING 은 상대의 FIN 은 받았는데 내 FIN 의 확인은 아직이라는 상태입니다.",
    "CLOSING means: the peer's FIN is here, but the ACK of mine is not.",
  );
  both.cross(
    both.ends.client.ack(),
    both.ends.server.ack(),
    "서로 확인하면 두 길이 닫힙니다. 둘 다 먼저 닫은 쪽이라 둘 다 기다립니다.",
    "They acknowledge each other and both roads close. Both closed first, so both wait.",
  );
  both.ends.client.expire();
  both.ends.server.expire();
  both.show(
    "기다림이 끝나면 양쪽 기록이 모두 사라집니다. 이번에도 네 조각입니다.",
    "When the wait ends, both records are gone. Four pieces this time as well.",
  );

  return [
    { label: say("하나씩 닫기", "One at a time"), frames: four.frames },
    { label: say("세 조각으로", "In three"), frames: three.frames },
    { label: say("동시에 닫기", "Both at once"), frames: both.frames },
  ];
}
