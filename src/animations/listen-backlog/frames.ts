// accept 를 기다리는 줄 (NET-001): 핸드셰이크는 커널이 끝내고, accept 는 맨 앞 연결을 꺼낼 뿐이다.
// 둘째 시나리오는 답하지 않는 SYN 이 쏟아질 때(SYN 플러드)와 SYN 쿠키. 칸 수 4 는 그림을 위해 줄인 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const SLOTS = 4;

/** 듣는 소켓 하나에 딸린 두 줄 */
export class Listener {
  /** SYN 만 받은, 반쯤 맺어진 요청 */
  half: string[] = [];
  /** 다 맺어져 accept 를 기다리는 연결 (앞이 0번) */
  ready: string[] = [];
  constructor(private readonly cookies = false) {}

  /** 칸에 적었나, 적지 않고 쿠키로 답했나, 버렸나 */
  syn(id: string): "stored" | "cookie" | "dropped" {
    if (this.half.length < SLOTS) {
      this.half.push(id);
      return "stored";
    }
    return this.cookies ? "cookie" : "dropped";
  }
  /** 마지막 ACK. 쿠키가 든 ACK 면 적어 둔 것이 없어도 연결을 만든다 */
  ack(id: string, cookie = false): boolean {
    if (!this.half.includes(id) && !(this.cookies && cookie)) return false;
    this.half = this.half.filter((x) => x !== id);
    this.ready.push(id);
    return true;
  }
  accept(): string | undefined {
    return this.ready.shift();
  }
}

export interface BacklogState {
  half: string[];
  ready: string[];
  /** accept 로 꺼내 앱이 가진 연결들 */
  app: string[];
  /** 칸에 들어가지 못하고 문 앞에 있는 것: 버려진 SYN, 또는 쿠키를 들고 돌아가는 답 */
  outside: { id: string; what: "dropped" | "cookie" } | null;
  flood: boolean;
  /** 이번에 움직인 것 */
  now: string | null;
}

export function describe(s: BacklogState): string {
  return `half-open ${s.half.length ? s.half.join(" ") : "none"} | ready ${s.ready.length ? s.ready.join(" ") : "none"} | app ${s.app.join(" ") || "none"}${s.outside ? ` | ${s.outside.id} ${s.outside.what}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<BacklogState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(listener: Listener, flood: boolean) {
    const frames: Frame<BacklogState>[] = [];
    const app: string[] = [];
    return {
      frames,
      take() {
        const id = listener.accept()!;
        app.push(id);
        return id;
      },
      push(
        now: string | null,
        ko: string,
        en: string,
        outside: BacklogState["outside"] = null,
        from: Listener = listener,
      ) {
        frames.push({
          state: {
            half: [...from.half],
            ready: [...from.ready],
            app: [...app],
            outside,
            flood,
            now,
          },
          caption: say(ko, en),
        });
      },
    };
  }

  const server = new Listener();
  const a = story(server, false);
  a.push(
    null,
    "앱이 포트를 열면 운영체제가 줄 둘을 둡니다. 여기서는 네 칸씩만 그렸습니다.",
    "When an app opens a port, the OS keeps two lines. Here each has just four slots.",
  );
  server.syn("A");
  a.push(
    "A",
    "손님 A 의 SYN 을 위 줄에 적습니다. 마지막 ACK 를 기다리는 요청의 줄입니다.",
    "Client A's SYN goes in the top line: requests still waiting for the last ACK.",
  );
  server.ack("A");
  a.push(
    "A",
    "ACK 가 오면 완성된 연결이 되어 아래 줄에 섭니다. 앱은 한 일이 없습니다.",
    "The ACK makes it a finished connection, and it moves down. The app did nothing.",
  );
  server.syn("B");
  server.ack("B");
  a.push(
    "B",
    "손님 B 도 맺어져 그 뒤에 섭니다. 둘의 connect 는 이미 성공했습니다.",
    "Client B completes too and lines up behind. Both connect calls have already succeeded.",
  );
  a.push(
    a.take(),
    "이제야 앱이 accept 를 부릅니다. 먼저 온 A 를 꺼내 받을 뿐입니다.",
    "Only now does the app call accept. It simply takes A, who came first, off the line.",
  );
  a.push(
    a.take(),
    "한 번 더 부르면 B 입니다. 연결은 운영체제가 맺고, 앱은 꺼내 씁니다.",
    "Call it again and B comes out. The OS makes the connections, the app picks them up.",
  );

  const plain = new Listener();
  const b = story(plain, true);
  b.push(
    null,
    "공격자가 있습니다. SYN 만 보내고 마지막 ACK 는 보내지 않을 생각입니다.",
    "An attacker. It plans to send SYNs and never the last ACK.",
  );
  for (let i = 1; i <= SLOTS; i++) plain.syn(`x${i}`);
  b.push(
    "x",
    "ACK 를 기다리는 요청이 위 줄의 네 칸을 모두 차지합니다.",
    "Requests waiting for an ACK take all four slots of the top line.",
  );
  const refused = plain.syn("A");
  b.push(
    "A",
    "진짜 손님 A 의 SYN 은 적을 칸이 없어 버려집니다.",
    "There is no slot for the SYN of A, a real client, so it is dropped.",
    refused === "dropped" ? { id: "A", what: "dropped" } : null,
  );
  // 같은 처지에서 SYN 쿠키를 켠 서버
  const cookies = new Listener(true);
  for (let i = 1; i <= SLOTS; i++) cookies.syn(`x${i}`);
  const answered = cookies.syn("A");
  b.push(
    "A",
    "SYN 쿠키를 켜면, 적는 대신 A 의 정보를 답의 시작 번호에 담아 보냅니다.",
    "With SYN cookies, A's details are not stored but packed into the answer's number.",
    answered === "cookie" ? { id: "A", what: "cookie" } : null,
    cookies,
  );
  cookies.ack("A", true);
  b.push(
    "A",
    "A 의 ACK 에 그 번호가 돌아오면, 거기서 정보를 되찾아 연결을 만듭니다.",
    "A's ACK brings that number back, and the server rebuilds the connection from it.",
    null,
    cookies,
  );
  b.push(
    null,
    "위 줄은 아직 꽉 차 있지만 진짜 손님은 들어옵니다. 쿠키는 칸을 쓰지 않습니다.",
    "The top line is still full, yet real clients get in. A cookie takes no slot.",
    null,
    cookies,
  );

  return [
    { label: say("accept 전에", "Before accept"), frames: a.frames },
    { label: say("SYN 플러드", "SYN flood"), frames: b.frames },
  ];
}
