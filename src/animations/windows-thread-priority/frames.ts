// 윈도우 스레드 우선순위 장면 (OS-018). 칸 하나가 퀀텀 하나, 일곱 칸씩 세 시나리오:
//   order    A, B 는 기본 8 (보통 클래스, 보통 수준), R 은 실시간 클래스 보통 수준이라 24. 높은 줄 먼저, 같은 줄은 번갈아
//   boost    W(8) 는 계산만, U(8) 는 입력을 기다리는 창 스레드. 입력에 깨어난 U 는 예로 +2 부스트(10), 퀀텀마다 1 씩 내린다
//   auto     MS Learn 의 예: T1(4) 이 잠금을 쥐고 T2(8) 에 밀리고, T3(12) 이 잠금에 막힌다. AutoBoost 가 T1 을 12 로 올린다
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { simulate, type Op, type WinMoment, type WinOptions, type WinThread } from "./model";

const runs = (k: number): Op[] => Array(k).fill("run");
export const HORIZON = 7;
export const BOOST = 2;

export const ORDER: readonly WinThread[] = [
  { name: "A", base: 8, arrival: 0, ops: runs(20) },
  { name: "B", base: 8, arrival: 0, ops: runs(20) },
  { name: "R", base: 24, arrival: 3, ops: runs(2) },
];
export const BOOSTED: readonly WinThread[] = [
  { name: "W", base: 8, arrival: 0, ops: runs(20) },
  { name: "U", base: 8, arrival: 0, ops: ["wait", ...runs(3), "wait"], wakes: [2] },
];
export const AUTO: readonly WinThread[] = [
  { name: "T1", base: 4, arrival: 0, ops: ["lock", "run", "run", "unlock", "run"] },
  { name: "T2", base: 8, arrival: 1, ops: runs(2) },
  { name: "T3", base: 12, arrival: 2, ops: ["lock", "run", "run", "unlock"] },
];

export type Mode = "order" | "boost" | "auto";

export interface WinState extends WinMoment {
  mode: Mode;
  names: string[];
  bases: number[];
  horizon: number;
  summary: boolean;
}

export const describe = (s: WinState) =>
  `quantum ${s.t} | cpu ${s.running === null ? "-" : s.names[s.running]} | ready ${
    s.ready.map((i) => s.names[i]).join(",") || "-"
  } | waiting ${s.waiting.map((i) => s.names[i]).join(",") || "-"} | blocked ${
    s.blocked.map((i) => s.names[i]).join(",") || "-"
  } | done ${s.done.map((i) => s.names[i]).join(",") || "-"} | priority ${s.names
    .map((n, i) => `${n} ${s.prio[i]} (base ${s.bases[i]})`)
    .join(
      ", ",
    )}${s.holder !== null ? ` | lock ${s.names[s.holder]}` : ""}${s.summary ? " | summary" : ""}`;

function build(threads: readonly WinThread[], opts: WinOptions, mode: Mode): WinState[] {
  return simulate(threads, opts, HORIZON).map((m) => ({
    ...m,
    mode,
    names: threads.map((t) => t.name),
    bases: threads.map((t) => t.base),
    horizon: HORIZON,
    summary: false,
  }));
}

