// MLFQ 장면 (OS-018, OSTEP 8장). 층은 셋, 퀀텀(= 할당)은 위부터 3, 3, 6. 세 시나리오:
//   short    A(0, 8) 와 B(5, 2): 새 일은 맨 위에서 시작하고(규칙 3), 퀀텀을 다 쓰면 내려가며(규칙 4), 위층 일이 아래층 일을
//            밀어낸다(규칙 1). 짧은 B 는 위에서 빨리 끝나 SJF 를 흉내 낸다
//   game     옛 규칙 4a, 4b: G(3, CPU 2 와 입출력 1 을 네 번) 는 퀀텀 3 을 다 쓰기 전에 입출력을 해 맨 위에 머문다.
//            시각 3 부터 11 칸 가운데 8 칸을 G 가 쓰고 14 에 끝난다
//   count    규칙 4: 같은 두 일. 입출력을 해도 쓴 시간이 쌓여 G 도 내려가고, 둘이 나눠 쓴다. G 는 20 에 끝난다
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { eventful, simulate, type MJob, type MMoment } from "./model";

export const SLICES = [3, 3, 6] as const;
export const SHORT: readonly MJob[] = [
  { name: "A", arrival: 0, bursts: [8] },
  { name: "B", arrival: 5, bursts: [2] },
];
export const GAME: readonly MJob[] = [
  { name: "A", arrival: 0, bursts: [12] },
  { name: "G", arrival: 3, bursts: [2, 2, 2, 2], io: 1 },
];

export interface MlfqState extends MMoment {
  names: string[];
  slices: number[];
  accounting: boolean;
  horizon: number;
  withIo: boolean;
  /** 끝 단계의 정리 */
  summary: boolean;
}

const LEVEL = ["top", "mid", "low"];

export const describe = (s: MlfqState) =>
  `t ${s.t} | ${s.accounting ? "rule 4" : "rules 4a 4b"} | ${s.queues
    .map(
      (q, l) =>
        `${LEVEL[l]} ${q.map((i) => s.names[i] + (s.running === i ? "*" : "")).join(",") || "-"}`,
    )
    .join(" | ")} | cpu ${s.running === null ? "-" : s.names[s.running]} | io ${
    s.io.map((i) => s.names[i]).join(",") || "-"
  } | done ${s.done.map((i) => s.names[i]).join(",") || "-"} | used ${s.names
    .map((n, i) => `${n}${s.used[i]}/${s.level[i] >= 0 ? s.slices[s.level[i]] : "-"}`)
    .join(",")}${s.summary ? " | summary" : ""}`;

function build(jobs: readonly MJob[], accounting: boolean): MlfqState[] {
  const all = simulate(jobs, { slices: SLICES, accounting });
  const horizon = all.at(-1)!.t;
  const extra = {
    names: jobs.map((j) => j.name),
    slices: [...SLICES],
    accounting,
    horizon,
    withIo: jobs.some((j) => j.bursts.length > 1),
    summary: false,
  };
  // 도는 일도 제 층 줄 맨 앞에 넣어 그린다 (장면은 CPU 자리를 따로 두지 않는다)
  return eventful(all).map((m) => {
    const queues = m.queues.map((q) => [...q]);
    if (m.running !== null) queues[m.level[m.running]].unshift(m.running);
    return { ...m, queues, ...extra };
  });
}

