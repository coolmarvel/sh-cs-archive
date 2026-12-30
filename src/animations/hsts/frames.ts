// HSTS (NET-018, CASE-718): http 로 적힌 주소가 언제 https 로 바뀌나. 끝의 표는 실험에서 잰 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const HOST = "www.example.com";
/** 헤더의 max-age (초). 날로는 365일 */
export const MAX_AGE = 31_536_000;
const DAYS = MAX_AGE / 86_400;
/** 리졸버가 이름을 기억할 때, 페이지를 다 받을 때까지. 번갈아 다섯 번 잰 가운데 값 */
export const MEASURED = {
  redirect: { plain: 1, connections: 2, ms: 714 },
  record: { plain: 0, connections: 1, ms: 493 },
} as const;

export type Scheme = "http" | "https";
/** 브라우저가 이 이름을 어떻게 아나: 모름, 다녀와서 적어 둠, 브라우저에 실려 옴 */
export type Known = "nothing" | "record" | "preload";

/** http 로 적힌 주소에 먼저 쓸 스킴과, 그것이 막혔을 때 물러날 스킴 */
export function plan(known: Known, httpsFirst: boolean): { first: Scheme; retreat: Scheme | null } {
  if (known !== "nothing") return { first: "https", retreat: null };
  return httpsFirst ? { first: "https", retreat: "http" } : { first: "http", retreat: null };
}

export interface HstsState {
  /** 주소창의 스킴 */
  scheme: Scheme;
  /** 이번 단계에 스킴이 바뀌었나 */
  turned: boolean;
  /** 기록의 남은 날. 기록이 없으면 null */
  days: number | null;
  /** 이번 단계에 기록을 보거나 적었나 */
  noted: boolean;
  /** 오가는 말. knock 은 막혀서 답을 못 받는 연결 요청이다 */
  talk: { what: "knock" | "get" | "moved" | "page" | "forged"; over: Scheme } | null;
  /** 공유기가 남의 손에 있나. 443번으로 가는 길을 막는다 */
  hijacked: boolean;
  screen: "page" | "forged" | "error" | null;
  table: "cost" | "known" | null;
}

export const isAnswer = ({ what }: NonNullable<HstsState["talk"]>) =>
  what !== "get" && what !== "knock";