export function scenarios(locale: Locale): Scenario<WinState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const make = (states: WinState[], lines: [string, string][], wrap: [string, string]) => {
    if (states.length !== lines.length)
      throw new Error(`윈도우 단계 ${states.length} 와 문구 ${lines.length} 가 다르다`);
    const frames: Frame<WinState>[] = states.map((state, k) => ({
      state,
      caption: say(...lines[k]),
    }));
    frames.push({ state: { ...states.at(-1)!, summary: true }, caption: say(...wrap) });
    return frames;
  };

  const order = make(
    build(ORDER, { boost: BOOST, autoBoost: false }, "order"),
    [
      [
        "A 와 B 는 기본 우선순위 8 입니다. 칸 하나가 퀀텀 하나, 줄 맨 앞의 A 가 돕니다.",
        "A and B have base priority 8. One cell is one quantum; A, at the head of the queue, runs.",
      ],
      [
        "A 가 퀀텀을 마치고 줄 끝으로 갑니다. 같은 8 인 B 가 돕니다.",
        "A finishes its quantum and goes to the back. B, also at 8, runs.",
      ],
      [
        "같은 우선순위끼리는 퀀텀마다 번갈아 돕니다.",
        "Threads of equal priority take turns, one quantum each.",
      ],
      [
        "실시간 클래스의 R(기본 24) 이 준비되자 R 이 바로 돕니다.",
        "R, in the real-time class with base 24, becomes ready and runs at once.",
      ],
      [
        "R 이 한 퀀텀 더 돕니다. 8 인 둘은 기다립니다.",
        "R runs one more quantum. The two at 8 wait.",
      ],
      [
        "R 이 끝나자 8 의 줄 맨 앞인 B 가 돕니다.",
        "R finishes, and B, at the head of the queue for 8, runs.",
      ],
      ["다시 A 와 B 가 번갈아 돕니다.", "A and B take turns again."],
      ["B 차례입니다.", "B's turn."],
    ],
    [
      "가장 높은 줄이 먼저, 같은 줄은 번갈아 돕니다. 점선 위 16 ~ 31 은 실시간 클래스의 자리입니다.",
      "The highest queue goes first and equal queues alternate. Above the dashed line, 16 to 31, is the real-time class.",
    ],
  );

  const boost = make(
    build(BOOSTED, { boost: BOOST, autoBoost: false }, "boost"),
    [
      [
        "W 는 계산만 하고, U 는 키 입력을 기다리는 창 스레드입니다. 기본은 둘 다 8 입니다.",
        "W only computes; U is a window thread waiting for a key press. Both have base 8.",
      ],
      [
        "기다리는 U 는 CPU 를 받지 않습니다. W 혼자 돕니다.",
        "While U waits it gets no CPU. W runs alone.",
      ],
      [
        "키 입력으로 기다림이 풀린 U 가 10 으로 부스트되어 W 를 밀어냅니다.",
        "A key press ends U's wait; U is boosted to 10 and preempts W.",
      ],
      [
        "U 가 퀀텀을 마쳐 9 로 내려갔습니다. 아직 8 보다 높아 U 가 또 돕니다.",
        "U finished a quantum and dropped to 9. Still above 8, so U runs again.",
      ],
      [
        "U 가 기본 8 로 돌아왔습니다. 이제 W 와 같은 줄에서 번갈아 돕니다.",
        "U is back at its base of 8 and now takes turns with W in the same queue.",
      ],
      [
        "U 차례입니다. 할 일을 마치면 다시 입력을 기다립니다.",
        "U's turn. When its work is done it waits for input again.",
      ],
      ["U 가 다시 입력을 기다립니다. W 가 돕니다.", "U waits for input again. W runs."],
      ["W 혼자 돕니다.", "W runs alone."],
    ],
    [
      "부스트는 깨어난 스레드를 잠깐 높였다가 퀀텀마다 1 씩 내립니다. 기본 0 ~ 15 만 받습니다.",
      "A boost lifts a thread whose wait just ended, then lowers it by 1 per quantum. Only base 0 to 15 get boosts.",
    ],
  );

  const auto = make(
    build(AUTO, { boost: 0, autoBoost: true }, "auto"),
    [
      [
        "T1(기본 4) 이 잠금을 잡고 돕니다. MS Learn 의 예와 같은 숫자입니다.",
        "T1 (base 4) takes the lock and runs. The numbers match the MS Learn example.",
      ],
      [
        "T2(8) 가 준비되어 T1 을 밀어냅니다. T1 은 잠금을 쥔 채 기다립니다.",
        "T2 (8) becomes ready and preempts T1, which waits while holding the lock.",
      ],
      [
        "T3(12) 이 와서 잠금에 막힙니다. AutoBoost 가 주인 T1 을 12 로 올립니다.",
        "T3 (12) arrives and blocks on the lock. AutoBoost raises the owner, T1, to 12.",
      ],
      [
        "T1 이 잠금을 놓고 4 로 돌아갑니다. 잠금을 받은 T3 이 돕니다.",
        "T1 releases the lock and falls back to 4. T3 gets the lock and runs.",
      ],
      ["T3 이 한 퀀텀 더 돕니다.", "T3 runs one more quantum."],
      ["T3 이 끝나고 T2 가 돕니다.", "T3 finishes and T2 runs."],
      ["T2 가 끝나고 T1 이 남은 일을 합니다.", "T2 finishes and T1 does its remaining work."],
      ["모두 끝났습니다.", "All done."],
    ],
    [
      "AutoBoost 가 없으면 T2 가 계속 돌아 T3 은 T2 가 끝나고 T1 이 놓을 때까지 막힙니다.",
      "Without AutoBoost, T2 at 8 keeps running, and T3 stays blocked until T2 finishes and T1 releases the lock.",
    ],
  );

  return [
    { label: say("높은 쪽 먼저", "Highest first"), frames: order },
    { label: say("부스트와 감쇠", "Boost and decay"), frames: boost },
    { label: "AutoBoost", frames: auto },
  ];
}
