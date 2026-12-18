// 시간 초과와 혼잡 창 (NET-014). 가로축은 시간(ms), 기둥은 그때의 혼잡 창이다. 기둥 사이가 비면 길이 조용한 것이다.
// 시간 초과: ssthresh = 보낸 채 남은 조각의 절반, 창 = 1. 같은 조각이 또 초과하면 ssthresh 는 그대로, 시간만 두 배(RFC 5681 3.1절, RFC 6298 5절).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { next } from "../slow-start/frames";

export const RTT = 100;
/** 리눅스가 더하는 여유의 바닥값 (ms) */
export const MARGIN = 200;
export const FIRST = 8;

export interface Tower {
  at: number;
  cwnd: number;
  /** 보낸 조각을 모두 잃었다 */
  lost?: boolean;
}

export interface TimeoutCwndState {
  towers: readonly Tower[];
  /** 기다린 시간들 */
  waits: readonly { from: number; to: number }[];
  ssthresh: number | null;
  /** 마지막 비교를 보인다 */
  compare: boolean;
}

export function describe(s: TimeoutCwndState): string {
  return [
    ...s.towers.map((t) => `${t.at} ms: cwnd ${t.cwnd}${t.lost ? ", all lost" : ""}`),
    ...s.waits.map((w) => `silent ${w.from} to ${w.to} ms`),
    `ssthresh ${s.ssthresh ?? "-"}`,
    ...(s.compare ? ["compared with fast recovery"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TimeoutCwndState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<TimeoutCwndState>[] = [];
  const towers: Tower[] = [{ at: 0, cwnd: FIRST, lost: true }];
  const waits: { from: number; to: number }[] = [];
  let ssthresh: number | null = null;
  let rto = RTT + MARGIN;
  let now = 0;
  let compare = false;

  const snap = (ko: string, en: string) =>
    frames.push({
      state: { towers: [...towers], waits: [...waits], ssthresh, compare },
      caption: say(ko, en),
    });
  const wait = () => {
    waits.push({ from: now, to: now + rto });
    now += rto;
  };
  const expire = (lost: boolean) => {
    ssthresh ??= Math.max(Math.floor(FIRST / 2), 2);
    towers.push({ at: now, cwnd: 1, lost });
  };
  const round = () => {
    now += RTT;
    towers.push({ at: now, cwnd: next(towers.at(-1)!.cwnd, ssthresh!) });
  };

  snap(
    "창 8 로 여덟을 보냈는데 길이 끊겨 다 잃었습니다. 중복 ACK 조차 오지 않습니다.",
    "Eight segments go out, but the road is cut and all are lost. Not even a repeated ACK comes.",
  );
  wait();
  snap(
    "기다리는 수밖에 없습니다. 왕복 100 ms 에 여유 200 ms 를 더한 RTO 300 ms 입니다.",
    "All that is left is to wait. The RTO is the round trip, 100 ms, plus a 200 ms margin.",
  );
  expire(true);
  snap(
    "시간이 다 됐습니다. 절반인 4 를 ssthresh 에 적고, 창을 1 로 줄여 하나만 다시 보냅니다.",
    "Time is up. Half, 4, becomes ssthresh. The window drops to 1, so one segment is resent.",
  );
  rto *= 2;
  wait();
  snap(
    "그 하나도 잃었습니다. 이번에는 두 배인 600 ms 를 기다립니다. ssthresh 는 그대로입니다.",
    "That one is lost as well. Now the wait is twice as long, 600 ms. ssthresh stays at 4.",
  );
  expire(false);
  snap(
    "길이 되살아나 세 번째로 보낸 조각이 닿습니다. 처음 보낸 때로부터 900 ms 뒤입니다.",
    "The road is back, and the third try gets through, 900 ms after the first one left.",
  );
  round();
  round();
  snap(
    "창 1 에서 느린 시작을 다시 합니다. 왕복마다 두 배라 2, 4 입니다.",
    "Slow start begins again from a window of 1 and doubles every round trip: 2, then 4.",
  );
  round();
  snap(
    "ssthresh 4 부터는 하나씩 늘려 5 입니다. 8 로 돌아가려면 왕복 셋이 더 듭니다.",
    "From ssthresh, 4, it adds one per round trip: 5. Getting back to 8 takes three more.",
  );
  compare = true;
  snap(
    "시간 초과의 값은 긴 침묵과 창 1 입니다. 중복 ACK 로 고쳤다면 창은 4 였습니다.",
    "A timeout costs a long silence and a window of 1. Repeated ACKs would have kept 4.",
  );
  return [{ label: say("시간 초과", "Timeout"), frames }];
}
