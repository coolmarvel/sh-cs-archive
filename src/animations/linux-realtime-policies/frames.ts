// 리눅스 실시간 정책 장면 (OS-018). 1 초(20 칸) 를 세 번:
//   fifo     X, Y 는 SCHED_FIFO 10, N 은 보통. 먼저 선 X 가 내내 돌고 Y 는 한 칸도 못 돈다. N 은 950 ms 에 fair 서버로 50 ms
//   rr       X, Y 는 SCHED_RR 10: 100 ms 씩 번갈아. 950 ms 에 밀려난 Y 는 1 초에 남은 50 ms 를 마저 돈다
//   higher   X 는 FIFO 10, Z 는 FIFO 20 (300 ms 에 깨어나 200 ms 일하고 끝): Z 가 X 를 바로 밀어낸다
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { PERIOD, UNIT_MS, simulate, type Policy, type RtMoment, type RtTask } from "./model";

export const FIFO: readonly RtTask[] = [
  { name: "X", policy: "fifo", prio: 10, arrival: 0 },
  { name: "Y", policy: "fifo", prio: 10, arrival: 0 },
  { name: "N", policy: "other", prio: 0, arrival: 0 },
];
export const RR: readonly RtTask[] = FIFO.map((t) =>
  t.policy === "fifo" ? { ...t, policy: "rr" as Policy } : t,
);
export const HIGHER: readonly RtTask[] = [
  { name: "X", policy: "fifo", prio: 10, arrival: 0 },
  { name: "Z", policy: "fifo", prio: 20, arrival: 6, work: 4 },
  { name: "N", policy: "other", prio: 0, arrival: 0 },
];

export interface RtState extends RtMoment {
  tasks: { name: string; policy: Policy; prio: number }[];
  finite: boolean;
  summary: boolean;
}

export const describe = (s: RtState) =>
  `${s.t * UNIT_MS} ms | cpu ${s.running === null ? "-" : s.tasks[s.running].name}${s.server ? " (fair server)" : ""} | rt ${
    s.rtQueue.map((i) => s.tasks[i].name).join(",") || "-"
  } | normal ${s.fairQueue.map((i) => s.tasks[i].name).join(",") || "-"} | ${s.tasks
    .map((t, i) => `${t.name} ${t.policy} ${t.prio} ${s.cpu[i] * UNIT_MS}ms`)
    .join(", ")}${s.summary ? " | summary" : ""}`;

function build(tasks: readonly RtTask[], at: readonly number[]): RtState[] {
  const ms = simulate(tasks, PERIOD);
  const base = {
    tasks: tasks.map((t) => ({ name: t.name, policy: t.policy, prio: t.prio })),
    finite: tasks.some((t) => t.work !== undefined),
    summary: false,
  };
  return at.map((t) => ({ ...ms[t], ...base }));
}

