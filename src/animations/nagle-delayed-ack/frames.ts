// 네이글 알고리즘과 지연 ACK (NET-014). 시간이 왼쪽에서 오른쪽으로 흐르는 두 줄(클라이언트, 서버) 위의 화살표들.
// 네이글: 확인 안 된 조각이 있으면 작은 조각을 보내지 않고 모은다(RFC 9293 3.7.4).
// 지연 ACK: 자료를 받아도 40 ms 까지 ACK 를 미룬다(리눅스 TCP_DELACK_MIN = HZ/25).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const DELACK = 40;
/** 헤더 40바이트 (IPv4 20 + TCP 20) */
export const HEADER = 40;

export interface Message {
  id: string;
  /** 떠난 시각과 닿은 시각 */
  from: number;
  to: number;
  /** 서버에서 클라이언트로 */
  back: boolean;
  text: string;
  kind: "data" | "ack" | "reply";
}

export interface Wait {
  side: "client" | "server";
  from: number;
  to: number;
  text: string;
}

export interface NagleState {
  /** 줄 전체의 길이와 단위 */
  span: number;
  unit: "ms" | "s";
  messages: readonly Message[];
  waits: readonly Wait[];
  /** 이번 단계의 시각 (가장 늦은 일) */
  now: number;
  /** 끝에 적는 결론 */
  result: string | null;
}

export function describe(s: NagleState): string {
  const ms = s.messages.map(
    (m) => `${m.back ? "server" : "client"} sends ${m.text} at ${m.from} ${s.unit}, in at ${m.to}`,
  );
  const ws = s.waits.map((w) => `${w.side} waits ${w.from} to ${w.to} ${s.unit}: ${w.text}`);
  return [`now ${s.now} ${s.unit}`, ...ms, ...ws, ...(s.result ? [s.result] : [])].join(" | ");
}

/** 한 번에 쓴 바이트를 조각으로 보낼 때 길에 나가는 바이트 */
export const wire = (packets: readonly number[]) =>
  packets.reduce((sum, data) => sum + data + HEADER, 0);

