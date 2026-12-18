// CUBIC 과 BBR (NET-014).
// 첫 장면: 손실 뒤의 창을 Reno 는 왕복마다 +1, CUBIC 은 W(t) = C(t - K)^3 + W_max 로 늘린다(RFC 9438 4.2절).
// 둘째 장면: 길에 넷이 실리고 그보다 많으면 라우터의 줄에 선다. 왕복 = 보낸 양 / 속도. BBR 은 가장 빠른 속도와 가장 짧은 왕복을 곱한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const W_MAX = 1000;
/** 왕복 0.1초 */
export const RTT = 0.1;
/** RFC 9438: C = 0.4, 손실 때 0.7 배. Reno 는 0.5 배 */
const C = 0.4;
export const START = { cubic: W_MAX * 0.7, reno: W_MAX * 0.5 };
/** 다시 W_max 에 닿을 때까지 걸리는 초 */
export const K = Math.cbrt((W_MAX - START.cubic) / C);

export const cubic = (t: number) => C * (t - K) ** 3 + W_MAX;
export const reno = (t: number) => START.reno + t / RTT;

/** 길에 실리는 조각 수와 줄의 칸 수 */
export const PIPE = 4;
export const QUEUE = 4;

export interface CurveState {
  kind: "curve";
  /** 찍은 점의 시각 (초) */
  cubicAt: readonly number[];
  renoAt: readonly number[];
  /** 마지막 비교 */
  compare: boolean;
}

export interface PipeState {
  kind: "pipe";
  /** 보낸 채 ACK 를 기다리는 조각 수 */
  inflight: number;
  /** 줄이 넘쳐 버려진 조각 */
  dropped: number;
  /** 초당 조각 수와 왕복 (초) */
  rate: number;
  rtt: number;
  /** BBR 이 잰 두 값을 짚는다 */
  measured: boolean;
}

export type CubicBbrState = CurveState | PipeState;

export function pipe(sent: number, measured = false): PipeState {
  const dropped = Math.max(0, sent - PIPE - QUEUE);
  const inflight = sent - dropped;
  const full = PIPE / RTT;
  const rate = Math.min(inflight / RTT, full);
  return { kind: "pipe", inflight, dropped, rate, rtt: inflight / rate, measured };
}

export function describe(s: CubicBbrState): string {
  if (s.kind === "curve")
    return [
      `lost at ${W_MAX}`,
      `CUBIC ${s.cubicAt.map((t) => `${t} s: ${Math.round(cubic(t))}`).join(", ")}`,
      `Reno ${s.renoAt.map((t) => `${t} s: ${reno(t)}`).join(", ")}`,
      ...(s.compare ? [`back at ${W_MAX}: CUBIC ${K.toFixed(1)} s, Reno 50 s`] : []),
    ].join(" | ");
  return [
    `in flight ${s.inflight}`,
    `on the road ${Math.min(s.inflight, PIPE)} of ${PIPE}`,
    `queue ${Math.max(0, s.inflight - PIPE)} of ${QUEUE}`,
    `dropped ${s.dropped}`,
    `rate ${s.rate}/s`,
    `round trip ${Math.round(s.rtt * 1000)} ms`,
    ...(s.measured ? ["measured by BBR"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<CubicBbrState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const curve: Frame<CubicBbrState>[] = [];
  let cubicAt = [0];
  let renoAt = [0];
  const draw = (
    more: { cubic?: number[]; reno?: number[]; compare?: boolean },
    ko: string,
    en: string,
  ) => {
    cubicAt = [...cubicAt, ...(more.cubic ?? [])];
    renoAt = [...renoAt, ...(more.reno ?? [])];
    curve.push({
      state: { kind: "curve", cubicAt, renoAt, compare: more.compare ?? false },
      caption: say(ko, en),
    });
  };
  draw(
    {},
    "창 1000 에서 조각을 잃었습니다. Reno 는 절반 500, CUBIC 은 70% 인 700 이 됩니다.",
    "A segment was lost at a window of 1000. Reno drops to half, 500. CUBIC drops to 70%, 700.",
  );
  draw(
    { reno: [4, 8] },
    "Reno 는 왕복 0.1초마다 1 을 더합니다. 8초가 지나도 580 입니다.",
    "Reno adds 1 per round trip of 0.1 s. Even after 8 s it is only at 580.",
  );
  draw(
    { cubic: [2, 4] },
    "CUBIC 은 잃은 자리 가까이까지 성큼 갑니다. 4초 만에 947 입니다.",
    "CUBIC strides back towards the place of the loss: 947 after only 4 s.",
  );
  draw(
    { cubic: [6, 8] },
    "1000 이 가까우면 거의 멈춘 듯 조심합니다. 지난번에 넘친 자리입니다.",
    "Near 1000 it almost stands still, because that is where it overflowed last time.",
  );
  draw(
    { cubic: [10, 12, 14, 16] },
    "거기를 무사히 지나면 길이 넓어졌다고 보고 다시 속도를 냅니다. 16초에 1132 입니다.",
    "Once safely past, it assumes the road has grown and speeds up again: 1132 at 16 s.",
  );
  draw(
    { reno: [12, 16], compare: true },
    "1000 을 되찾는 데 CUBIC 은 9.1초, Reno 는 왕복 500번인 50초가 걸립니다.",
    "To get back to 1000, CUBIC needs 9.1 s. Reno needs 500 round trips, which is 50 s.",
  );

  const road: Frame<CubicBbrState>[] = [];
  const show = (state: PipeState, ko: string, en: string) =>
    road.push({ state, caption: say(ko, en) });
  show(
    pipe(2),
    "길에는 조각이 넷까지 실립니다. 둘만 보내면 왕복은 100 ms, 길은 반이 빕니다.",
    "The road holds four segments. With two, a round trip takes 100 ms and half the road is empty.",
  );
  show(
    pipe(PIPE),
    "넷이면 길이 꽉 찹니다. 속도는 두 배가 되고 왕복은 그대로입니다.",
    "With four the road is full. The speed has doubled and the round trip is the same.",
  );
  show(
    pipe(PIPE + QUEUE),
    "여덟을 보내도 더 빨라지지 않습니다. 넷은 라우터의 줄에 서고 왕복만 두 배입니다.",
    "Eight are no faster. Four wait in the router's queue, and only the round trip doubles.",
  );
  show(
    pipe(PIPE + QUEUE + 1),
    "CUBIC 은 줄이 넘쳐 하나를 잃어야 멈춥니다. 그래서 줄이 자주 길어집니다.",
    "CUBIC stops only when the queue overflows and one is lost. So the queue is often long.",
  );
  show(
    pipe(PIPE, true),
    "BBR 은 잽니다. 가장 높은 속도는 초당 40개, 가장 짧은 왕복은 0.1초입니다.",
    "BBR measures instead: the highest speed, 40 per second, and the shortest round trip, 0.1 s.",
  );
  show(
    pipe(PIPE),
    "둘을 곱한 4 만 길에 둡니다. 속도는 그대로인데 줄이 비어 왕복이 짧습니다.",
    "It keeps their product, 4, on the road: the same speed, an empty queue, a short round trip.",
  );
  return [
    { label: say("Reno 와 CUBIC", "Reno and CUBIC"), frames: curve },
    { label: "BBR", frames: road },
  ];
}