export function scenarios(locale: Locale): Scenario<MlfqState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const make = (
    jobs: readonly MJob[],
    accounting: boolean,
    lines: [string, string][],
    wrap: [string, string],
  ) => {
    const states = build(jobs, accounting);
    if (states.length !== lines.length)
      throw new Error(`MLFQ 단계 ${states.length} 와 문구 ${lines.length} 가 다르다`);
    const frames: Frame<MlfqState>[] = states.map((state, k) => ({
      state,
      caption: say(...lines[k]),
    }));
    frames.push({ state: { ...states.at(-1)!, summary: true }, caption: say(...wrap) });
    return frames;
  };

  const short = make(
    SHORT,
    true,
    [
      [
        "시각 0. 새 일 A 는 맨 위 큐에서 시작합니다. 퀀텀은 위부터 3, 3, 6 입니다.",
        "Time 0. The new job A starts in the top queue. The quanta are 3, 3 and 6 from the top.",
      ],
      [
        "시각 3. A 가 맨 위의 퀀텀 3 을 다 써 가운데 큐로 내려갑니다.",
        "Time 3. A uses up the top quantum of 3 and moves down to the middle queue.",
      ],
      [
        "시각 5. 새 일 B 가 맨 위로 들어와 가운데의 A 를 밀어냅니다.",
        "Time 5. The new job B enters at the top and preempts A in the middle.",
      ],
      [
        "시각 7. 짧은 B 는 맨 위에서 끝났습니다. A 가 다시 돕니다.",
        "Time 7. The short job B finished in the top queue. A runs again.",
      ],
      [
        "시각 8. A 는 가운데에서 모두 3 을 써 맨 아래로 내려갑니다.",
        "Time 8. A has used 3 in all in the middle and moves down to the bottom.",
      ],
      ["시각 10. A 도 끝났습니다.", "Time 10. A finishes too."],
    ],
    [
      "길이를 몰라도 짧은 B 는 위에서 빨리 끝나고, 긴 A 는 아래로 내려갑니다.",
      "Without knowing any lengths, the short B finishes quickly up top and the long A sinks.",
    ],
  );

  const game = make(
    GAME,
    false,
    [
      [
        "시각 0. 옛 규칙 4a, 4b 로 돌립니다. A 가 맨 위에서 시작합니다.",
        "Time 0. This run uses the old rules 4a and 4b. A starts at the top.",
      ],
      [
        "시각 3. A 는 퀀텀 3 을 다 써 가운데로 가고, 새로 온 G 가 돕니다.",
        "Time 3. A uses up its quantum of 3 and moves to the middle; G, just arrived, runs.",
      ],
      [
        "시각 5. G 는 2 만 쓰고 입출력을 합니다. 옛 규칙은 쓴 시간을 0 으로 되돌립니다.",
        "Time 5. G uses only 2, then does I/O. The old rule resets its used time to 0.",
      ],
      [
        "시각 6. 입출력을 마친 G 가 맨 위로 돌아와 가운데의 A 를 밀어냅니다.",
        "Time 6. Done with I/O, G returns to the top and preempts A in the middle.",
      ],
      [
        "시각 8. G 가 또 2 만 쓰고 입출력을 합니다. 쓴 시간은 다시 0 입니다.",
        "Time 8. G again uses just 2 and does I/O. Its used time is back to 0.",
      ],
      [
        "시각 9. G 가 또 A 를 밀어냅니다. A 는 가운데에서 2 를 썼습니다.",
        "Time 9. G preempts A again. A has used 2 in the middle.",
      ],
      [
        "시각 11. 같은 일이 되풀이됩니다. A 는 G 가 입출력하는 틈에만 돕니다.",
        "Time 11. The same thing repeats. A runs only in the gaps while G does I/O.",
      ],
      [
        "시각 12. A 는 가운데 퀀텀을 다 써 맨 아래로 갑니다. G 는 여전히 맨 위입니다.",
        "Time 12. A uses up the middle quantum and drops to the bottom. G is still at the top.",
      ],
      [
        "시각 14. G 가 끝났습니다. 시각 3 부터 11 칸 가운데 8 칸을 G 가 썼습니다.",
        "Time 14. G finishes. Of the 11 units since time 3, G used 8.",
      ],
      ["시각 20. A 가 끝났습니다.", "Time 20. A finishes."],
    ],
    [
      "퀀텀을 다 쓰기 전에 입출력을 하면 G 처럼 맨 위에 머물며 CPU 를 차지합니다.",
      "A job that does I/O just before its quantum runs out stays at the top, like G, and hogs the CPU.",
    ],
  );

  const count = make(
    GAME,
    true,
    [
      [
        "시각 0. 같은 두 일입니다. 이번에는 규칙 4 로 쓴 시간을 모두 셉니다.",
        "Time 0. The same two jobs, but now rule 4 counts all the time used.",
      ],
      [
        "시각 3. A 는 가운데로 내려가고 G 가 돕니다.",
        "Time 3. A moves down to the middle and G runs.",
      ],
      [
        "시각 5. G 가 2 를 쓰고 입출력을 합니다. 쓴 시간 2 는 그대로 남습니다.",
        "Time 5. G uses 2 and does I/O. The 2 it used stays on the books.",
      ],
      [
        "시각 6. G 가 돌아와 A 를 밀어냅니다. 맨 위에서 남은 할당은 1 뿐입니다.",
        "Time 6. G returns and preempts A. It has only 1 left of its top allotment.",
      ],
      [
        "시각 7. G 는 맨 위에서 모두 3 을 써 가운데로 내려갑니다. A 차례입니다.",
        "Time 7. G has used 3 in all at the top and moves to the middle. A's turn.",
      ],
      [
        "시각 9. A 가 가운데 퀀텀을 다 써 아래로 가고, G 가 버스트를 마저 돕니다.",
        "Time 9. A uses up the middle quantum and drops; G finishes its burst.",
      ],
      [
        "시각 10. G 가 입출력을 하는 동안 아래의 A 가 돕니다.",
        "Time 10. While G does I/O, A runs from the bottom.",
      ],
      [
        "시각 11. 가운데의 G 가 돌아와 아래의 A 를 밀어냅니다.",
        "Time 11. G, in the middle, returns and preempts A at the bottom.",
      ],
      [
        "시각 13. G 도 가운데에서 3 을 다 써 맨 아래로 내려갑니다.",
        "Time 13. G also uses up 3 in the middle and drops to the bottom.",
      ],
      [
        "시각 14. 이제 둘 다 아래 큐라 돌아온 G 가 A 를 밀어내지 못합니다.",
        "Time 14. Both are in the bottom queue now, so the returning G cannot preempt A.",
      ],
      [
        "시각 18. A 가 끝나고 G 가 남은 2 를 돕니다.",
        "Time 18. A finishes, and G runs its last 2.",
      ],
      ["시각 20. G 도 끝났습니다.", "Time 20. G finishes too."],
    ],
    [
      "입출력으로 쪼개 써도 결국 내려갑니다. G 는 14 가 아니라 20 에 끝났습니다.",
      "Splitting the work with I/O no longer helps: G finished at 20, not 14.",
    ],
  );

  return [
    { label: say("짧은 일이 오면", "A short job arrives"), frames: short },
    { label: say("입출력으로 버티기", "Gaming with I/O"), frames: game },
    { label: say("쓴 시간을 모두 센다", "Counting all the time"), frames: count },
  ];
}
