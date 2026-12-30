// HTTP/3 (NET-018, CASE-721): 연결을 여는 왕복 둘이 하나로, 길을 알게 되는 법, 조각 하나를 잃을 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LAB } from "../first-visit/frames";
import { total, visit, type Leg, type Version } from "../first-visit/visit";
import { FILES, PIECES, done, handed } from "./order";

export const VERSIONS: readonly Version[] = ["h2", "h3"];
export const LOST = "A1";

/** 두 방문이 저마다 지나온 구간. 이름 묻기는 끝난 뒤이다 */
interface Race {
  view: "race";
  turn: number;
}

/** 브라우저가 HTTP/3 을 알게 되는 길. door 는 지금 두드리는 문 */
interface Finding {
  view: "finding";
  door: "tcp" | "udp" | null;
  /** 그 문으로 지금 오가는 말 */
  word: "ask" | "page" | "none";
  /** 적어 둔 것과 그것을 알려 준 곳 */
  note: "header" | "dns" | null;
  blocked: boolean;
}

/** 조각 하나를 잃을 때. here 는 도착한 조각, passed 는 프로그램에 건넨 것까지 보이는 판 */
interface Losing {
  view: "losing";
  here: readonly string[];
  lost: boolean;
  passed: readonly Version[];
  sum: boolean;
}

export type Http3State = Race | Finding | Losing;

/** 이 차례까지 지나온 구간 */
export const ran = (version: Version, turn: number) =>
  visit(LAB, version)
    .filter(({ leg }) => leg !== "dns")
    .slice(0, turn);
/** 이 차례에 새로 지나간 구간 */
export const nowOf = (version: Version, turn: number): Leg | undefined =>
  ran(version, turn)[turn - 1]?.leg;

/** 요청을 보낸 때부터 파일마다 다 받기까지 (ms). 잃은 조각은 왕복 한 번 뒤에 다시 온다 */
export function waits(version: Version): Record<string, number> {
  const first = new Set(PIECES.map(({ id }) => id).filter((id) => id !== LOST));
  const early = done(handed(version, first));
  return Object.fromEntries(FILES.map((f) => [f, LAB.rtt * (early.includes(f) ? 1 : 2)]));
}

