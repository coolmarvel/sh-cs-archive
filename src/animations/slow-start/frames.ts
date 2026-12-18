// 느린 시작과 혼잡 회피 (NET-014). 왕복마다 기둥 하나, 블록 하나가 조각(MSS) 하나다.
// cwnd < ssthresh 이면 ACK 하나마다 1 씩(왕복마다 두 배), 그 위에서는 왕복마다 1 씩 는다(RFC 5681 3.1절).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const START = 2;
export const SSTHRESH = 8;

export interface SlowStartState {
  /** 왕복마다의 혼잡 창. 맨 끝이 지금 */
  history: readonly number[];
  /** 이번 왕복에 돌아온 ACK 수와 늘어난 조각 수 */
  acks: number;
  grew: number;
  phase: "start" | "slow start" | "congestion avoidance";
  /** ssthresh 선이 보이는가 */
  line: boolean;
}

export function describe(s: SlowStartState): string {
  return [
    `round trip ${s.history.length - 1}`,
    `cwnd ${s.history.join(", ")}`,
    `${s.acks} ACKs, +${s.grew}`,
    s.phase,
    ...(s.line ? [`ssthresh ${SSTHRESH}`] : []),
  ].join(" | ");
}

/** 한 왕복이 지난 뒤의 혼잡 창. 보낸 조각마다 ACK 가 하나씩 온다고 본다 */
export function next(cwnd: number, ssthresh: number): number {
  if (cwnd >= ssthresh) return cwnd + 1;
  return Math.min(cwnd * 2, ssthresh);
}

export function scenarios(locale: Locale): Scenario<SlowStartState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<SlowStartState>[] = [];
  let history = [START];
  let line = false;
  let last = { acks: 0, grew: 0, phase: "start" as SlowStartState["phase"] };
  const snap = (ko: string, en: string) =>
    frames.push({ state: { history, line, ...last }, caption: say(ko, en) });
  const round = () => {
    const now = history.at(-1)!;
    const then = next(now, SSTHRESH);
    last = {
      acks: now,
      grew: then - now,
      phase: now < SSTHRESH ? "slow start" : "congestion avoidance",
    };
    history = [...history, then];
  };

  snap(
    "길의 넓이를 모르니 혼잡 창 2 로 조심히 시작합니다. 블록 하나가 조각 하나입니다.",
    "The road is unknown, so start small: a congestion window of 2. One block is one segment.",
  );
  round();
  snap(
    "왕복 한 번 뒤 ACK 둘이 왔습니다. ACK 하나마다 1 을 늘려 창은 4 입니다.",
    "One round trip later two ACKs are back. Each ACK adds 1, so the window is 4.",
  );
  round();
  snap(
    "이번에는 ACK 가 넷이라 8 이 됩니다. 왕복마다 두 배, 느린 시작입니다.",
    "Now four ACKs come, and the window is 8. It doubles every round trip: slow start.",
  );
  line = true;
  snap(
    "8 은 문턱값 ssthresh 입니다. 지난번에 길이 넘친 창의 절반을 적어 둔 수입니다.",
    "8 is the threshold ssthresh: half of the window at which the road overflowed last time.",
  );
  round();
  snap(
    "문턱부터는 조심합니다. ACK 여덟이 다 와야 1 이 늘어 9 입니다. 혼잡 회피입니다.",
    "From here on, with care: all eight ACKs together add 1. This is congestion avoidance.",
  );
  round();
  round();
  snap(
    "왕복마다 하나씩 10, 11 로 갑니다. 기둥의 모양이 계단으로 바뀌었습니다.",
    "One more per round trip: 10, then 11. The towers now climb like a staircase.",
  );
  round();
  snap(
    "길이 넘칠 때까지 이렇게 늘립니다. 빨리 찾고, 넘칠 만한 곳부터 천천히 갑니다.",
    "It grows until the road overflows: find the range fast, then approach the edge slowly.",
  );
  return [{ label: say("창 키우기", "Growing"), frames }];
}
