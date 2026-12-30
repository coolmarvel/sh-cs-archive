// 열리지 않을 때의 말 (NET-019, CASE-728). 말은 크로미움 149 와 nginx 1.29 가 실제로 보인 것이고, 시간은 실험에서 쟀다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 페이지가 오기까지 차례로 지나는 관문 */
export const GATES = ["name", "connect", "keys", "app"] as const;
export type Gate = (typeof GATES)[number];
/** 화면의 말을 적은 이 */
export type Author = "browser" | "front" | "app";

export interface Failure {
  gate: Gate;
  words: string;
  author: Author;
}

export const FAILURES = {
  noName: { gate: "name", words: "ERR_NAME_NOT_RESOLVED", author: "browser" },
  refused: { gate: "connect", words: "ERR_CONNECTION_REFUSED", author: "browser" },
  silent: { gate: "connect", words: "ERR_CONNECTION_TIMED_OUT", author: "browser" },
  expired: { gate: "keys", words: "ERR_CERT_DATE_INVALID", author: "browser" },
  noApp: { gate: "app", words: "502 Bad Gateway", author: "front" },
  lateApp: { gate: "app", words: "504 Gateway Time-out", author: "front" },
} as const satisfies Record<string, Failure>;
export type FailureId = keyof typeof FAILURES;

export interface FailureState {
  view: "gates" | "authors";
  failure: FailureId | null;
  /** 말을 적은 이 (둘째 장면) */
  author: Author | null;
  sum: boolean;
}

/** 멈춘 관문보다 앞의 관문은 모두 지났다 */
export const passed = (id: FailureId): Gate[] => GATES.slice(0, GATES.indexOf(FAILURES[id].gate));

export function describe(s: FailureState): string {
  if (s.view === "authors")
    return s.sum ? "who wrote it: look right behind the author" : `written by: ${s.author ?? "?"}`;
  if (!s.failure) return s.sum ? "each gate has its own words" : "all four gates passed";
  const { gate, words, author } = FAILURES[s.failure];
  return `stopped at ${gate} after ${passed(s.failure).join(", ") || "nothing"} | ${words} | by ${author}`;
}

export function scenarios(locale: Locale): Scenario<FailureState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const gate = (
    failure: FailureId | null,
    ko: string,
    en: string,
    sum = false,
  ): Frame<FailureState> => ({
    state: { view: "gates", failure, author: null, sum },
    caption: say(ko, en),
  });
  const who = (
    author: Author | null,
    ko: string,
    en: string,
    sum = false,
  ): Frame<FailureState> => ({
    state: { view: "authors", failure: null, author, sum },
    caption: say(ko, en),
  });
  return [
    {
      label: say("어디서 멈추나", "Where it stops"),
      frames: [
        gate(
          null,
          "페이지가 오려면 관문 넷을 차례로 지나야 합니다. 하나가 막히면 거기서 끝입니다.",
          "A page has to pass four gates in turn. If one is shut, that is as far as it goes.",
        ),
        gate(
          "noName",
          "그런 이름이 없다는 답이 왔습니다. 주소를 모르니 연결은 시작도 못 합니다.",
          "The answer says there is no such name. Without an address, connecting cannot even begin.",
        ),
        gate(
          "refused",
          "주소는 찾았지만 연결을 거절당했습니다. 답이 왔으니 오류도 곧바로 뜹니다.",
          "The address was found but the connection was refused. An answer came, so the error shows at once.",
        ),
        gate(
          "silent",
          "이번에는 아무 답이 없습니다. 포기할 때까지 기다리느라 한참 뒤에 뜹니다.",
          "This time nothing answers at all. The error shows much later, after a long wait.",
        ),
        gate(
          "expired",
          "연결은 됐는데 인증서의 기한이 지났습니다. 상대를 믿을 수 없어 멈춥니다.",
          "Connected, but the certificate has expired. The other side cannot be trusted, so it stops.",
        ),
        gate(
          "noApp",
          "세 관문을 지났습니다. 앱이 꺼져 있어 앞의 서버가 대신 502 를 답했습니다.",
          "Three gates passed. The app was switched off, so the front server answered 502 in its place.",
        ),
        gate(
          "lateApp",
          "앱이 제때 답하지 않으면 504 입니다. 앞의 서버가 기다리다 못해 답한 것입니다.",
          "If the app does not answer in time, it is 504. The front server gave up waiting.",
        ),
        gate(
          null,
          "말마다 멈춘 관문이 다릅니다. 그 앞의 관문들은 멀쩡하다는 뜻이기도 합니다.",
          "Each message belongs to one gate. It also tells you that the gates before it are fine.",
          true,
        ),
      ],
    },
    {
      label: say("누가 적은 말인가", "Who wrote it"),
      frames: [
        who(
          null,
          "화면에 뜬 말은 셋 가운데 하나가 적은 것입니다. 누가 적었는지부터 봅니다.",
          "The words on the screen were written by one of three. First find out which one.",
        ),
        who(
          "browser",
          "ERR_ 가 들어 있으면 브라우저가 적었습니다. 쓸 만한 답을 받지 못했다는 말입니다.",
          "If it has ERR_ in it, the browser wrote it. It never got an answer it could use.",
        ),
        who(
          "front",
          "502 와 504 는 앞의 서버가 적었습니다. 브라우저에서 여기까지는 멀쩡합니다.",
          "502 and 504 come from the front server. Everything from the browser up to here is fine.",
        ),
        who(
          "app",
          "500 은 대개 앱이 적었습니다. 길은 모두 멀쩡하고, 앱 안에서 일이 틀어졌습니다.",
          "500 usually comes from the app. The whole path is fine and something went wrong inside.",
        ),
        who(
          null,
          "적은 이의 바로 뒤가 볼 곳입니다. 브라우저의 뒤는 길, 앞의 서버의 뒤는 앱입니다.",
          "Look right behind whoever wrote it: behind the browser is the path, behind the server the app.",
          true,
        ),
      ],
    },
  ];
}
