// TCP 상태 열한 가지 (NET-001): 한쪽 끝이 지나는 길 세 갈래를 말판처럼 걷는다.
// 사건마다 Endpoint 를 실제로 움직여 상태를 얻고, 말판의 칸도 그 결과로 만든다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint, type ConnState } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

export interface Happening {
  /** 앱이 부른 것, 상대에게서 온 것, 정한 시간이 지난 것 */
  kind: "call" | "arrival" | "timer";
  label: string;
}

export interface StatesState {
  who: "client" | "server";
  /** 이 길에서 지나는 칸들 */
  track: ConnState[];
  /** 지금 서 있는 칸 */
  at: number;
  event: Happening | null;
}

export function describe(s: StatesState): string {
  return `${s.track.map((t, i) => (i === s.at ? `[${t}]` : t)).join(" ")}${s.event ? ` | ${s.event.kind}: ${s.event.label}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<StatesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  type Step = [event: Happening | null, act: () => void, ko: string, en: string];
  function walk(who: "client" | "server", self: Endpoint, steps: Step[]) {
    const seen: ConnState[] = [];
    for (const [, act] of steps) {
      act();
      seen.push(self.state);
    }
    return steps.map(([event, , ko, en], at): Frame<StatesState> => ({
      state: { who, track: seen, at, event },
      caption: say(ko, en),
    }));
  }
  const call = (label: string): Happening => ({ kind: "call", label });
  const arrival = (label: string): Happening => ({ kind: "arrival", label });

  const c = new Endpoint(1000);
  const cPeer = new Endpoint(5000, "LISTEN");
  const first = walk("client", c, [
    [
      null,
      () => undefined,
      "CLOSED 는 기록이 없다는 뜻입니다. 여기서 시작해 여기서 끝납니다.",
      "CLOSED means there is no record. Everything starts and ends here.",
    ],
    [
      call("connect()"),
      () => void cPeer.receive(c.connect()),
      "앱이 connect 를 부르면 SYN 을 보내고 답을 기다립니다(SYN-SENT).",
      "The app calls connect: a SYN goes out, and it waits for an answer (SYN-SENT).",
    ],
    [
      arrival("SYN+ACK"),
      () => void cPeer.receive(c.receive({ flags: ["SYN", "ACK"], seq: 5000, ack: 1001, len: 0 })!),
      "답이 오면 연결됩니다. 주고받는 동안은 계속 이 칸에 있습니다.",
      "The answer completes the connection. It stays here for as long as data flows.",
    ],
    [
      call("close()"),
      () => void cPeer.receive(c.close()),
      "앱이 close 를 부르면 FIN 을 보내고 확인을 기다립니다.",
      "The app calls close: a FIN goes out, and the wait for its ACK begins.",
    ],
    [
      arrival("ACK"),
      () => void c.receive(cPeer.ack()),
      "내 FIN 이 확인됐습니다. 이제 상대의 FIN 을 기다립니다.",
      "My FIN is acknowledged. Now it waits for the peer's FIN.",
    ],
    [
      arrival("FIN"),
      () => void c.receive(cPeer.close()),
      "상대의 FIN 도 왔습니다. 확인을 보내고, 그 확인이 사라질 때를 위해 기다립니다.",
      "The peer's FIN is here too. It answers, then waits in case that answer is lost.",
    ],
    [
      { kind: "timer", label: "2 MSL" },
      () => c.expire(),
      "2 MSL, 조각이 길에 남을 수 있는 시간의 두 배가 지나면 기록을 지웁니다.",
      "After 2 MSL, twice the longest a piece can stay on the road, the record is erased.",
    ],
  ]);

  const s = new Endpoint(5000, "LISTEN");
  const sPeer = new Endpoint(1000);
  let answer = s.ack.bind(s) as () => ReturnType<Endpoint["ack"]> | null;
  const second = walk("server", s, [
    [
      call("listen()"),
      () => undefined,
      "포트를 열고 누가 오기를 기다립니다.",
      "The port is open, waiting for someone to come.",
    ],
    [
      arrival("SYN"),
      () => {
        const synAck = s.receive(sPeer.connect());
        answer = () => sPeer.receive(synAck!);
      },
      "SYN 이 오면 SYN+ACK 로 답하고 마지막 ACK 를 기다립니다.",
      "A SYN arrives: it answers with SYN+ACK and waits for the last ACK.",
    ],
    [
      arrival("ACK"),
      () => void s.receive(answer()!),
      "마지막 ACK 가 와서 연결 완성입니다.",
      "The last ACK arrives, and the connection is complete.",
    ],
    [
      arrival("FIN"),
      () => void sPeer.receive(s.receive(sPeer.close())!),
      "상대가 먼저 닫았습니다. 확인은 바로 가고, 내 앱이 닫기를 기다립니다.",
      "The peer closed first. The ACK goes at once, and my app's close is awaited.",
    ],
    [
      call("close()"),
      () => void s.close(),
      "앱이 close 를 부르면 이쪽의 FIN 이 나갑니다.",
      "The app calls close, and this side's FIN goes out.",
    ],
    [
      arrival("ACK"),
      () => void s.receive(sPeer.receive({ flags: ["FIN", "ACK"], seq: 5001, ack: 1002, len: 0 })!),
      "마지막 확인이 오면 바로 끝입니다. 나중에 닫는 쪽은 기다리는 칸이 없습니다.",
      "The last ACK ends it at once. The side that closes second has no waiting square.",
    ],
  ]);

  const a = Endpoint.established(1000, 5000);
  const b = Endpoint.established(5000, 1000);
  let theirs: ReturnType<Endpoint["close"]>;
  let mine: ReturnType<Endpoint["close"]>;
  const third = walk("client", a, [
    [
      null,
      () => undefined,
      "연결된 상태입니다. 양쪽이 동시에 닫으려 합니다.",
      "Connected, and both sides are about to close at once.",
    ],
    [
      call("close()"),
      () => {
        mine = a.close();
        theirs = b.close();
      },
      "내 FIN 이 나갔습니다. 같은 때에 상대의 FIN 도 출발했습니다.",
      "My FIN is out. At the same moment the peer's FIN has left as well.",
    ],
    [
      arrival("FIN"),
      () => {
        a.receive(theirs);
        b.receive(mine);
      },
      "내 FIN 의 확인보다 상대의 FIN 이 먼저 왔습니다. CLOSING 입니다.",
      "The peer's FIN arrives before the ACK of mine. That is CLOSING.",
    ],
    [
      arrival("ACK"),
      () => void a.receive(b.ack()),
      "내 FIN 이 확인됐습니다. 이제 남은 일은 기다리는 것뿐입니다.",
      "My FIN is acknowledged. All that is left is to wait.",
    ],
    [
      { kind: "timer", label: "2 MSL" },
      () => a.expire(),
      "같은 시간, 2 MSL 이 지나면 끝입니다. 둘 다 먼저 닫아 둘 다 기다렸습니다.",
      "The same 2 MSL passes and it ends. Both closed first, so both had to wait.",
    ],
  ]);

  return [
    { label: say("먼저 닫는 쪽", "Closing first"), frames: first },
    { label: say("나중에 닫는 쪽", "Closing second"), frames: second },
    { label: say("동시에 닫기", "Both at once"), frames: third },
  ];
}
