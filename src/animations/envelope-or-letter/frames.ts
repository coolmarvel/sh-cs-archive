// 봉투만 볼까, 편지까지 읽을까 (NET-022): 주소와 포트만 보는 장비는 연결마다, 요청을 읽는 장비는 요청마다 서버를 고른다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { SERVERS, type ServerId } from "../one-address-many-servers/frames";

export const FROM = "198.51.100.7:41802";
export const TO = "203.0.113.10:80";

export interface ReadState {
  /** 장비가 요청까지 읽나 */
  reads: boolean;
  /** 손님이 연 연결의 수 */
  conns: number;
  /** 장비가 읽은 요청. 읽지 않는 장비면 늘 null */
  request: string | null;
  /** 지금 지나가는 것 */
  moving: { text: string; to: ServerId | "lb" } | null;
  /** 서버로 이어진 선 */
  open: readonly ServerId[];
  /** 서버마다 받은 요청 */
  got: Record<ServerId, number>;
  /** 그림만 맡는 서버가 있나 */
  images: ServerId | null;
  /** 장비가 암호를 푸나 */
  unlock: boolean;
  done: boolean;
}

export const total = (s: ReadState) => SERVERS.reduce((n, id) => n + s.got[id], 0);

/** 연결 conns 개로 온 요청 requests 개를 서버 셋에 나눈다 */
export function share(reads: boolean, conns: number, requests: number): Record<ServerId, number> {
  const got: Record<ServerId, number> = { s1: 0, s2: 0, s3: 0 };
  for (let i = 0; i < requests; i++) {
    // 요청 i 는 연결 i % conns 로 온다. 읽지 않는 장비가 세는 것은 연결의 차례다
    const turn = reads ? i : i % conns;
    got[SERVERS[turn % SERVERS.length]]++;
  }
  return got;
}

export function describe(s: ReadState): string {
  return [
    s.reads ? "reads requests" : "sees addresses and ports only",
    `${s.conns} connection${s.conns === 1 ? "" : "s"}`,
    s.request ? `read ${s.request}` : "",
    s.moving ? `${s.moving.text} to ${s.moving.to}` : "",
    s.open.length ? `open ${s.open.join(",")}` : "",
    `got ${SERVERS.map((id) => s.got[id]).join("/")}`,
    s.images ? `images on ${s.images}` : "",
    s.unlock ? "decrypts" : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<ReadState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const none = { s1: 0, s2: 0, s3: 0 };
  const run = (start: Partial<ReadState>) => {
    const frames: Frame<ReadState>[] = [];
    let s: ReadState = {
      reads: false,
      conns: 0,
      request: null,
      moving: null,
      open: [],
      got: none,
      images: null,
      unlock: false,
      done: false,
      ...start,
    };
    const show = (change: Partial<ReadState>, ko: string, en: string) => {
      s = { ...s, moving: null, request: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    return {
      frames,
      show,
      /** 요청 하나를 읽고 서버로 넘긴다 */
      pass: (path: string, to: ServerId, ko: string, en: string) =>
        show(
          {
            request: `GET ${path}`,
            moving: { text: path, to },
            open: s.open.includes(to) ? s.open : [...s.open, to],
            got: { ...s.got, [to]: s.got[to] + 1 },
          },
          ko,
          en,
        ),
    };
  };

  const envelope = run({});
  envelope.show(
    {},
    "이 장비가 보는 것은 봉투에 적힌 주소와 포트뿐입니다. 안의 요청은 읽지 않습니다.",
    "This balancer sees only what is on the envelope: addresses and ports. It reads no further.",
  );
  envelope.show(
    { conns: 1, moving: { text: "SYN", to: "s1" }, open: ["s1"] },
    "손님이 연결을 하나 엽니다. 장비가 s1 을 고르고, 이 연결은 s1 의 것이 됩니다.",
    "The customer opens one connection. The balancer picks s1, and the connection is s1's.",
  );
  envelope.show(
    { got: share(false, 1, 6), moving: { text: say("요청 6개", "6 requests"), to: "s1" } },
    "이 연결로 요청 여섯이 옵니다. 봉투가 모두 같으니 여섯이 모두 s1 로 갑니다.",
    "Six requests come over it. Their envelopes are all the same, so all six go to s1.",
  );
  envelope.show(
    { conns: 6, open: SERVERS, got: share(false, 6, 6), done: true },
    "연결을 여섯 열어 하나씩 보내면 둘씩 나뉩니다. 이 장비가 나누는 것은 연결입니다.",
    "Open six connections with one request each and they split evenly. It shares connections.",
  );

  const letter = run({ reads: true });
  letter.show(
    { conns: 1, moving: { text: "SYN", to: "lb" } },
    "이 장비는 손님의 연결을 제가 받습니다. 손님과 서버는 곧장 이어지지 않습니다.",
    "This balancer takes the customer's connection itself. Customer and server never connect.",
  );
  letter.pass(
    "/p1",
    "s1",
    "요청을 읽으니 /p1 입니다. s1 을 고르고, 따로 연 연결로 넘깁니다.",
    "It reads the request: /p1. It picks s1 and passes it over a connection of its own.",
  );
  letter.pass(
    "/p2",
    "s2",
    "같은 연결로 온 다음 요청 /p2 는 s2 에게 넘깁니다. 요청마다 새로 고릅니다.",
    "The next request on the same connection, /p2, goes to s2. It picks again for each request.",
  );
  letter.pass(
    "/p3",
    "s3",
    "/p3 는 s3 로 갑니다. 손님 쪽 연결은 하나인데 서버 쪽 연결은 셋입니다.",
    "/p3 goes to s3. One connection on the customer's side, three on the servers' side.",
  );
  letter.show(
    { got: share(true, 1, 6), done: true },
    "여섯을 다 보내면 둘씩 고르게 나뉩니다. 이 장비가 나누는 것은 요청입니다.",
    "After six requests, each server has had two. This balancer shares requests.",
  );

  const path = run({ reads: true, images: "s3", conns: 1 });
  path.show(
    {},
    "그림 파일은 s3 에만 두고, 나머지 일은 s1 과 s2 가 맡기로 했습니다.",
    "Image files are kept on s3 only. s1 and s2 do the rest of the work.",
  );
  path.pass(
    "/img/a.png",
    "s3",
    "/img/a.png 를 달라는 요청입니다. 경로를 읽었으니 그림을 맡은 s3 로 보냅니다.",
    "A request for /img/a.png. Having read the path, the balancer sends it to s3.",
  );
  path.pass(
    "/cart",
    "s1",
    "/cart 는 s1 로 갑니다. 봉투만 보는 장비에게는 이 둘이 똑같아 보입니다.",
    "/cart goes to s1. To a balancer that sees only envelopes, the two look the same.",
  );
  path.show(
    { unlock: true, done: true },
    "대신 편지를 읽으려면 뜯어야 합니다. HTTPS 라면 암호를 장비가 풀어야 합니다.",
    "But to read a letter you must open it. With HTTPS, the balancer has to decrypt it.",
  );

  return [
    { label: say("봉투만 보면", "Envelope only"), frames: envelope.frames },
    { label: say("편지까지 읽으면", "Reading the letter"), frames: letter.frames },
    { label: say("경로로 나누기", "By path"), frames: path.frames },
  ];
}
