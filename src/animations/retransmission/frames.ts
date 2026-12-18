// 잃은 조각 다시 보내기 (NET-003). 같은 다섯 조각에서 사라지는 번호만 바꾼 두 이야기를 실제 시각으로 돌린다.
// 규칙: 새 데이터를 확인하는 ACK 가 오면 타이머를 다시 켜고(RFC 6298 5.3), 다 되면 가장 이른 미확인 조각을 다시
// 보내고 RTO 를 두 배로(5.4, 5.5). 중복 ACK 가 셋이면 타이머를 기다리지 않는다(RFC 5681 3.2).
// 자바로 치면 PriorityQueue<Event> 를 시각 순으로 꺼내는 시뮬레이터다. 시간 단위는 설명용이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const COUNT = 5;
/** 조각이 건너가는 시간. 조각도 이 간격으로 하나씩 떠난다 */
export const TRAVEL = 4;
/** ACK 가 돌아오는 시간. 다음 조각이 도착하기 전에 닿도록 조금 짧게 잡았다 */
export const BACK = 3;
export const RTO = 28;
export const FAST = 3;

export interface Snapshot {
  t: number;
  /** 보낸 쪽이 확인받은 다음 번호. 이보다 앞 번호의 사본은 지웠다 */
  acked: number;
  /** 같은 번호로 되풀이된 ACK 수 */
  dups: number;
  /** 받는 쪽에 있는 번호들 */
  got: readonly number[];
  /** 이때 사라진 번호 */
  lost: number | null;
  /** 이때 다시 보낸 번호와 까닭 */
  resent: { seq: number; why: "timer" | "dups" } | null;
  /** 타이머가 찬 정도 0 ~ 1, 꺼져 있으면 null */
  timer: number | null;
  rto: number;
}

type Event = { at: number; kind: "arrive" | "lose" | "ack"; n: number };

/** 조각 lost 가 처음 갈 때 한 번 사라지는 전송 전체를 돌려 사건마다 사진을 남긴다 */
export function simulate(lost: number): Snapshot[] {
  const queue: Event[] = [];
  const got = new Set<number>();
  const log: Snapshot[] = [];
  let acked = 1;
  let dups = 0;
  let rto = RTO;
  let started: number | null = 0;
  let next = 1;
  const snap = (t: number, more: Partial<Snapshot> = {}) =>
    log.push({
      t,
      acked,
      dups,
      got: [...got].sort((a, b) => a - b),
      lost: null,
      resent: null,
      timer: started === null ? null : Math.min(1, (t - started) / rto),
      rto,
      ...more,
    });
  const send = (t: number, n: number, first: boolean) =>
    queue.push(
      first && n === lost
        ? { at: t + TRAVEL / 2, kind: "lose", n }
        : { at: t + TRAVEL, kind: "arrive", n },
    );
  for (let n = 1; n <= COUNT; n++) send((n - 1) * TRAVEL, n, true);
  snap(0);
  while (queue.length > 0 || started !== null) {
    queue.sort((a, b) => a.at - b.at);
    const e = queue[0];
    const due: number = started === null ? Infinity : started + rto;
    if (!e || due < e.at) {
      snap(due, { resent: { seq: acked, why: "timer" } });
      rto *= 2;
      started = due;
      send(due, acked, false);
      continue;
    }
    queue.shift();
    if (e.kind === "lose") snap(e.at, { lost: e.n });
    else if (e.kind === "arrive") {
      got.add(e.n);
      while (got.has(next)) next++;
      queue.push({ at: e.at + BACK, kind: "ack", n: next });
      snap(e.at);
    } else if (e.n > acked) {
      acked = e.n;
      dups = 0;
      started = acked > COUNT ? null : e.at;
      snap(e.at);
    } else {
      dups++;
      const fast = dups === FAST;
      if (fast) send(e.at, acked, false);
      snap(e.at, fast ? { resent: { seq: acked, why: "dups" } } : {});
    }
  }
  return log;
}

export interface RetransmissionState extends Snapshot {
  /** 이 이야기에서 한 번 사라지는 번호 */
  victim: number;
  /** 사라진 번호가 아직 길 위에 X 로 남아 있다 */
  missing: number | null;
  /** 이 단계에 보낸 쪽에 닿은 ACK */
  ack: { n: number; value: number; again: boolean } | null;
  /** 손실을 알리는 신호 둘(타이머, 중복 ACK)을 짚어 보이는 중 */
  signals: boolean;
}

