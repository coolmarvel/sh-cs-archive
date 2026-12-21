// 리눅스 공정 스케줄러와 nice (OS-018). 한 번에 3 ms 씩, vruntime 이 가장 작은 일(같으면 앞의 일)이 돈다. 세 시나리오:
//   equal    nice 0 둘: 무게 1024 둘이라 번갈아, 50 대 50
//   nice5    nice 0 과 5: 무게 1024 와 335. B 의 vruntime 은 3 ms 에 9.2 씩 늘어 A 가 세 번 돌 때 B 는 한 번, 75 대 25
//   groups   컨테이너(cgroup) 둘, 무게가 같다: X 에 일 하나, Y 에 넷. 그룹을 먼저 고르고 그 안에서 고른다. X1 50%, Y 의 넷 12.5% 씩
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { TURN, groupsOf, run, weightOf, type Task } from "./model";

export const EQUAL: readonly Task[] = [
  { name: "A", nice: 0 },
  { name: "B", nice: 0 },
];
export const NICE5: readonly Task[] = [
  { name: "A", nice: 0 },
  { name: "B", nice: 5 },
];
export const GROUPS: readonly Task[] = [
  { name: "X1", nice: 0, group: "X" },
  { name: "Y1", nice: 0, group: "Y" },
  { name: "Y2", nice: 0, group: "Y" },
  { name: "Y3", nice: 0, group: "Y" },
  { name: "Y4", nice: 0, group: "Y" },
];

/** 소수 첫째 자리 */
export const show = (n: number) => String(Math.round(n * 10) / 10);

export interface CfsState {
  tasks: { name: string; nice: number; weight: number; group: string | null }[];
  groups: string[];
  /** 지금까지 돈 횟수 */
  turns: number;
  /** 방금 돈 작업 */
  ran: number | null;
  /** 보이는 값 (소수 첫째 자리) */
  vruntime: string[];
  cpu: number[];
  groupVruntime: string[];
  /** 줄의 눈금 끝 (시나리오 안에서 같다) */
  scale: number;
  summary: boolean;
}

export const describe = (s: CfsState) =>
  `turn ${s.turns} | ran ${s.ran === null ? "-" : s.tasks[s.ran].name} | ${s.tasks
    .map((t, i) => `${t.name} nice ${t.nice} w ${t.weight} cpu ${s.cpu[i]} vr ${s.vruntime[i]}`)
    .join(
      " | ",
    )}${s.groups.length ? ` | groups ${s.groups.map((g, i) => `${g} ${s.groupVruntime[i]}`).join(", ")}` : ""}${
    s.summary ? " | summary" : ""
  }`;

function build(tasks: readonly Task[], turns: number): CfsState[] {
  const steps = run(tasks, turns);
  const groups = groupsOf(tasks);
  const all = [0, ...steps.flatMap((s) => [...s.vruntime, ...Object.values(s.groupVruntime)])];
  const scale = Math.ceil(Math.max(...all) / 10) * 10;
  const base = {
    tasks: tasks.map((t) => ({
      name: t.name,
      nice: t.nice,
      weight: weightOf(t.nice),
      group: t.group ?? null,
    })),
    groups,
    scale,
    summary: false,
  };
  const zero = tasks.map(() => 0);
  return [
    {
      ...base,
      turns: 0,
      ran: null,
      vruntime: zero.map(show),
      cpu: zero,
      groupVruntime: groups.map(() => "0"),
    },
    ...steps.map((s, k) => ({
      ...base,
      turns: k + 1,
      ran: s.ran,
      vruntime: s.vruntime.map(show),
      cpu: s.cpu,
      groupVruntime: groups.map((g) => show(s.groupVruntime[g])),
    })),
  ];
}

