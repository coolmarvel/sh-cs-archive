// 표 하나에 걸리는 잠금과 줄 (DB-006). 새 요청은 쥔 쪽뿐 아니라 앞에서 기다리는 쪽과도 부딪치면 그 뒤에 선다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LockTable, type TableMode } from "../row-locks/lock-table";

export type Who = "T1" | "T2" | "T3" | "T4" | "T5";

/** 문장의 종류와 저마다 얻는 표 잠금 */
export const JOBS = {
  read: "ACCESS SHARE",
  update: "ROW EXCLUSIVE",
  index: "SHARE",
  column: "ACCESS EXCLUSIVE",
} as const satisfies Record<string, TableMode>;
export type Job = keyof typeof JOBS;

export interface Turn {
  who: Who;
  job: Job;
}

export interface TableState {
  held: readonly Turn[];
  line: readonly Turn[];
  now: readonly Who[];
  /** 표에 열이 더해졌나 */
  column: boolean;
  /** 색인이 다 만들어졌나 */
  indexed: boolean;
  /** 기다리다 물러난 쪽 */
  gaveUp: Who | null;
  /** 문장은 끝났지만 트랜잭션을 열어 둔 쪽 */
  open: Who | null;
}

type Move =
  | { who: Who; do: "ask"; job: Job }
  | { who: Who; do: "end" | "timeout" }
  /** 트랜잭션을 열어 둔 채 쉰다 */
  | { who: Who; do: "rest" };

const KEY = "accounts";

/** 한 단계에 여러 움직임을 묶을 수 있다 */
export function run(steps: readonly (readonly Move[])[]): TableState[] {
  const locks = new LockTable();
  const jobs = new Map<Who, Job>();
  let state: TableState = {
    held: [],
    line: [],
    now: [],
    column: false,
    indexed: false,
    gaveUp: null,
    open: null,
  };
  const states = [state];
  for (const step of steps) {
    state = { ...state, now: [], gaveUp: null };
    for (const m of step) {
      let woken: string[] = [];
      if (m.do === "ask") {
        jobs.set(m.who, m.job);
        locks.ask(m.who, KEY, JOBS[m.job]);
      } else if (m.do === "rest") state = { ...state, open: m.who };
      else if (m.do === "timeout") {
        woken = locks.giveUp(m.who);
        state = { ...state, gaveUp: m.who };
      } else {
        const job = jobs.get(m.who);
        if (job === "column") state = { ...state, column: true };
        if (job === "index") state = { ...state, indexed: true };
        if (state.open === m.who) state = { ...state, open: null };
        woken = locks.release(m.who);
      }
      state = {
        ...state,
        now: [...new Set([...state.now, ...(m.do === "end" ? [] : [m.who]), ...(woken as Who[])])],
      };
    }
    const turns = (xs: readonly { who: string }[]) =>
      xs.map((a) => ({ who: a.who as Who, job: jobs.get(a.who as Who)! }));
    state = { ...state, held: turns(locks.holders(KEY)), line: turns(locks.waiters(KEY)) };
    states.push(state);
  }
  return states;
}