export function describe(s: RetransmissionState): string {
  return [
    `copies kept ${
      Array.from({ length: COUNT }, (_, i) => i + 1)
        .filter((n) => n >= s.acked)
        .join(", ") || "none"
    }`,
    `received ${s.got.join(", ") || "none"}`,
    ...(s.missing ? [`${s.missing} lost`] : []),
    `duplicate ACKs ${s.dups}`,
    `timer ${s.timer === null ? "off" : `${Math.round(s.timer * 100)}%`}`,
    ...(s.resent ? [`resend ${s.resent.seq} because of ${s.resent.why}`] : []),
    ...(s.ack ? [`ACK ${s.ack.value}`] : []),
    ...(s.signals ? ["two signals of a loss"] : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<RetransmissionState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  /** 보여 줄 시각만 골라 단계로 만든다. 건너뛴 사건은 그 사이에 일어난 일이다 */
  function story(lost: number, steps: readonly [t: number, ko: string, en: string][]) {
    const log = simulate(lost);
    let acks = 0;
    let before: Snapshot | null = null;
    return steps.map(([t, ko, en]): Frame<RetransmissionState> => {
      const s = log.filter((x) => x.t <= t).at(-1)!;
      const moved = before !== null && (s.acked !== before.acked || s.dups !== before.dups);
      const fell = log.find((x) => x.lost === lost)!.t;
      const back = log.filter((x) => x.t <= t).some((x) => x.resent !== null);
      const state: RetransmissionState = {
        ...s,
        victim: lost,
        timer:
          s.timer === null || s.timer === 1 ? s.timer : Math.min(1, s.timer + (t - s.t) / s.rto),
        missing: t >= fell && !back ? lost : null,
        ack: moved ? { n: ++acks, value: s.acked, again: s.dups > 0 } : null,
        signals: before !== null && before.t === s.t,
      };
      before = s;
      return { state, caption: say(ko, en) };
    });
  }

  return [
    {
      label: say("타이머", "Timer"),
      frames: story(3, [
        [
          0,
          "조각 다섯을 오른쪽으로 보냅니다. 확인받을 때까지 왼쪽에 사본을 남겨 둡니다.",
          "Five pieces go out to the right. The sender, left, keeps copies until they are confirmed.",
        ],
        [
          0,
          "손실을 알리는 신호는 둘입니다. 재전송 타이머와, 셋까지 세는 중복 ACK 입니다.",
          "Two signals reveal a loss: the retransmission timer and duplicate ACKs, counted to three.",
        ],
        [
          11,
          "1번과 2번은 도착했고 3번은 사라졌습니다. 새 ACK 3 이 와서 타이머를 다시 켭니다.",
          "Pieces 1 and 2 arrive, 3 is lost. ACK 3 confirms something new, so the timer restarts.",
        ],
        [
          19,
          "4번은 보라색으로 맡아 둡니다. 아직 3번이 필요해 ACK 3 을 되풀이합니다. 하나째입니다.",
          "Piece 4 is held, in violet. Piece 3 is still needed, so ACK 3 is repeated: one duplicate.",
        ],
        [
          23,
          "5번까지 왔지만 중복 ACK 는 둘뿐입니다. 이제 타이머를 기다립니다.",
          "Piece 5 is here too, yet there are only two duplicates. Now the sender waits for the timer.",
        ],
        [
          39,
          "타이머가 다 찼습니다. 3번을 잃은 것으로 보고 다시 보냅니다.",
          "The timer runs out. The sender takes 3 for lost and sends it again.",
        ],
        [
          43,
          "사본이 빈자리를 채웁니다. 길이 붐빌 수 있어 다음 타이머는 두 배로 늘렸습니다.",
          "The copy fills the gap. The path may be crowded, so the next timer is twice as long.",
        ],
        [
          46,
          "ACK 6 이 와서 사본과 타이머를 치웁니다. 중복 ACK 가 모자라 오래 기다렸습니다.",
          "ACK 6 clears the copies and the timer. With too few duplicates, the wait was long.",
        ],
      ]),
    },
    {
      label: say("중복 ACK 셋", "3 duplicate ACKs"),
      frames: story(2, [
        [
          0,
          "같은 다섯 조각과 같은 타이머입니다. 이번에는 2번이 사라질 참입니다.",
          "The same five pieces and the same timer. This time number 2 is going to be lost.",
        ],
        [
          7,
          "1번은 도착했고 2번은 사라졌습니다. 뒤에 셋이 더 옵니다.",
          "Piece 1 arrives and 2 is lost. Three more are behind it.",
        ],
        [
          15,
          "3번이 앞질러 와 보라색으로 맡아 둡니다. ACK 2 가 되풀이됩니다. 하나째입니다.",
          "Piece 3 arrives first and is held, in violet. ACK 2 is repeated: one.",
        ],
        [
          19,
          "4번이 도착하고 ACK 2 가 또 옵니다. 둘째입니다.",
          "Piece 4 arrives. ACK 2 again: two.",
        ],
        [
          23,
          "셋째입니다. 표준은 셋이면 잃은 것으로 봅니다. 타이머를 기다리지 않고 2번을 보냅니다.",
          "That makes three, which the standard takes as a loss. Piece 2 goes again, timer or not.",
        ],
        [
          27,
          "사본이 2번 자리를 채웁니다. 타이머는 아직 남아 있습니다.",
          "The copy fills place 2. There is still time on the timer.",
        ],
        [
          30,
          "ACK 6 으로 모두 확인됐습니다. 뒤따른 셋이 신호가 되어 타이머보다 일찍 끝났습니다.",
          "ACK 6 confirms it all. The three pieces that followed were the signal, ahead of the timer.",
        ],
      ]),
    },
  ];
}
