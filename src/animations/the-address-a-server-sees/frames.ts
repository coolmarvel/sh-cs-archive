// 서버가 보는 손님의 주소 (NET-022): 장비가 연결을 새로 열면 보낸 쪽은 장비가 된다. 손님의 주소를 첫 줄에 적어 넘기는 약속이 PROXY protocol 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Guest = "a" | "b" | "x";
export const ADDRESS: Record<Exclude<Guest, "x">, string> = {
  a: "198.51.100.7",
  b: "198.51.100.8",
};
/** 장비가 서버 쪽으로 쓰는 주소 */
export const PEER = "10.0.0.1";
/** 장비를 거치지 않은 남의 진짜 주소와, 첫 줄에 지어낸 주소 */
export const STRANGER = "198.51.100.66";
export const FAKE = "192.0.2.99";
export const TALK = "GET / HTTP/1.1";

/** 연결의 첫 줄. 보낸 주소, 받는 주소, 보낸 포트, 받는 포트의 차례다 */
export const firstLine = (from: string, port = 40001) =>
  `PROXY TCP4 ${from} 203.0.113.10 ${port} 80`;

export interface Seen {
  /** 접속 기록에 남는 주소. 400 으로 거절한 연결도 보낸 쪽(장비)으로 남는다. 첫 줄이 없어 끊은 연결은 접속이 아니라 오류로 적혀 null */
  address: string | null;
  verdict: "ok" | "400" | "cut";
}

/** 서버가 연결을 받아 손님의 주소를 정하는 일. reads 는 첫 줄을 읽기로 했나 */
export function receive(reads: boolean, line: string | null): Seen {
  if (reads) {
    if (!line) return { address: null, verdict: "cut" };
    return { address: line.split(" ")[2], verdict: "ok" };
  }
  return { address: PEER, verdict: line ? "400" : "ok" };
}

export interface GuestState {
  /** 지금 연결한 이. x 는 장비를 거치지 않은 남 */
  who: Guest | null;
  /** 밖에 있는 이가 손님 b 인가, 남인가 */
  stranger: boolean;
  /** 서버가 첫 줄을 읽기로 했나 */
  reads: boolean;
  /** 이 연결로 온 첫 줄. 없으면 손님의 말만 */
  line: string | null;
  /** 서버가 이 연결을 다 읽었나 */
  read: boolean;
  verdict: Seen["verdict"] | null;
  log: readonly string[];
  /** 서버가 막은 주소 */
  blocked: string | null;
  done: boolean;
}

export function describe(s: GuestState): string {
  return [
    s.who ? `${s.who === "x" ? "stranger" : ADDRESS[s.who]} connects` : "nobody connects",
    s.reads ? "server reads the first line" : "",
    s.line ? `first line: ${s.line}` : "",
    s.verdict && s.verdict !== "ok" ? `verdict ${s.verdict}` : "",
    `log ${s.log.join(" ") || "empty"}`,
    s.blocked ? `blocked ${s.blocked}` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<GuestState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (start: Partial<GuestState>) => {
    const frames: Frame<GuestState>[] = [];
    let s: GuestState = {
      who: null,
      stranger: false,
      reads: false,
      line: null,
      read: false,
      verdict: null,
      log: [],
      blocked: null,
      done: false,
      ...start,
    };
    const show = (change: Partial<GuestState>, ko: string, en: string) => {
      s = { ...s, who: null, line: null, read: false, verdict: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return {
      frames,
      show,
      /** 연결 하나를 서버가 받아 기록까지 남긴다 */
      take: (
        who: Guest,
        line: string | null,
        ko: string,
        en: string,
        more: Partial<GuestState> = {},
      ) => {
        const { address, verdict } = receive(more.reads ?? s.reads, line);
        show(
          { who, line, read: true, verdict, log: address ? [...s.log, address] : s.log, ...more },
          ko,
          en,
        );
      },
    };
  };

  const same = run({});
  same.show(
    {},
    "손님 둘이 저마다 제 주소로 접속하려 합니다. 장비가 받아 s1 로 넘깁니다.",
    "Two customers, each with an address of their own. The balancer passes both on to s1.",
  );
  same.take(
    "a",
    null,
    "장비가 s1 로 연결을 새로 엽니다. s1 이 보는 보낸 쪽은 장비의 주소 10.0.0.1 입니다.",
    "The balancer opens a new connection to s1. The source s1 sees is the balancer, 10.0.0.1.",
  );
  same.take(
    "b",
    null,
    "다른 손님이 와도 기록은 똑같습니다. 두 사람이 한 사람으로 보입니다.",
    "Another customer comes, and the log says the same. Two people look like one.",
  );
  same.show(
    { blocked: PEER, done: true },
    "말썽인 손님을 막으려고 10.0.0.1 을 막으면 모두가 막힙니다.",
    "Block 10.0.0.1 to stop one troublemaker, and everybody is blocked.",
  );

  const told = run({ reads: true });
  told.show(
    {},
    "장비와 s1 이 약속을 합니다. 연결마다 첫 줄에 손님의 주소를 적기로 합니다.",
    "The balancer and s1 agree: the first line of every connection names the customer.",
  );
  told.show(
    { who: "a", line: firstLine(ADDRESS.a) },
    "장비가 첫 줄에 손님의 주소와 포트를 적어 보냅니다. 손님의 말은 그 뒤에 잇습니다.",
    "The balancer sends a line with the customer's address and port, then the customer's words.",
  );
  told.take(
    "a",
    firstLine(ADDRESS.a),
    "s1 은 첫 줄을 떼어 읽고 기록에 198.51.100.7 을 적습니다. 나머지만 손님의 말입니다.",
    "s1 takes off the first line and logs 198.51.100.7. Only the rest is the customer's.",
  );
  told.take(
    "b",
    firstLine(ADDRESS.b, 40002),
    "다른 손님은 198.51.100.8 로 남습니다. 두 사람이 다시 둘로 보입니다.",
    "The other customer is logged as 198.51.100.8. Two people look like two again.",
    { done: true },
  );

  const broken = run({ stranger: true });
  broken.take(
    "a",
    firstLine(ADDRESS.a),
    "약속을 모르는 서버는 첫 줄도 손님의 말로 압니다. 뜻을 몰라 400 으로 거절합니다.",
    "A server that knows nothing of this takes the line for the customer's words and answers 400.",
  );
  broken.take(
    "a",
    null,
    "거꾸로 s1 만 약속을 켜면, 첫 줄이 없는 연결을 s1 이 끊습니다. 함께 켜야 합니다.",
    "If only s1 turns it on, s1 cuts connections without the line. Both sides must switch.",
    { reads: true },
  );
  broken.show(
    { who: "x", line: firstLine(FAKE) },
    "이번에는 남이 장비를 거치지 않고 곧장 와서, 첫 줄에 192.0.2.99 라고 지어냅니다.",
    "Now a stranger goes around the balancer and makes up a first line saying 192.0.2.99.",
  );
  broken.take(
    "x",
    firstLine(FAKE),
    "s1 은 적힌 대로 믿습니다. 그래서 장비에게서 온 연결만 받게 막아 두어야 합니다.",
    "s1 believes what it reads. So it must accept connections from the balancer only.",
    { done: true },
  );

  return [
    { label: say("모두 한 사람", "All one person"), frames: same.frames },
    { label: say("첫 줄에 적기", "A first line"), frames: told.frames },
    { label: say("약속이 어긋나면", "When it goes wrong"), frames: broken.frames },
  ];
}
