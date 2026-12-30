// 첫 방문의 왕복 (NET-018, CASE-720). 시간은 visit.ts 가 왕복으로 셈한다. 잰 값은 레슨의 표에 나란히 적었다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { total, trips, visit, type Leg, type Road } from "./visit";

/** 실험의 길: 이름 묻기 80, 웹 서버까지 왕복 100, 앱 60 ms */
export const LAB: Road = { dns: 80, rtt: 100, app: 60 };
/** 왕복만 다른 길들과, 앱이 하나도 일하지 않는 길 */
export const ROADS: readonly Road[] = [
  LAB,
  { ...LAB, rtt: 20 },
  { ...LAB, rtt: 300 },
  { ...LAB, rtt: 300, app: 0 },
];

export interface VisitState {
  road: Road;
  /** 지나온 구간. 마지막이 지금 구간이다 */
  legs: readonly Leg[];
  /** 앱이 일한 시간을 다른 시간과 견주어 본다 */
  weigh: boolean;
  /** 막대로 견주는 길들. 비었으면 오가는 그림이다 */
  roads: readonly Road[];
}

export function describe(s: VisitState): string {
  if (s.roads.length)
    return s.roads
      .map(
        (r) =>
          `round trip ${r.rtt}, app ${r.app}: ${r.dns} + 4 x ${r.rtt} + ${r.app} = ${total(r)}`,
      )
      .join(" | ");
  const spans = visit(s.road).slice(0, s.legs.length);
  return [
    spans.map(({ leg, from, until }) => `${leg} ${from}-${until}`).join(", ") || "nothing sent yet",
    `${trips(spans)} round trips to the server`,
    ...(s.weigh ? [`app ${s.road.app} of ${total(s.road)}`] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<VisitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const base: VisitState = { road: LAB, legs: [], weigh: false, roads: [] };
  const all = visit(LAB).map(({ leg }) => leg);
  const upTo = (leg: Leg) => all.slice(0, all.indexOf(leg) + 1);

  const go: Frame<VisitState>[] = [
    {
      state: base,
      caption: say(
        "처음 가는 사이트라 기억해 둔 것이 없습니다. 웹 서버까지 왕복은 100 ms 입니다.",
        "A site you have never visited, so nothing is remembered. A round trip to the server is 100 ms.",
      ),
    },
    {
      state: { ...base, legs: upTo("dns") },
      caption: say(
        "이름부터 묻습니다. 주소를 받기까지 80 ms 입니다. 웹 서버에는 아직 말도 못 걸었습니다.",
        "First the name. The address is back after 80 ms. The web server has not heard a word yet.",
      ),
    },
    {
      state: { ...base, legs: upTo("tcp") },
      caption: say(
        "연결을 청하고 답을 받습니다(TCP). 왕복 한 번이 지나 180 ms 입니다.",
        "It asks to connect and gets an answer (TCP). One round trip later it is 180 ms.",
      ),
    },
    {
      state: { ...base, legs: upTo("tls") },
      caption: say(
        "암호화에 쓸 열쇠를 맞추고 인증서를 받습니다(TLS). 왕복 두 번째, 280 ms 입니다.",
        "They agree on keys for encryption and the certificate arrives (TLS). Two round trips, 280 ms.",
      ),
    },
    {
      state: { ...base, legs: upTo("ask") },
      caption: say(
        "이제야 페이지를 달라고 합니다. 앱이 60 ms 일하고, 440 ms 에 첫 글자가 옵니다.",
        "Only now does it ask for the page. The app works for 60 ms; the first byte comes at 440 ms.",
      ),
    },
    {
      state: { ...base, legs: upTo("rest") },
      caption: say(
        "30 kB 는 한 번에 다 오지 않습니다. 받았다고 알려야 나머지가 옵니다. 540 ms 입니다.",
        "30 kB does not come all at once. The rest follows once receipt is confirmed. It is 540 ms.",
      ),
    },
    {
      state: { ...base, legs: upTo("rest"), weigh: true },
      caption: say(
        "540 ms 가운데 앱이 일한 것은 60 ms 입니다. 나머지는 모두 오가며 기다린 시간입니다.",
        "Of the 540 ms, the app worked for 60. All the rest was spent waiting for things to travel.",
      ),
    },
  ];

  const far = [
    say(
      "방금 본 방문입니다. 이름 묻기 80, 왕복 네 번 400, 앱 60 을 더해 540 ms 입니다.",
      "The visit we just saw: 80 for the name, 400 for four round trips, 60 for the app. 540 ms.",
    ),
    say(
      "서버가 가까워 왕복이 20 ms 라면 왕복 네 번은 80 입니다. 모두 220 ms 입니다.",
      "With a server close by, a round trip is 20 ms and four of them are 80. The total is 220 ms.",
    ),
    say(
      "서버가 멀어 왕복이 300 ms 라면 왕복 네 번은 1200 입니다. 모두 1340 ms 입니다.",
      "With a server far away, a round trip is 300 ms and four of them are 1200. The total is 1340 ms.",
    ),
    say(
      "먼 서버의 앱이 0 ms 로 빨라져도 60 만 줄어듭니다. 왕복의 길이나 횟수를 줄여야 합니다.",
      "Even an app that takes 0 ms saves just 60. What helps is shorter or fewer round trips.",
    ),
  ].map((caption, i) => ({ state: { ...base, roads: ROADS.slice(0, i + 1) }, caption }));

  return [
    { label: say("왕복 네 번", "Four round trips"), frames: go },
    { label: say("서버가 멀면", "A server far away"), frames: far },
  ];
}
