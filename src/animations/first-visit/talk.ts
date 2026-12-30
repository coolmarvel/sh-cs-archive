// 첫 방문의 구간을 사다리 그림의 왕복으로 옮긴다. first-visit 과 http3 이 함께 쓴다.
import type { Tone, Trip } from "@/components/stage";
import type { Leg, Road, Span } from "./visit";

/** 이름은 청록, 페이지를 청하기 전의 준비는 보라, 페이지는 파랑 */
const TONE: Record<Leg, Tone> = {
  dns: "teal",
  tcp: "violet",
  tls: "violet",
  quic: "violet",
  ask: "active",
  rest: "active",
};

const NAME: Record<Leg, readonly [ko: string, en: string]> = {
  dns: ["이름", "name"],
  tcp: ["연결 (TCP)", "open (TCP)"],
  tls: ["열쇠 (TLS)", "keys (TLS)"],
  quic: ["연결 + 열쇠", "open + keys"],
  ask: ["요청", "ask"],
  rest: ["나머지", "the rest"],
};

export function talk(
  spans: readonly Span[],
  /** plain 이면 규약의 이름을 뺀다: 사다리의 제목이 이미 말할 때 */
  view: { road: Road; ko: boolean; now?: Leg; plain?: boolean },
): Trip[] {
  const { road, ko, now } = view;
  return spans.map(({ leg, from, until }) => ({
    id: leg,
    to: leg === "dns" ? "dns" : "web",
    from,
    until,
    label: view.plain ? NAME[leg][ko ? 0 : 1].replace(/ \(.+\)/, "") : NAME[leg][ko ? 0 : 1],
    tone: TONE[leg],
    now: leg === now,
    ...(leg === "ask" && road.app
      ? { work: { ms: road.app, label: `${ko ? "앱" : "app"} ${road.app} ms` } }
      : {}),
  }));
}
