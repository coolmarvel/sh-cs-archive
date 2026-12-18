// 연결이란 무엇인가 (NET-001): 선 위에는 아무것도 없고, 두 대가 기록을 한 장씩 든다. 기록은 Endpoint 가 실제로 고친다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export const CLIENT = "192.0.2.10:50000";
export const SERVER = "198.51.100.20:80";

/** 한쪽이 든 기록. 다음에 보낼 번호와 다음에 받을 번호 */
export interface Paper {
  send: number;
  receive: number;
}

export interface ConnectionState {
  client: Paper | null;
  server: Paper | null;
  cable: boolean;
  packet: { kind: "data" | "rst"; to: "client" | "server"; bytes: number } | null;
  /** 이번에 볼 곳: 서버의 주소, 클라이언트의 주소, 네 값, 두 번호, 클라이언트의 기록 */
  look: "server end" | "client end" | "ends" | "send" | "receive" | "client" | null;
}

export function describe(s: ConnectionState): string {
  const paper = (p: Paper | null) => (p ? `send ${p.send} receive ${p.receive}` : "no record");
  const p = s.packet;
  return `client ${paper(s.client)} | server ${paper(s.server)} | cable ${s.cable ? "in" : "out"}${p ? ` | ${p.kind}${p.bytes ? ` ${p.bytes} bytes` : ""} to ${p.to}` : ""}${s.look ? ` | look at ${s.look}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<ConnectionState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story() {
    const client = Endpoint.established(1000, 5000);
    const server = Endpoint.established(5000, 1000);
    const frames: Frame<ConnectionState>[] = [];
    const paper = (e: Endpoint): Paper | null =>
      e.nxt === null ? null : { send: e.nxt, receive: e.rcv! };
    const push = (next: Partial<ConnectionState>, ko: string, en: string) =>
      frames.push({
        state: {
          client: paper(client),
          server: paper(server),
          cable: true,
          packet: null,
          look: null,
          ...next,
        },
        caption: say(ko, en),
      });
    return { client, server, frames, push };
  }

  const a = story();
  a.push(
    {},
    "연결을 맺은 두 대입니다. 연결은 각자 든 이 기록 한 장입니다.",
    "Two connected computers. The connection is this record, one on each side.",
  );
  a.push(
    { look: "server end" },
    "청록색은 서버의 주소와 포트입니다. 80은 웹 서버가 쓰는 포트입니다.",
    "Teal is the server's address and port. 80 is the port web servers use.",
  );
  a.push(
    { look: "client end" },
    "보라색은 클라이언트입니다. 포트 50000은 이 연결에 쓰려고 고른 번호입니다.",
    "Violet is the client. Port 50000 was picked for this connection.",
  );
  a.push(
    { look: "ends" },
    "그래서 두 기록의 네 값은 같고, 나와 상대만 뒤바뀌어 있습니다.",
    "So the four values match, with only Me and Peer swapped.",
  );
  a.push(
    { look: "send" },
    "보낼 번호입니다. 1000과 5000에서 시작해 연결을 맺으며 하나씩 썼습니다.",
    "The next number to send. They began at 1000 and 5000, and opening used one each.",
  );
  a.push(
    { look: "receive" },
    "다음에 받을 번호입니다. 길에 뜬 데이터가 없으니 상대의 보낼 번호와 같습니다.",
    "The next number to receive. With nothing in flight, it equals the peer's number to send.",
  );
  a.server.receive(a.client.send(100));
  a.push(
    { packet: { kind: "data", to: "server", bytes: 100 } },
    "100바이트가 건너가면 1001이 1101이 됩니다. 양쪽이 각자 고칩니다.",
    "When 100 bytes cross over, 1001 becomes 1101. Each side updates its own record.",
  );
  a.push(
    { cable: false },
    "케이블을 뽑아도 기록은 그대로입니다. 둘 다 아직 연결돼 있습니다.",
    "Unplug the cable and the records stay. Both are still connected.",
  );
  a.client.receive(a.server.send(300));
  a.push(
    { packet: { kind: "data", to: "client", bytes: 300 } },
    "다시 꽂으면 이어서 통합니다. 응답 300바이트에 5001이 5301이 됩니다.",
    "Plug it back in and they carry on. A 300-byte response turns 5001 into 5301.",
  );
  a.push(
    {},
    "기록이 남아 있어서입니다. 연결은 선이 아니라 이 기록 두 장입니다.",
    "That works because the records were kept. The connection is these records, not the wire.",
  );

  const b = story();
  b.push(
    {},
    "앞에서 본 것과 같은 연결입니다. 기록이 양쪽에 한 장씩 있습니다.",
    "The same connection as before, with one record on each side.",
  );
  b.server.forget("CLOSED");
  b.push(
    {},
    "서버가 갑자기 꺼졌다 켜졌습니다. 서버의 기록은 사라졌습니다.",
    "The server suddenly restarts, and its record is gone.",
  );
  b.push(
    { look: "client" },
    "클라이언트는 모릅니다. 자기 기록만 보고 연결됐다고 믿습니다.",
    "The client cannot tell. Going by its own record, it is still connected.",
  );
  const rst = b.server.receive(b.client.send(100))!;
  b.push(
    { packet: { kind: "data", to: "server", bytes: 100 } },
    "100바이트를 보내고 1101로 고치지만, 서버에는 맞는 기록이 없습니다.",
    "It sends 100 bytes and moves on to 1101, but the server has no matching record.",
  );
  b.client.receive(rst);
  b.push(
    { packet: { kind: "rst", to: "client", bytes: 0 } },
    "서버가 모르는 연결이라고 RST 로 답하자, 클라이언트도 기록을 버립니다.",
    "The server answers with RST: unknown connection. The client drops its record too.",
  );
  b.push(
    {},
    "기록이 한 장만 남으면 연결이 아닙니다. 다시 통하려면 새로 맺어야 합니다.",
    "One record alone is not a connection. To talk again, they must open a new one.",
  );

  return [
    { label: say("기록 두 장", "Two records"), frames: a.frames },
    { label: say("한쪽이 잊으면", "One side forgets"), frames: b.frames },
  ];
}
