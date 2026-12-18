// UDP 로 보내기 (NET-003). 첫 이야기: HELLO 를 한 글자씩 데이터그램 다섯 개로 보낸다. 하나는 사라지고 하나는 늦는다.
// 받는 쪽은 도착한 시각 순으로 앱에 넘길 뿐이다. 자바로 치면 PriorityQueue<Arrival> 에서 꺼내 바로 append 한다.
// 둘째 이야기: 앱(DNS 클라이언트)이 시계를 보다가 질의를 스스로 다시 보낸다 (RFC 1035 4.2.1).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const WORD = "HELLO";
/** 이 순번(0부터)은 길에서 사라지고, 저 순번은 다음 글자보다 늦게 도착한다 */
export const LOST = 2;
export const LATE = 3;

/** 보낸 순번들을 도착한 순서로. 사라진 것은 없다 */
export function arrivals(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i)
    .filter((i) => i !== LOST)
    .map((i) => ({ i, at: i + (i === LATE ? 1.5 : 0) }))
    .sort((a, b) => a.at - b.at)
    .map((a) => a.i);
}

export type Spot = "ready" | "cloud" | "lost" | "read";

export interface LettersState {
  kind: "letters";
  /** 글자마다 지금 있는 곳 */
  spots: readonly Spot[];
  /** 앱이 읽은 순번, 읽은 차례대로 */
  read: readonly number[];
  /** 사라진 글자의 빈자리에 물음표를 놓는다 */
  gap: boolean;
  done: boolean;
}

export interface RetryState {
  kind: "retry";
  /** 지금 움직이는 것 */
  packet: { what: "query" | "answer"; n: number; at: "app" | "lost" | "server" } | null;
  /** 앱이 기다린 시간, 정한 시간을 1 로 */
  waited: number;
  answered: boolean;
}

export type UdpDeliveryState = LettersState | RetryState;

export const readText = (s: LettersState) => s.read.map((i) => WORD[i]).join("");

export function describe(s: UdpDeliveryState): string {
  if (s.kind === "letters") {
    const lost = s.spots.flatMap((spot, i) => (spot === "lost" ? [`${WORD[i]} lost`] : []));
    return [
      `app read ${readText(s) || "nothing"}`,
      ...lost,
      ...(s.gap ? ["one place empty"] : []),
      ...(s.done ? ["sender does not know"] : []),
    ].join(" | ");
  }
  const p = s.packet;
  return [
    p ? `${p.what} ${p.n} ${p.at === "lost" ? "lost" : `at ${p.at}`}` : "waiting",
    `app waited ${Math.round(s.waited * 100)}%`,
    ...(s.answered ? ["answered"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<UdpDeliveryState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const order = arrivals(WORD.length);

  const letters: Frame<UdpDeliveryState>[] = [];
  const show = (
    read: readonly number[],
    away: Partial<Record<number, Spot>>,
    ko: string,
    en: string,
    end: { gap?: boolean; done?: boolean } = {},
  ) =>
    letters.push({
      state: {
        kind: "letters",
        spots: [...WORD].map((_, i) => (read.includes(i) ? "read" : (away[i] ?? "ready"))),
        read,
        gap: end.gap ?? false,
        done: end.done ?? false,
      },
      caption: say(ko, en),
    });
  show(
    [],
    {},
    "PC 가 인터넷(구름) 너머 서버로 HELLO 를 한 글자씩, 데이터그램 다섯 개로 보냅니다.",
    "A PC sends HELLO across the internet (the cloud) to a server, one letter per datagram.",
  );
  show(
    order.slice(0, 2),
    {},
    "H 와 E 가 도착합니다. 받는 앱은 온 대로 바로 읽습니다.",
    "H and E arrive, and the receiving app reads them as they come.",
  );
  show(
    order.slice(0, 2),
    { [LOST]: "lost" },
    "세 번째 글자 L 이 길에서 사라집니다. 보낸 쪽도 받는 쪽도 모릅니다.",
    "The third letter, L, disappears on the way. Neither side notices.",
  );
  show(
    order.slice(0, 3),
    { [LOST]: "lost", [LATE]: "cloud" },
    "마지막 글자 O 가 네 번째 L 을 앞질러 먼저 도착합니다.",
    "The last letter, O, overtakes the fourth, L, and arrives first.",
  );
  show(
    order.slice(0, 4),
    { [LOST]: "lost" },
    "늦은 L 이 도착합니다. 번호가 없으니 그대로 뒤에 붙입니다.",
    "The late L arrives. With no numbers to go by, it is put at the end.",
  );
  show(
    order,
    { [LOST]: "lost" },
    "앱이 읽은 글자는 HEOL 입니다. 물음표는 끝내 오지 않은 L 의 빈자리입니다.",
    "The app has read HEOL. The question mark is the place of the L that never came.",
    { gap: true },
  );
  show(
    order,
    { [LOST]: "lost" },
    "하나를 잃고 순서도 바뀌었지만, UDP 는 보낸 쪽에도 받는 쪽에도 알리지 않습니다.",
    "One letter is lost and two are swapped, and UDP tells neither the sender nor the receiver.",
    { gap: true, done: true },
  );

  const retry: Frame<UdpDeliveryState>[] = [];
  const step = (
    packet: RetryState["packet"],
    waited: number,
    ko: string,
    en: string,
    answered = false,
  ) => retry.push({ state: { kind: "retry", packet, waited, answered }, caption: say(ko, en) });
  step(
    { what: "query", n: 1, at: "app" },
    0,
    "이번에는 PC 의 앱이 DNS 서버에 이름을 묻는 질의를 UDP 로 보내려 합니다.",
    "This time an app on the PC is about to send a DNS server one query over UDP.",
  );
  step(
    { what: "query", n: 1, at: "lost" },
    0.35,
    "질의가 길에서 사라집니다. UDP 는 알려 주지 않습니다.",
    "The query is lost on the way, and UDP says nothing about it.",
  );
  step(
    null,
    1,
    "그래서 앱이 직접 시간을 잽니다. 스스로 정한 만큼 막대가 다 차도록 답이 없습니다.",
    "So the app times the wait itself. The bar fills up to the app's own limit: no answer.",
  );
  step(
    { what: "query", n: 2, at: "server" },
    0.2,
    "앱이 같은 질의를 다시 보내고 시간도 새로 잽니다. 이번에는 서버에 닿습니다.",
    "The app sends the same query again and restarts its clock. This time it gets through.",
  );
  step(
    { what: "answer", n: 2, at: "app" },
    0.4,
    "서버의 답이 돌아옵니다. 손실을 알아채고 다시 보낸 것은 UDP 가 아니라 앱입니다.",
    "The answer comes back. It was the app, not UDP, that noticed the loss and tried again.",
    true,
  );
  return [
    { label: say("그냥 보내기", "Just send"), frames: letters },
    { label: say("앱이 챙기기", "App takes care"), frames: retry },
  ];
}