export function scenarios(locale: Locale): Scenario<RtState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const make = (
    tasks: readonly RtTask[],
    at: number[],
    lines: [string, string][],
    wrap: [string, string],
  ) => {
    const states = build(tasks, at);
    const frames: Frame<RtState>[] = states.map((state, k) => ({
      state,
      caption: say(...lines[k]),
    }));
    frames.push({ state: { ...states.at(-1)!, summary: true }, caption: say(...wrap) });
    return frames;
  };

  const fifo = make(
    FIFO,
    [0, 10, 19, 20],
    [
      [
        "X 와 Y 는 FIFO 우선순위 10, N 은 보통입니다. 줄 맨 앞의 X 가 돕니다.",
        "X and Y are FIFO at priority 10; N is normal. X, at the head of the queue, runs.",
      ],
      [
        "500 ms 가 지나도 X 가 계속 돕니다. FIFO 는 같은 우선순위끼리 나누지 않습니다.",
        "500 ms in, X is still running. FIFO does not share among equal priorities.",
      ],
      [
        "950 ms. 굶던 N 을 위해 fair 서버가 X 를 밀어내고 50 ms 를 줍니다.",
        "950 ms. For the starving N, the fair server preempts X and hands over 50 ms.",
      ],
      [
        "1 초. 밀려났던 X 는 줄 맨 앞에 남아 있어 다시 X 가 돕니다.",
        "1 s. X stayed at the head of its queue when preempted, so X runs again.",
      ],
    ],
    [
      "Y 는 X 가 스스로 멈출 때까지 못 돕니다. N 은 1 초에 50 ms, 5% 만 받았습니다.",
      "Y cannot run until X stops on its own. N got only 50 ms per second, 5%.",
    ],
  );

  const rr = make(
    RR,
    [0, 2, 4, 6, 10, 18, 19, 20],
    [
      [
        "이번에는 X 와 Y 가 RR 우선순위 10 입니다. 줄 맨 앞의 X 가 돕니다.",
        "This time X and Y are RR at priority 10. X, at the head, runs.",
      ],
      [
        "100 ms. X 가 퀀텀 100 ms 를 다 써 줄 끝으로 가고 Y 가 돕니다.",
        "100 ms. X has used its 100 ms quantum and goes to the back; Y runs.",
      ],
      ["200 ms. 다시 X 차례입니다.", "200 ms. X's turn again."],
      [
        "300 ms. 같은 우선순위끼리 100 ms 씩 번갈아 돕니다. N 은 계속 기다립니다.",
        "300 ms. Equal priorities alternate every 100 ms. N keeps waiting.",
      ],
      ["500 ms. 번갈아 돌기가 이어집니다.", "500 ms. The alternation goes on."],
      ["900 ms. Y 차례입니다.", "900 ms. Y's turn."],
      [
        "950 ms. fair 서버가 Y 를 밀어내고 N 에게 50 ms 를 줍니다.",
        "950 ms. The fair server preempts Y and gives N 50 ms.",
      ],
      [
        "1 초. 밀려난 Y 가 남은 50 ms 퀀텀을 마저 돕니다.",
        "1 s. Y, preempted earlier, finishes the 50 ms left of its quantum.",
      ],
    ],
    [
      "RR 은 같은 우선순위끼리 100 ms 씩 나눕니다. 이 PC 의 실험도 약 100 ms 마다 번갈았습니다.",
      "RR shares equal priorities in 100 ms turns. The test on this PC also alternated about every 100 ms.",
    ],
  );

  const higher = make(
    HIGHER,
    [0, 6, 10, 19, 20],
    [
      [
        "X 는 FIFO 우선순위 10, N 은 보통입니다. X 가 돕니다.",
        "X is FIFO at priority 10; N is normal. X runs.",
      ],
      [
        "300 ms. 우선순위 20 인 Z 가 깨어나 X 를 바로 밀어냅니다.",
        "300 ms. Z, at priority 20, wakes up and preempts X at once.",
      ],
      [
        "500 ms. Z 가 200 ms 일을 마쳤습니다. 줄 맨 앞에 남아 있던 X 가 이어서 돕니다.",
        "500 ms. Z has finished its 200 ms of work. X, still at the head, carries on.",
      ],
      ["950 ms. fair 서버가 N 에게 50 ms 를 줍니다.", "950 ms. The fair server gives N 50 ms."],
      ["1 초. X 가 다시 돕니다.", "1 s. X runs again."],
    ],
    [
      "실시간끼리는 높은 우선순위가 늘 먼저이고, 보통 태스크는 nice 와 상관없이 그 뒤입니다.",
      "Among real-time tasks, the higher priority always wins; normal tasks come after them, whatever their nice.",
    ],
  );

  return [
    { label: say("FIFO 둘", "Two FIFO"), frames: fifo },
    { label: say("RR 둘", "Two RR"), frames: rr },
    { label: say("더 높은 우선순위", "A higher priority"), frames: higher },
  ];
}
