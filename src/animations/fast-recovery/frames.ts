// 빠른 재전송과 빠른 회복 (NET-014). 길 위의 조각과 ACK, 그리고 혼잡 창의 장부를 RFC 5681 3.2절 그대로 돌린다.
// 중복 ACK 셋: ssthresh = 보낸 채 남은 조각의 절반, 창 = ssthresh + 3. 중복 ACK 하나마다 +1, 새 ACK 가 오면 창 = ssthresh.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const CWND = 8;
export const DUP_THRESHOLD = 3;

export interface FastRecoveryState {
  /** 길 위의 자료 조각 (보낸 차례). 다시 보낸 조각은 retry */
  road: readonly { n: number; lost?: boolean; retry?: boolean }[];
  /** 돌아오는 ACK. 값은 다음에 받고 싶은 조각 번호 */
  acks: readonly { id: string; want: number }[];
  /** 받는 쪽에 닿은 조각 */
  got: readonly number[];
  /** 중복 ACK 를 몇 개 받았나 */
  dup: number;
  cwnd: number;
  /** 창 가운데 중복 ACK 때문에 얹은 몫 */
  extra: number;
  ssthresh: number | null;
  /** 이번 단계에서 볼 것 */
  look: "road" | "acks" | "cwnd";
}

export function describe(s: FastRecoveryState): string {
  return [
    `on the road ${s.road.map((p) => `${p.n}${p.lost ? " lost" : ""}${p.retry ? " again" : ""}`).join(", ") || "nothing"}`,
    `ACKs ${s.acks.map((a) => a.want).join(", ") || "none"}`,
    `received ${s.got.join(", ") || "none"}`,
    `duplicate ACKs ${s.dup}`,
    `cwnd ${s.cwnd}${s.extra ? ` (${s.cwnd - s.extra} + ${s.extra})` : ""}`,
    `ssthresh ${s.ssthresh ?? "-"}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<FastRecoveryState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<FastRecoveryState>[] = [];

  let road: { n: number; lost?: boolean; retry?: boolean }[] = [];
  let acks: { id: string; want: number }[] = [];
  let got: number[] = [];
  let una = 1; // 아직 확인 안 된 맨 앞 조각
  let next = 1; // 다음에 보낼 조각
  let dup = 0;
  let cwnd = CWND;
  let extra = 0;
  let ssthresh: number | null = null;
  let seq = 0;

  const snap = (look: FastRecoveryState["look"], ko: string, en: string) =>
    frames.push({
      state: { road: [...road], acks: [...acks], got: [...got], dup, cwnd, extra, ssthresh, look },
      caption: say(ko, en),
    });
  /** 창이 허락하는 만큼 새 조각을 보낸다 */
  const fill = () => {
    while (next < una + cwnd) road.push({ n: next++ });
  };
  /** 받는 쪽이 다음에 받고 싶은 번호 */
  const want = () => {
    let n = 1;
    while (got.includes(n)) n++;
    return n;
  };
  const arrive = (numbers: readonly number[]) => {
    for (const n of numbers) {
      road = road.filter((p) => p.n !== n || p.lost);
      got = [...got, n].sort((a, b) => a - b);
      acks.push({ id: `ack-${++seq}`, want: want() });
    }
  };

  fill();
  road[0].lost = true;
  snap(
    "road",
    "혼잡 창 8 로 조각 여덟을 보냈습니다. 그런데 1 번을 길에서 잃었습니다.",
    "Eight segments are out, as the congestion window of 8 allows. Number 1 is lost.",
  );
  arrive([2, 3, 4]);
  snap(
    "acks",
    "2, 3, 4 가 닿을 때마다 받는 쪽은 1 을 달라는 ACK 1 을 되풀이합니다.",
    "2, 3 and 4 arrive. For each one the receiver repeats ACK 1: I still want number 1.",
  );
  acks = [];
  dup = DUP_THRESHOLD;
  road = [...road.filter((p) => p.n !== 1), { n: 1, retry: true }];
  snap(
    "road",
    "같은 ACK 가 셋 쌓이면 잃었다고 봅니다. 타이머를 기다리지 않고 1 을 다시 보냅니다.",
    "Three repeats are taken as a loss. Number 1 goes out again without waiting for a timer.",
  );
  ssthresh = Math.max(Math.floor((next - una) / 2), 2);
  cwnd = ssthresh;
  snap(
    "cwnd",
    "길이 넘친 탓이니 창을 줄입니다. 여덟의 절반 4 를 ssthresh 에 적습니다.",
    "The road overflowed, so slow down: half of eight is 4, and that becomes ssthresh.",
  );
  extra = DUP_THRESHOLD;
  cwnd = ssthresh + extra;
  snap(
    "cwnd",
    "셋은 이미 길을 떠나 받는 쪽에 있습니다. 그만큼 3 을 얹어 창은 7 입니다.",
    "Three segments have already left the road and arrived. Add those 3: the window is 7.",
  );
  arrive([5, 6, 7, 8]);
  const more = acks.length;
  dup += more;
  extra += more;
  cwnd += more;
  snap(
    "acks",
    "5 ~ 8 도 닿아 같은 ACK 가 넷 더 옵니다. 하나마다 1 씩 얹어 창은 11 입니다.",
    "5 to 8 arrive too, so four more repeats come. Each adds 1: the window is now 11.",
  );
  acks = [];
  fill();
  snap(
    "road",
    "창이 11 이니 새 조각 9, 10, 11 을 보냅니다. 고치는 동안에도 길이 비지 않습니다.",
    "With 11 in the window, new segments 9, 10 and 11 go. The road stays busy during the repair.",
  );
  arrive([1]);
  una = want();
  snap(
    "acks",
    "다시 보낸 1 이 닿았습니다. 구멍이 메워져 ACK 9, 여덟을 한 번에 확인합니다.",
    "The resent number 1 arrives and closes the hole. ACK 9 confirms all eight at once.",
  );
  acks = [];
  extra = 0;
  dup = 0;
  cwnd = ssthresh;
  fill();
  snap(
    "cwnd",
    "얹은 몫을 덜어 창은 4 입니다. 1 이 아니라 절반에서 하나씩 다시 늘립니다.",
    "The extra part is taken off: the window is 4. It grows again from half, not from 1.",
  );
  return [{ label: say("빠른 회복", "Fast recovery"), frames }];
}
