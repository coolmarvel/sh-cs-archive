// 느린 칸 찾기 (NET-019, CASE-727). 첫 장면의 시각은 curl 이 적은 값이고, 둘째 장면은 왕복으로 셈한 값이다.
// 잰 값은 레슨의 표에 나란히 적었다. 셈한 값보다 한 칸에 몇 ms 씩만 크다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const LEGS = ["dns", "tcp", "tls", "ask", "rest"] as const;
export type Leg = (typeof LEGS)[number];

/** curl 이 적은 시각 (초). 모두 처음부터 잰다 */
export const STAMPS: Record<Leg, number> = {
  dns: 0.021,
  tcp: 0.121,
  tls: 0.225,
  ask: 0.387,
  rest: 0.488,
};

/** 앞의 시각을 뺀 것 (ms) */
export const spent = (leg: Leg): number => {
  const i = LEGS.indexOf(leg);
  return Math.round((STAMPS[leg] - (i ? STAMPS[LEGS[i - 1]] : 0)) * 1000);
};

export const CASES = ["normal", "names", "far", "app", "big"] as const;
export type Case = (typeof CASES)[number];

/** 이름 묻기, 서버까지의 왕복, 앱의 시간, 첫 바이트 뒤에 드는 왕복의 수 */
const ROADS: Record<Case, { dns: number; rtt: number; app: number; more: number }> = {
  normal: { dns: 20, rtt: 100, app: 60, more: 1 },
  names: { dns: 300, rtt: 100, app: 60, more: 1 },
  far: { dns: 20, rtt: 300, app: 60, more: 1 },
  app: { dns: 20, rtt: 100, app: 560, more: 1 },
  big: { dns: 20, rtt: 100, app: 60, more: 3 },
};

export function legs(which: Case): Record<Leg, number> {
  const { dns, rtt, app, more } = ROADS[which];
  return { dns, tcp: rtt, tls: rtt, ask: rtt + app, rest: rtt * more };
}

export const total = (which: Case) => LEGS.reduce((sum, leg) => sum + legs(which)[leg], 0);

/** 보통 때보다 길어진 칸 */
export const grown = (which: Case): Leg[] =>
  LEGS.filter((leg) => legs(which)[leg] > legs("normal")[leg]);

export interface TimingState {
  view: "subtract" | "compare";
  /** 뺄셈을 마친 칸의 수 */
  done: number;
  /** 지금까지 놓은 줄의 수 */
  rows: number;
  sum: boolean;
}

export function describe(s: TimingState): string {
  if (s.view === "subtract")
    return [
      ...LEGS.slice(0, s.done).map((leg) => `${leg} ${spent(leg)} ms`),
      ...(s.done === 0 ? ["five stamps from the start"] : []),
      ...(s.sum ? ["longest: ask"] : []),
    ].join(" | ");
  return CASES.slice(0, s.rows)
    .map((which) => `${which} ${total(which)} ms (${grown(which).join(", ") || "as usual"})`)
    .concat(s.sum ? ["summary"] : [])
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<TimingState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const cut = (done: number, ko: string, en: string, sum = false): Frame<TimingState> => ({
    state: { view: "subtract", done, rows: 0, sum },
    caption: say(ko, en),
  });
  const line = (rows: number, ko: string, en: string, sum = false): Frame<TimingState> => ({
    state: { view: "compare", done: 0, rows, sum },
    caption: say(ko, en),
  });
  return [
    {
      label: say("시각을 빼 보기", "Subtracting the stamps"),
      frames: [
        cut(
          0,
          "curl 이 적은 다섯 시각입니다. 모두 처음부터 잰 것이라 그대로는 견줄 수 없습니다.",
          "Five stamps from curl. All of them count from the start, so they cannot be compared as they are.",
        ),
        cut(
          1,
          `첫 값은 이름을 알아낸 때입니다. 앞에 아무것도 없으니 그대로 ${spent("dns")} ms 입니다.`,
          `The first is when the name was known. Nothing came before it, so it is simply ${spent("dns")} ms.`,
        ),
        cut(
          2,
          `연결된 때에서 이름을 안 때를 뺍니다. ${spent("tcp")} ms, 왕복 한 번입니다.`,
          `Connected minus name known: ${spent("tcp")} ms. That is one round trip.`,
        ),
        cut(
          3,
          `열쇠를 맞춘 때에서 연결된 때를 뺍니다. ${spent("tls")} ms, 이것도 왕복 한 번입니다.`,
          `Keys agreed minus connected: ${spent("tls")} ms. One round trip again.`,
        ),
        cut(
          4,
          `첫 바이트까지는 ${spent("ask")} ms 입니다. 왕복을 빼면 서버가 일한 것은 60 ms 쯤입니다.`,
          `To the first byte it took ${spent("ask")} ms. Take off the round trip and the server worked about 60 ms.`,
        ),
        cut(
          5,
          `끝에서 첫 바이트의 때를 뺍니다. 나머지를 받는 데 ${spent("rest")} ms 였습니다.`,
          `Finished minus first byte: the rest took ${spent("rest")} ms to arrive.`,
        ),
        cut(
          5,
          "이제 견줄 수 있습니다. 가장 긴 칸은 요청이지만, 그 절반 넘게가 왕복입니다.",
          "Now they can be compared. The request is the longest, yet over half of it is the round trip.",
          true,
        ),
      ],
    },
    {
      label: say("어느 칸이 길어지나", "Which part grows"),
      frames: [
        line(
          1,
          `보통 때입니다. ${total("normal")} ms 이고, 칸마다의 길이를 기억해 둡니다.`,
          `An ordinary day: ${total("normal")} ms. Remember how long each part is.`,
        ),
        line(
          2,
          "이름 칸만 길어졌습니다. 이름을 알려 주는 리졸버가 멀거나 느립니다.",
          "Only the name part grew. The resolver that looks up names is far away or slow.",
        ),
        line(
          3,
          "이름만 빼고 모두 길어졌습니다. 서버까지의 왕복이 긴 것입니다.",
          "Everything but the name grew. The round trip to the server is long.",
        ),
        line(
          4,
          "요청 칸만 길어졌습니다. 앱이 페이지를 만드는 데 오래 걸립니다.",
          "Only the request part grew. The app takes long to build the page.",
        ),
        line(
          5,
          "나머지 칸만 길어졌습니다. 받을 것이 많아 여러 번에 나눠 옵니다.",
          "Only the last part grew. There is a lot to receive, so it comes in several rounds.",
        ),
        line(
          5,
          "합계만 보면 모두 '느린 페이지' 입니다. 길어진 칸이 고칠 곳을 알려 줍니다.",
          "By the total they are all just slow pages. The part that grew says where to look.",
          true,
        ),
      ],
    },
  ];
}