export function scenarios(locale: Locale): Scenario<NagleState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function diagram(span: number, unit: NagleState["unit"]) {
    const frames: Frame<NagleState>[] = [];
    let messages: Message[] = [];
    let waits: Wait[] = [];
    let now = 0;
    let result: string | null = null;
    return {
      frames,
      send: (m: Message) => {
        messages = [...messages, m];
        now = Math.max(now, m.to);
        return m.to;
      },
      /** 한쪽의 기다림은 하나다. 다시 부르면 그만큼 늘어난다 */
      wait: (w: Wait) => {
        waits = [...waits.filter((o) => o.side !== w.side), w];
        now = Math.max(now, w.to);
        return w.to;
      },
      end: (text: string) => {
        result = text;
      },
      snap: (ko: string, en: string) =>
        frames.push({
          state: { span, unit, messages, waits, now, result },
          caption: say(ko, en),
        }),
    };
  }

  // 1. RFC 896 이 든 예: 왕복 5초, 0.2초마다 한 글자
  const rtt = 5;
  const every = 0.2;
  const typing = diagram(10, "s");
  typing.snap(
    "0.2초마다 한 글자씩 칩니다. 왕복이 5초나 되는 느린 길입니다.",
    "Someone types one letter every 0.2 s. The road is slow: a round trip takes 5 s.",
  );
  typing.send({
    id: "first",
    from: 0,
    to: rtt / 2,
    back: false,
    text: say("1자", "1 char"),
    kind: "data",
  });
  const hold = (to: number) => {
    const n = Math.ceil(to / every) - 1;
    typing.wait({ side: "client", from: 0, to, text: say(`${n}자 모음`, `${n} chars held`) });
    return n;
  };
  hold(rtt / 2);
  typing.snap(
    "첫 글자는 바로 떠납니다. 글자는 1바이트인데 앞에 붙는 헤더가 40바이트입니다.",
    "The first letter leaves at once: 1 byte of text behind 40 bytes of headers.",
  );
  typing.send({ id: "ack", from: rtt / 2, to: rtt, back: true, text: "ACK", kind: "ack" });
  const typed = hold(rtt);
  typing.snap(
    "ACK 가 오는 5초 동안 친 24자는 보내지 않고 모읍니다. 네이글 알고리즘입니다.",
    "For the 5 s until the ACK, the next 24 letters are held back. That is Nagle's algorithm.",
  );
  typing.send({
    id: "rest",
    from: rtt,
    to: rtt * 1.5,
    back: false,
    text: say(`${typed}자`, `${typed}`),
    kind: "data",
  });
  typing.snap(
    "ACK 가 오자 모은 24자가 패킷 하나로 떠납니다.",
    "The ACK arrives, and the 24 letters leave together in one packet.",
  );
  const many = Array.from({ length: typed + 1 }, () => 1);
  typing.end(
    say(
      `${wire(many)} -> ${wire([1, typed])} 바이트`,
      `${wire(many)} -> ${wire([1, typed])} bytes`,
    ),
  );
  typing.snap(
    "하나씩 보냈으면 패킷 25개, 1025바이트입니다. 모으니 2개, 105바이트입니다.",
    "One by one it takes 25 packets and 1025 bytes. Together: 2 packets and 105 bytes.",
  );

  // 2. 쓰기 둘 뒤에 응답을 기다리는 요청. 왕복 40 ms
  const half = 20;
  const slow = diagram(120, "ms");
  slow.snap(
    "이번에는 왕복 40 ms 입니다. 요청의 헤더와 본문을 write 두 번으로 나눠 씁니다.",
    "Now a 40 ms round trip. The app writes the header and the body in two write() calls.",
  );
  const at = slow.send({
    id: "head",
    from: 0,
    to: half,
    back: false,
    text: say("헤더", "head"),
    kind: "data",
  });
  const held = (to: number) =>
    slow.wait({ side: "client", from: 0, to, text: say("본문 붙듦", "body held") });
  held(at);
  slow.snap(
    "헤더는 바로 갑니다. 본문은 헤더의 ACK 가 올 때까지 네이글이 붙듭니다.",
    "The header leaves at once. Nagle holds the body until the header's ACK comes back.",
  );
  const acked = slow.wait({
    side: "server",
    from: at,
    to: at + DELACK,
    text: say("ACK 미룸", "ACK delayed"),
  });
  held(acked);
  slow.snap(
    "서버는 본문이 없어 답을 못 합니다. ACK 도 응답에 실으려고 40 ms 를 미룹니다.",
    "Without the body the server cannot answer, and it delays the ACK 40 ms to join a reply.",
  );
  const back = slow.send({
    id: "ack",
    from: acked,
    to: acked + half,
    back: true,
    text: "ACK",
    kind: "ack",
  });
  held(back);
  slow.snap(
    "서로 기다리던 끝에 지연 ACK 가 떠납니다. 80 ms 에야 본문이 풀려납니다.",
    "Each was waiting for the other. The delayed ACK leaves, and at 80 ms the body is free.",
  );
  const body = slow.send({
    id: "body",
    from: back,
    to: back + half,
    back: false,
    text: say("본문", "body"),
    kind: "data",
  });
  const done = slow.send({
    id: "reply",
    from: body,
    to: body + half,
    back: true,
    text: say("응답", "reply"),
    kind: "reply",
  });
  slow.end(say(`${done} ms: 왕복 3번 시간`, `${done} ms: 3 round trips`));
  slow.snap(
    "본문이 가고 응답이 옵니다. 왕복 한 번이면 될 일이 120 ms 걸렸습니다.",
    "The body goes, the reply comes: 120 ms for something one round trip could do.",
  );

  // 3. 네이글을 끄거나, 한 번에 쓰거나
  const fast = diagram(120, "ms");
  fast.snap(
    "같은 요청입니다. 고치는 길은 둘이고, 먼저 TCP_NODELAY 로 네이글을 끕니다.",
    "The same request. There are two cures. First: switch Nagle off with TCP_NODELAY.",
  );
  fast.send({
    id: "head",
    from: 0,
    to: half,
    back: false,
    text: say("헤더", "head"),
    kind: "data",
  });
  fast.send({
    id: "body",
    from: 0,
    to: half,
    back: false,
    text: say("본문", "body"),
    kind: "data",
  });
  fast.snap(
    "본문이 ACK 를 기다리지 않고 헤더 바로 뒤를 따라갑니다.",
    "The body does not wait for an ACK. It follows right behind the header.",
  );
  fast.send({
    id: "reply",
    from: half,
    to: half * 2,
    back: true,
    text: say("응답", "reply"),
    kind: "reply",
  });
  fast.snap(
    "요청이 다 왔으니 서버가 바로 답합니다. 왕복 한 번 만에 끝납니다.",
    "The whole request is there, so the server replies at once. One round trip is enough.",
  );
  const single = diagram(120, "ms");
  single.send({
    id: "head",
    from: 0,
    to: half,
    back: false,
    text: say("둘 다", "both"),
    kind: "data",
  });
  single.send({
    id: "reply",
    from: half,
    to: half * 2,
    back: true,
    text: say("응답", "reply"),
    kind: "reply",
  });
  single.end("120 ms -> 40 ms");
  single.snap(
    "더 나은 길은 둘을 write 한 번으로 쓰는 것입니다. 패킷도 하나로 줍니다.",
    "Better still: write both with one write(). Then it is one packet as well.",
  );

  return [
    { label: say("모아 보내기", "Typing"), frames: typing.frames },
    { label: say("120 ms 멈춤", "120 ms stall"), frames: slow.frames },
    { label: say("고치기", "The cure"), frames: [...fast.frames, ...single.frames] },
  ];
}