export function scenarios(locale: Locale): Scenario<TableState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: TableState[], captions: string[]): Scenario<TableState> => ({
    label,
    frames: captions.map((caption, i): Frame<TableState> => ({ state: states[i], caption })),
  });
  const queue = run([
    [
      { who: "T1", do: "ask", job: "read" },
      { who: "T1", do: "rest" },
    ],
    [{ who: "T2", do: "ask", job: "update" }],
    [
      { who: "T2", do: "end" },
      { who: "T3", do: "ask", job: "column" },
    ],
    [{ who: "T4", do: "ask", job: "read" }],
    [{ who: "T5", do: "ask", job: "read" }],
    [{ who: "T1", do: "end" }],
    [{ who: "T3", do: "end" }],
  ]);
  const limit = run([
    [
      { who: "T1", do: "ask", job: "read" },
      { who: "T1", do: "rest" },
    ],
    [{ who: "T3", do: "ask", job: "column" }],
    [{ who: "T4", do: "ask", job: "read" }],
    [{ who: "T3", do: "timeout" }],
    [
      { who: "T4", do: "end" },
      { who: "T1", do: "end" },
    ],
    [{ who: "T3", do: "ask", job: "column" }],
    [{ who: "T3", do: "end" }],
  ]);
  const build = run([
    [{ who: "T1", do: "ask", job: "index" }],
    [{ who: "T2", do: "ask", job: "read" }],
    [
      { who: "T2", do: "end" },
      { who: "T3", do: "ask", job: "update" },
    ],
    [{ who: "T4", do: "ask", job: "update" }],
    [{ who: "T1", do: "end" }],
  ]);
  return [
    make(ko ? "열 하나 더하기" : "Adding a column", queue, [
      ko
        ? "계좌 표입니다. 줄과 따로 표에도 잠금이 있고, 읽기만 해도 하나를 얻습니다."
        : "The accounts table. A table has locks of its own, and even a plain read takes one.",
      ko
        ? "T1 이 표를 읽고, 트랜잭션을 닫지 않은 채 쉽니다. 얻은 잠금도 그대로 쥐고 있습니다."
        : "T1 reads the table and then rests with its transaction open. It keeps the lock it took.",
      ko
        ? "T2 가 줄을 고칩니다. 읽기와 고치기는 표에서 부딪치지 않아 함께 쥡니다."
        : "T2 updates a row. Reading and updating do not clash at the table, so both hold it.",
      ko
        ? "T2 는 끝났습니다. T3 은 열을 더하려 하는데, 표를 혼자 쥐어야 해서 T1 을 기다립니다."
        : "T2 is done. T3 wants to add a column. It must hold the table alone, so it waits for T1.",
      ko
        ? "T4 는 읽기만 합니다. T1 과는 부딪치지 않지만, 앞에 선 T3 과 부딪쳐 그 뒤에 섭니다."
        : "T4 only reads. It does not clash with T1, but it clashes with T3 ahead, so it lines up.",
      ko
        ? "뒤에 오는 읽기는 모두 줄을 섭니다. 쉬는 T1 하나 때문에 표 전체가 멈췄습니다."
        : "Every later read lines up as well. One resting T1 has brought the whole table to a stop.",
      ko
        ? "T1 이 끝나자 T3 이 표를 혼자 쥐고 열을 더합니다. 이 일 자체는 잠깐입니다."
        : "T1 ends, and T3 holds the table alone and adds the column. The work itself is quick.",
      ko
        ? "T3 이 끝나자 T4 와 T5 가 함께 읽습니다. 오래 걸린 것은 일이 아니라 기다림이었습니다."
        : "T3 is done, and T4 and T5 read together. What took long was the waiting, not the work.",
    ]),
    make(ko ? "기다림에 한도를" : "With a time limit", limit, [
      ko
        ? "같은 일을 다시 합니다. 이번에는 T3 이 잠금을 1초까지만 기다리기로 합니다."
        : "The same again. This time T3 decides to wait for its lock for one second at most.",
      ko
        ? "T1 이 읽고 나서, 트랜잭션을 닫지 않은 채 쉽니다."
        : "T1 reads and then rests with its transaction open.",
      ko
        ? "T3 이 열을 더하려다 기다립니다. 시계가 돌기 시작합니다."
        : "T3 wants to add a column and has to wait. Its clock starts.",
      ko ? "T4 가 읽으러 와서 T3 뒤에 섭니다." : "T4 comes to read and lines up behind T3.",
      ko
        ? "1초가 지나 T3 이 오류로 물러납니다. 길이 트여 T4 는 바로 읽습니다."
        : "A second passes and T3 gives up with an error. The way is clear, and T4 reads at once.",
      ko ? "얼마 뒤 T4 도 T1 도 끝났습니다." : "A little later both T4 and T1 are done.",
      ko
        ? "T3 이 다시 해 봅니다. 이번에는 아무도 없어 곧바로 표를 쥡니다."
        : "T3 tries again. Nobody is there now, so it holds the table at once.",
      ko
        ? "열이 더해졌습니다. 남을 세운 시간은 길어야 1초였습니다."
        : "The column is there. The others were kept waiting for one second at most.",
    ]),
    make(ko ? "색인 만들기" : "Building an index", build, [
      ko ? "이번에는 이 표에 색인을 만듭니다." : "This time an index is being built on the table.",
      ko
        ? "T1 이 색인을 만듭니다. 그동안 줄이 바뀌면 안 되니, 고치기를 막는 잠금을 쥡니다."
        : "T1 builds the index. Rows must not change meanwhile, so its lock keeps updates out.",
      ko
        ? "T2 의 읽기는 부딪치지 않아 그대로 지나갑니다."
        : "T2's read does not clash with that, and it goes through.",
      ko
        ? "T2 는 읽고 떠났습니다. T3 은 줄을 고치려다 섭니다. 읽기는 되는데 쓰기만 멈췄습니다."
        : "T2 has read and left. T3 wants to update a row and has to stop. Reads work, but writes do not.",
      ko ? "T4 의 고치기도 그 뒤에 섭니다." : "T4's update lines up behind it.",
      ko
        ? "색인이 다 되자 밀린 고치기가 함께 지나갑니다. 고치기끼리는 표에서 부딪치지 않습니다."
        : "With the index ready, the updates go through together. They do not clash at the table.",
    ]),
  ];
}

export function describe(s: TableState): string {
  const name = { read: "읽기", update: "고치기", index: "색인 만들기", column: "열 더하기" };
  const list = (xs: readonly Turn[]) => xs.map((t) => `${t.who} ${name[t.job]}`).join(", ");
  const held = s.held.length ? `쥔 쪽 ${list(s.held)}` : "쥔 쪽 없음";
  const line = s.line.length ? `기다리는 쪽 ${list(s.line)}` : "기다리는 쪽 없음";
  const end = s.gaveUp ? `, ${s.gaveUp} 시간 초과` : "";
  return `계좌 표${s.column ? "(열 더함)" : ""}${s.indexed ? "(색인 있음)" : ""}: ${held}, ${line}${end}`;
}