export function describe(s: Http3State): string {
  if (s.view === "race")
    return VERSIONS.map((version) => {
      const last = ran(version, s.turn).at(-1);
      return `${version}: ${last ? `${last.leg} until ${last.until}` : `start at ${LAB.dns}`}`;
    }).join(" | ");
  if (s.view === "finding")
    return `door ${s.door ?? "none"}, ${s.word}, note ${s.note ?? "empty"}${s.blocked ? ", udp blocked" : ""}`;
  if (s.sum)
    return VERSIONS.map((version) => `${version}: ${JSON.stringify(waits(version))}`).join(" | ");
  return [
    `here ${s.here.join(" ") || "nothing"}${s.lost ? ` (${LOST} lost)` : ""}`,
    ...s.passed.map(
      (version) =>
        `${version} hands over ${
          handed(version, new Set(s.here))
            .map(({ id }) => id)
            .join(" ") || "nothing"
        }`,
    ),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<Http3State>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const [slow, fast] = VERSIONS.map((version) => total(LAB, version));

  const race: Frame<Http3State>[] = [
    say(
      "둘 다 주소를 막 받았습니다. 80 ms 입니다. 왼쪽은 HTTP/2, 오른쪽은 HTTP/3 입니다.",
      "Both have just received the address, at 80 ms. HTTP/2 is on the left, HTTP/3 on the right.",
    ),
    say(
      "왼쪽은 TCP 연결만 열었습니다. 오른쪽은 연결을 열며 열쇠까지 함께 맞췄습니다.",
      "The left has only opened a TCP connection. The right opened one and agreed on keys as well.",
    ),
    say(
      "왼쪽은 이제야 열쇠를 맞춥니다. 오른쪽은 벌써 요청을 보내 첫 글자를 받았습니다.",
      "The left is only now agreeing on keys. The right has asked and already has the first byte.",
    ),
    say(
      `왼쪽이 요청을 보냅니다. 오른쪽은 나머지까지 받아 ${fast} ms 에 끝났습니다.`,
      `The left sends its request. The right has received the rest too and is done at ${fast} ms.`,
    ),
    say(
      `왼쪽은 ${slow} ms 에 끝났습니다. 줄어든 ${slow - fast} ms 는 왕복 한 번입니다.`,
      `The left is done at ${slow} ms. The ${slow - fast} ms saved is one round trip.`,
    ),
  ].map((caption, turn) => ({ state: { view: "race", turn }, caption }));

  const start: Finding = {
    view: "finding",
    door: null,
    word: "none",
    note: null,
    blocked: false,
  };
  const finding: Frame<Http3State>[] = [
    {
      state: start,
      caption: say(
        "브라우저는 이 사이트가 HTTP/3 을 하는지 모릅니다. 적어 둔 것이 없습니다.",
        "The browser does not know whether this site speaks HTTP/3. It has nothing noted down.",
      ),
    },
    {
      state: { ...start, door: "tcp", word: "ask" },
      caption: say(
        "그래서 https 의 기본 문인 TCP 443번으로 갑니다. 이번 방문은 HTTP/2 입니다.",
        "So it goes to TCP port 443, the usual door for https. This visit uses HTTP/2.",
      ),
    },
    {
      state: { ...start, door: "tcp", word: "page", note: "header" },
      caption: say(
        "페이지와 함께 온 Alt-Svc 헤더가 UDP 443번 문을 알려 줍니다. 하루 동안 적어 둡니다.",
        "The Alt-Svc header that came with the page names UDP port 443. It is noted for one day.",
      ),
    },
    {
      state: { ...start, door: "udp", word: "ask", note: "header" },
      caption: say(
        "다음에 연결할 때는 적어 둔 문으로 갑니다. 왕복이 하나 줄어듭니다.",
        "The next time it connects, it goes to the door it noted. That saves one round trip.",
      ),
    },
    {
      state: { ...start, door: "udp", word: "ask", note: "dns" },
      caption: say(
        "이름을 물을 때 DNS 가 함께 알려 주기도 합니다. 그러면 첫 방문부터 이 문으로 갈 수 있습니다.",
        "DNS can also say so when asked for the name. Then even the first visit can use this door.",
      ),
    },
    {
      state: { ...start, door: "tcp", word: "ask", note: "header", blocked: true },
      caption: say(
        "UDP 를 막는 망도 있습니다. 답이 없으면 브라우저는 TCP 문으로 돌아갑니다.",
        "Some networks block UDP. When no answer comes, the browser goes back to the TCP door.",
      ),
    },
  ];

  const all = PIECES.map(({ id }) => id);
  const rest = all.filter((id) => id !== LOST);
  const lose: Losing = { view: "losing", here: [], lost: false, passed: [], sum: false };
  const losing: Frame<Http3State>[] = [
    {
      state: lose,
      caption: say(
        "파일 셋을 한 연결로 받습니다. 서버가 조각 여섯을 차례로 보냈습니다.",
        "Three files arrive over one connection. The server has sent six pieces, one after another.",
      ),
    },
    {
      state: { ...lose, here: rest, lost: true },
      caption: say(
        "맨 앞의 A1 이 길에서 사라졌습니다. 나머지 다섯은 브라우저의 컴퓨터에 닿았습니다.",
        "A1, the very first one, was lost on the way. The other five reached the browser's computer.",
      ),
    },
    {
      state: { ...lose, here: rest, lost: true, passed: ["h2"] },
      caption: say(
        "TCP 는 여섯을 한 줄로 셉니다. 맨 앞이 비어, 와 있는 다섯도 건네지 않습니다.",
        "TCP counts all six as one line. The front is missing, so it hands over none of the five.",
      ),
    },
    {
      state: { ...lose, here: rest, lost: true, passed: ["h2", "h3"] },
      caption: say(
        "QUIC 은 파일마다 따로 셉니다. B 와 C 는 바로 건네고, A 만 기다립니다.",
        "QUIC counts each file on its own. B and C are handed over right away; only A has to wait.",
      ),
    },
    {
      state: { ...lose, here: all, passed: ["h2", "h3"] },
      caption: say(
        "왕복 한 번 뒤에 A1 이 다시 왔습니다. 이제야 HTTP/2 는 셋을 한꺼번에 건넵니다.",
        "One round trip later A1 arrives again. Only now does HTTP/2 hand over all three.",
      ),
    },
    {
      state: { ...lose, here: all, passed: ["h2", "h3"], sum: true },
      caption: say(
        "요청한 때부터의 시간입니다. 조각 하나에 HTTP/2 는 셋이, HTTP/3 은 하나가 늦었습니다.",
        "Time since the request. One piece delayed all three files in HTTP/2, but only one in HTTP/3.",
      ),
    },
  ];

  return [
    { label: say("왕복 하나 줄이기", "One round trip less"), frames: race },
    { label: say("길을 알게 되는 법", "Learning the way"), frames: finding },
    { label: say("조각을 잃으면", "When a piece is lost"), frames: losing },
  ];
}