export function scenarios(locale: Locale): Scenario<CfsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const make = (tasks: readonly Task[], lines: [string, string][], wrap: [string, string]) => {
    const states = build(tasks, lines.length - 1);
    const frames: Frame<CfsState>[] = states.map((state, k) => ({
      state,
      caption: say(...lines[k]),
    }));
    frames.push({ state: { ...states.at(-1)!, summary: true }, caption: say(...wrap) });
    return frames;
  };
  const step = (TURN * 1024) / weightOf(5);

  const equal = make(
    EQUAL,
    [
      [
        "nice 0 인 A 와 B, 무게는 둘 다 1024 입니다. vruntime 은 0 에서 시작합니다.",
        "A and B are both nice 0, weight 1024. Their vruntime starts at 0.",
      ],
      [
        "vruntime 이 같으면 앞의 A 부터 3 ms 돕니다. A 의 vruntime 도 3 늘었습니다.",
        "With equal vruntime, A goes first and runs 3 ms. Its vruntime also grows by 3.",
      ],
      ["이제 B 의 vruntime 이 더 작아 B 가 돕니다.", "Now B has the smaller vruntime, so B runs."],
      [
        "다시 A 가 작습니다. 무게 1024 는 1 ms 돌면 vruntime 도 1 ms 늘어납니다.",
        "A is smaller again. At weight 1024, each ms of running adds 1 ms of vruntime.",
      ],
      [
        "둘이 번갈아 돕니다. 늘 가장 뒤처진 일이 CPU 를 받습니다.",
        "They take turns. The task furthest behind always gets the CPU.",
      ],
      [
        "A 가 돕니다. 실제로 쓴 CPU 와 vruntime 이 같습니다.",
        "A runs. Its real CPU time and vruntime are equal.",
      ],
      [
        "B 가 돕니다. 여섯 번 가운데 세 번씩, 9 ms 씩 썼습니다.",
        "B runs. Three turns each out of six: 9 ms apiece.",
      ],
    ],
    [
      "무게가 같으면 50 대 50 입니다. 이 PC 에서 nice 0 둘은 50.0 대 50.0 이었습니다.",
      "Equal weights split 50/50. On this PC, two nice 0 loops measured 50.0 to 50.0.",
    ],
  );

  const nice5 = make(
    NICE5,
    [
      [
        "A 는 nice 0, 무게 1024. B 는 nice 5, 무게 335 입니다. 둘 다 0 에서 시작합니다.",
        "A is nice 0, weight 1024. B is nice 5, weight 335. Both start at 0.",
      ],
      [
        "같으니 앞의 A 가 3 ms 돕니다. A 는 3 이 됩니다.",
        "They tie, so A goes first for 3 ms. A is now at 3.",
      ],
      [
        `B 가 3 ms 돕니다. 무게가 작아 vruntime 은 3 이 아니라 ${show(step)} 늘었습니다.`,
        `B runs 3 ms. Its weight is small, so its vruntime grew by ${show(step)}, not 3.`,
      ],
      ["3 인 A 가 더 작아 돕니다. A 는 6 입니다.", "A, at 3, is smaller and runs. A is at 6."],
      ["6 도 9.2 보다 작아 A 가 또 돕니다.", "6 is still below 9.2, so A runs again."],
      ["9 도 9.2 보다 작아 A 가 세 번째로 돕니다.", "9 is still below 9.2: A runs a third time."],
      [
        "이제 9.2 인 B 가 12 인 A 보다 작아 B 가 돕니다. B 는 18.3 이 됩니다.",
        "Now B, at 9.2, is below A at 12, so B runs and reaches 18.3.",
      ],
      ["A 가 다시 돕니다. 15 가 되었습니다.", "A runs again and reaches 15."],
      [
        "A 가 18 이 됩니다. 실제 CPU 는 A 18 ms, B 6 ms 입니다.",
        "A reaches 18. Real CPU time: A 18 ms, B 6 ms.",
      ],
    ],
    [
      "몫은 무게 비율대로 약 75 대 25 입니다. 이 PC 에서는 75.3 대 24.7 을 쟀습니다.",
      "The split follows the weights, 1024 to 335, about 75/25. This PC measured 75.3 to 24.7.",
    ],
  );

  const groups = make(
    GROUPS,
    [
      [
        "컨테이너 X 에 일 하나, Y 에 일 넷. 두 그룹의 무게는 같습니다.",
        "Container X has one task and Y has four. The two groups weigh the same.",
      ],
      [
        "먼저 그룹을 고릅니다. 둘 다 0 이라 앞의 X, 그 안의 X1 이 돕니다.",
        "First a group is picked. Both are at 0, so X goes first, and X1 inside it runs.",
      ],
      [
        "이제 그룹 Y 가 뒤처져 Y 안에서 vruntime 이 가장 작은 Y1 이 돕니다.",
        "Now group Y is behind, and Y1, the smallest vruntime inside Y, runs.",
      ],
      [
        "그룹 X 와 Y 가 번갈아 돕니다. X 에는 X1 뿐입니다.",
        "Groups X and Y take turns. X holds only X1.",
      ],
      [
        "Y 차례에는 Y 안의 넷이 돌아가며 받습니다. 이번은 Y2 입니다.",
        "On Y's turns, the four inside Y take turns. This time it is Y2.",
      ],
      ["X1 이 또 돕니다.", "X1 runs again."],
      ["Y3 차례입니다.", "Y3's turn."],
      ["X1 은 벌써 12 ms 를 썼습니다.", "X1 has already used 12 ms."],
      [
        "Y4 까지 한 번씩 돌았습니다. Y 의 넷은 3 ms 씩입니다.",
        "Y4 has had its turn too. Each of the four in Y has 3 ms.",
      ],
    ],
    [
      "그룹마다 반씩이라 X1 은 50%, Y 의 넷은 12.5% 씩입니다. 그룹이 없으면 20% 씩입니다.",
      "Each group gets half: X1 50%, each of Y's four 12.5%. Without groups, each would get 20%.",
    ],
  );

  return [
    { label: say("nice 0 둘", "Two nice 0"), frames: equal },
    { label: say("nice 0 과 5", "nice 0 and 5"), frames: nice5 },
    { label: say("컨테이너 둘", "Two containers"), frames: groups },
  ];
}