export function describe(s: HstsState): string {
  return [
    `${s.scheme}://${HOST}${s.turned ? " (just changed)" : ""}`,
    s.days === null ? "no record" : `record ${s.days} days`,
    ...(s.hijacked ? ["router hijacked, 443 blocked"] : []),
    ...(s.talk ? [`${s.talk.what} over ${s.talk.over}`] : []),
    `screen ${s.screen ?? "empty"}`,
    ...(s.table === "cost"
      ? Object.entries(MEASURED).map(
          ([path, m]) => `${path}: ${m.plain} plain, ${m.connections} connections, ${m.ms} ms`,
        )
      : []),
    ...(s.table === "known"
      ? (["nothing", "record", "preload"] as const).map(
          (known) => `${known}: if blocked ${plan(known, true).retreat ?? "stop"}`,
        )
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<HstsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function story(first: Partial<HstsState>) {
    const frames: Frame<HstsState>[] = [];
    let now: HstsState = {
      scheme: "http",
      turned: false,
      days: null,
      noted: false,
      talk: null,
      hijacked: false,
      screen: null,
      table: null,
      ...first,
    };
    return {
      frames,
      show: (next: Partial<HstsState>, ko: string, en: string) => {
        const scheme = next.scheme ?? now.scheme;
        now = { ...now, noted: false, talk: null, ...next, turned: scheme !== now.scheme };
        frames.push({ state: now, caption: say(ko, en) });
      },
    };
  }

  const first = story({});
  first.show(
    {},
    "주소가 http:// 로 시작합니다. 이 이름은 처음이라 브라우저에 기록이 없습니다.",
    "The address starts with http://. This name is new, so the browser has no record of it.",
  );
  first.show(
    { talk: { what: "get", over: plan("nothing", false).first } },
    "https 를 먼저 해 보지 않으면 80번 문으로 갑니다. 가운데에서 읽고 고칠 수 있습니다.",
    "Unless https is tried first, it goes to door 80. Anyone in between can read and change it.",
  );
  first.show(
    { talk: { what: "moved", over: "http" } },
    "서버는 페이지 대신 301 을 줍니다. 같은 이름의 https 로 다시 오라는 말입니다.",
    "Instead of the page the server sends a 301: come back to the same name over https.",
  );
  first.show(
    { scheme: "https", talk: { what: "get", over: "https" } },
    "주소가 https:// 로 바뀌고 443번 문으로 새로 갑니다. 이제 가운데에서는 못 읽습니다.",
    "The address becomes https:// and a new connection goes to door 443. Nobody in between can read it.",
  );
  first.show(
    { talk: { what: "page", over: "https" }, screen: "page" },
    "페이지에 HSTS 헤더가 붙어 옵니다. 앞으로 1년은 https 로만 오라는 말입니다.",
    "The page comes with an HSTS header. It says: for the next year, come over https only.",
  );
  first.show(
    { days: DAYS, noted: true },
    "브라우저가 이름과 남은 날을 적어 둡니다. 여기까지 평문 요청이 한 번 나갔습니다.",
    "The browser notes the name and the days left. It took one unencrypted request to get here.",
  );

  const again = story({ days: DAYS - 5 });
  again.show(
    {},
    "닷새 뒤 같은 http:// 링크를 눌렀습니다. 이번에는 기록이 360일 남아 있습니다.",
    "Five days later you click the same http:// link. Now there is a record with 360 days left.",
  );
  again.show(
    { scheme: plan("record", false).first, noted: true },
    "보내기 전에 기록부터 봅니다. 이름이 있으니 http 를 https 로 바꿉니다.",
    "Before sending anything the browser checks its records. The name is there: http becomes https.",
  );
  again.show(
    { talk: { what: "get", over: "https" } },
    "곧장 443번 문으로 갑니다. 80번 문으로는 글자 하나 나가지 않습니다.",
    "It goes straight to door 443. Not a single byte is sent to door 80.",
  );
  again.show(
    { talk: { what: "page", over: "https" }, screen: "page", days: DAYS, noted: true },
    "헤더가 또 붙어 옵니다. 남은 날을 다시 365일로 적습니다. 올 때마다 새로 셉니다.",
    "The header comes again, so the record goes back to 365 days. Every visit renews it.",
  );
  again.show(
    { table: "cost" },
    "301 은 평문이 나간 뒤에 바꾸고, 기록은 나가기 전에 바꿉니다. 그래서 더 빠르기도 합니다.",
    "A 301 changes the scheme after a plain request; a record does it before. That is faster too.",
  );

  const block = story({ hijacked: true });
  block.show(
    {},
    "이번에는 공유기가 남의 손에 있습니다. 443번으로 가는 길을 막아 두었습니다.",
    "This time someone else controls the router, and has blocked the way to door 443.",
  );
  const { first: tries, retreat } = plan("nothing", true);
  block.show(
    { scheme: tries, talk: { what: "knock", over: tries } },
    "요즘 크롬은 http 로 적힌 링크도 https 를 먼저 해 봅니다. 막혀서 답이 없습니다.",
    "Chrome now tries https first even for a link that says http. It is blocked, so no answer comes.",
  );
  block.show(
    { scheme: retreat!, talk: { what: "get", over: retreat! } },
    "기록이 없으면 http 로 물러날 수 있습니다. 그러면 암호화하지 않은 요청이 나갑니다.",
    "With no record, the browser may fall back to http. Then an unencrypted request goes out.",
  );
  block.show(
    { talk: { what: "forged", over: "http" }, screen: "forged" },
    "가운데에서 제 마음대로 고친 페이지를 줍니다. 크롬은 먼저 묻지만, 누르면 열립니다.",
    "Whoever is in between hands over an altered page. Chrome asks first, but one click opens it.",
  );
  block.show(
    {
      scheme: plan("record", true).first,
      days: DAYS - 5,
      noted: true,
      talk: { what: "knock", over: "https" },
      screen: "error",
    },
    "기록이 있었다면 다릅니다. 막혀도 물러나지 않고 오류를 보입니다. 평문은 안 나갑니다.",
    "With a record it is different: no falling back, just an error. Nothing goes out in plain text.",
  );
  block.show(
    { table: "known" },
    "처음 가는 곳에는 기록이 없습니다. 그 빈틈은 브라우저에 미리 실어 둔 이름이 막습니다.",
    "A place you never visited has no record. Names built into the browser close that gap.",
  );

  return [
    { label: say("처음 갈 때", "The first time"), frames: first.frames },
    { label: say("다시 갈 때", "The next time"), frames: again.frames },
    { label: say("가운데서 막으면", "If it is blocked"), frames: block.frames },
  ];
}
