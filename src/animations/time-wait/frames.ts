// TIME-WAIT: 먼저 닫은 쪽이 기록을 잠시 더 들고 있는 까닭 (NET-001). 마지막 ACK 를 잃어버린 두 이야기.
// 상태는 Endpoint 가 낸다. 남은 시간은 2 MSL 을 1로 본 비율이다 (실제 길이는 시스템마다 다르다).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint, type ConnState, type Segment } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export interface TimeWaitState {
  client: ConnState;
  server: ConnState;
  /** 클라이언트가 기록을 더 들고 있을 시간, 1이 2 MSL */
  left: number;
  packet: { from: "client" | "server"; text: string; lost: boolean } | null;
  /** 서버 앱이 정상 종료가 아니라 오류를 보았나 */
  broken: boolean;
}

export function describe(s: TimeWaitState): string {
  const p = s.packet;
  return `client ${s.client} | server ${s.server} | time left ${s.left}${p ? ` | ${p.text} from ${p.from}${p.lost ? " lost" : ""}` : ""}${s.broken ? " | server was reset" : ""}`;
}

export function scenarios(locale: Locale): Scenario<TimeWaitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story() {
    const client = Endpoint.established(1000, 5000);
    const server = Endpoint.established(5000, 1000);
    // 클라이언트가 먼저 닫았고, 서버가 그 FIN 을 확인한 뒤다
    server.receive(client.close());
    client.receive(server.ack());
    const fin = server.close();
    const frames: Frame<TimeWaitState>[] = [];
    let broken = false;
    const push = (packet: TimeWaitState["packet"], left: number, ko: string, en: string) =>
      frames.push({
        state: { client: client.state, server: server.state, left, packet, broken },
        caption: say(ko, en),
      });
    const mail = (from: "client" | "server", s: Segment, lost = false) => ({
      from,
      // FIN 에도 늘 ACK 깃발이 붙는다. 이름은 하는 일 하나만 적는다
      text: s.flags.includes("FIN") ? "FIN" : s.flags.includes("RST") ? "RST" : "ACK",
      lost,
    });
    return {
      client,
      server,
      fin,
      frames,
      push,
      mail,
      breaks: () => {
        broken = true;
      },
    };
  }

  const wait = story();
  const last = wait.client.receive(wait.fin)!;
  wait.push(
    wait.mail("server", wait.fin),
    1,
    "클라이언트가 먼저 닫았고, 서버의 FIN 이 왔습니다. 마지막 확인만 남았습니다(LAST-ACK).",
    "The client closed first, and now the server's FIN is here. One ACK is left (LAST-ACK).",
  );
  wait.push(
    null,
    1,
    "클라이언트는 확인을 보내고 기다립니다(TIME-WAIT). 막대가 그 시간, 리눅스는 60초입니다.",
    "The client answers and waits (TIME-WAIT). The bar is that time: 60 seconds on Linux.",
  );
  wait.push(
    wait.mail("client", last, true),
    0.8,
    "그런데 그 ACK 가 길에서 사라졌습니다. 클라이언트는 그것을 모릅니다.",
    "But that ACK is lost on the way, and the client does not know it.",
  );
  const again = wait.client.receive(wait.fin)!;
  wait.push(
    wait.mail("server", wait.fin),
    0.5,
    "서버는 확인을 못 받았으니 FIN 을 다시 보냅니다.",
    "The server never got its ACK, so it sends the FIN again.",
  );
  wait.server.receive(again);
  wait.push(
    wait.mail("client", again),
    1,
    "기록이 남아 있어 다시 답합니다. 이 ACK 도 사라질 수 있어 시간을 처음부터 잽니다.",
    "The record is still there, so it answers again. This ACK may get lost too: restart.",
  );
  wait.push(
    null,
    0.4,
    "이번에는 잘 갔습니다. 서버는 깨끗하게 끝났습니다(CLOSED).",
    "This one made it. The server has finished cleanly (CLOSED).",
  );
  wait.client.expire();
  wait.push(
    null,
    0,
    "더 오는 것 없이 시간이 다 됐습니다. 이제 기록을 지워도 안전합니다.",
    "The time ran out with nothing more arriving. Now it is safe to erase the record.",
  );

  const forget = story();
  const first = forget.client.receive(forget.fin)!;
  forget.push(
    forget.mail("server", forget.fin),
    1,
    "같은 자리입니다. 서버의 FIN 이 왔고 마지막 확인만 남았습니다.",
    "The same point again: the server's FIN is here, and one ACK is left.",
  );
  forget.client.forget("CLOSED");
  forget.push(
    forget.mail("client", first, true),
    0,
    "이번에는 ACK 를 보내자마자 기록을 지웠습니다. 그런데 그 ACK 가 사라집니다.",
    "This time the record is erased right after the ACK goes out. Then that ACK is lost.",
  );
  const reset = forget.client.receive(forget.fin)!;
  forget.push(
    forget.mail("server", forget.fin),
    0,
    "FIN 이 다시 왔지만, 클라이언트에는 이 연결의 기록이 없습니다.",
    "The FIN comes again, but the client has no record of this connection.",
  );
  forget.server.receive(reset);
  forget.breaks();
  forget.push(
    forget.mail("client", reset),
    0,
    "그래서 모르는 연결이라고 RST 로 답합니다. 서버는 확인 대신 리셋을 받고 끝납니다.",
    "So it answers RST: unknown connection. The server ends with a reset, not its ACK.",
  );
  forget.push(
    null,
    0,
    "데이터는 다 갔지만 끝이 깔끔하지 않습니다. TIME-WAIT 은 이를 막는 기다림입니다.",
    "The data had all arrived, but the ending was not clean. TIME-WAIT prevents this.",
  );

  return [
    { label: say("기다리면", "With the wait"), frames: wait.frames },
    { label: say("바로 잊으면", "Without it"), frames: forget.frames },
  ];
}
