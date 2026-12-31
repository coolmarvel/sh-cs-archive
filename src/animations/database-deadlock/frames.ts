// 서로를 기다리는 트랜잭션들 (DB-006). 데이터베이스는 고리를 찾으면 하나를 되돌려 나머지를 보낸다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LockTable } from "../row-locks/lock-table";

export type Who = "T1" | "T2" | "T3";
export type Key = "A" | "B" | "C";
export const START: Readonly<Record<Key, number>> = { A: 100, B: 100, C: 100 };

/** add 는 잔액에 더하고 빼는 UPDATE, end 는 확정, abort 는 데이터베이스가 되돌리기, check 는 고리 찾기 */
export type Move =
  { who: Who; do: "add"; key: Key; by: number } | { who: Who; do: "end" | "abort" | "check" };

export interface DeadlockState {
  /** lanes 는 줄마다 칸 하나, ring 은 누가 누구를 기다리는지만 그린 그림 */
  view: "lanes" | "ring";
  keys: readonly Key[];
  rows: Readonly<Record<Key, number>>;
  held: Readonly<Record<Key, { who: Who; draft: number } | null>>;
  line: Readonly<Record<Key, readonly { who: Who; by: number }[]>>;
  /** 이번 단계에 움직인 쪽들 */
  now: readonly Who[];
  /** 돌아서 제자리로 오는 기다림. 없으면 빈 줄 */
  ring: readonly Who[];
  /** 데이터베이스가 그 고리를 찾았나 */
  found: boolean;
  /** 이번 단계에 되돌려진 쪽 */
  victim: Who | null;
  /** 끝난 쪽 */
  done: readonly Who[];
}

/** who 에서 막는 쪽으로 따라가다 who 로 돌아오면 그 길을, 아니면 빈 줄을 돌려준다 */
export function ringFrom(locks: LockTable, who: Who): Who[] {
  const path = [who];
  for (;;) {
    const next = locks.blockers(path.at(-1)!)[0] as Who | undefined;
    if (!next) return [];
    if (next === who) return path;
    if (path.includes(next)) return [];
    path.push(next);
  }
}

export function run(
  view: DeadlockState["view"],
  keys: readonly Key[],
  steps: readonly (readonly Move[])[],
  /** 첫 단계 전에 이미 해 둔 일 */
  before: readonly Move[] = [],
): DeadlockState[] {
  const locks = new LockTable();
  const wants = new Map<Who, { key: Key; by: number }[]>();
  const done: Who[] = [];
  let rows: Readonly<Record<Key, number>> = START;
  const states: DeadlockState[] = [];
  const amount = (who: Who, key: Key) => wants.get(who)!.find((w) => w.key === key)!.by;
  const push = (more: Partial<DeadlockState>) => {
    const each = <T>(f: (key: Key) => T) =>
      Object.fromEntries(Object.keys(START).map((k) => [k, f(k as Key)])) as Record<Key, T>;
    states.push({
      view,
      keys,
      rows,
      held: each((k) => {
        const who = locks.holders(k)[0]?.who as Who | undefined;
        return who ? { who, draft: rows[k] + amount(who, k) } : null;
      }),
      line: each((k) =>
        locks.waiters(k).map(({ who }) => ({ who: who as Who, by: amount(who as Who, k) })),
      ),
      now: [],
      ring: ringFrom(locks, "T1"),
      found: false,
      victim: null,
      done: [...done],
      ...more,
    });
  };
  const move = (step: readonly Move[]) => {
    let found = false;
    let victim: Who | null = null;
    for (const m of step) {
      if (m.do === "add") {
        wants.set(m.who, [...(wants.get(m.who) ?? []), { key: m.key, by: m.by }]);
        locks.ask(m.who, m.key, "FOR NO KEY UPDATE");
      } else if (m.do === "check") found = ringFrom(locks, m.who).length > 0;
      else {
        if (m.do === "abort") {
          victim = m.who;
          locks.giveUp(m.who);
        } else {
          for (const { key, by } of wants.get(m.who) ?? [])
            rows = { ...rows, [key]: rows[key] + by };
          done.push(m.who);
        }
        wants.delete(m.who);
        locks.release(m.who);
      }
    }
    return { now: [...new Set(step.map((m) => m.who))], found, victim };
  };
  move(before);
  push({});
  for (const step of steps) push(move(step));
  return states;
}

export function scenarios(locale: Locale): Scenario<DeadlockState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: DeadlockState[],
    captions: string[],
  ): Scenario<DeadlockState> => ({
    label,
    frames: captions.map((caption, i): Frame<DeadlockState> => ({ state: states[i], caption })),
  });
  const opposite = run(
    "lanes",
    ["A", "B"],
    [
      [{ who: "T1", do: "add", key: "A", by: -30 }],
      [{ who: "T2", do: "add", key: "B", by: -50 }],
      [{ who: "T1", do: "add", key: "B", by: 30 }],
      [{ who: "T2", do: "add", key: "A", by: 50 }],
      [{ who: "T1", do: "check" }],
      [{ who: "T1", do: "abort" }],
      [{ who: "T2", do: "end" }],
      [
        { who: "T1", do: "add", key: "A", by: -30 },
        { who: "T1", do: "add", key: "B", by: 30 },
      ],
      [{ who: "T1", do: "end" }],
    ],
  );
  const same = run(
    "lanes",
    ["A", "B"],
    [
      [{ who: "T1", do: "add", key: "A", by: -30 }],
      [{ who: "T2", do: "add", key: "A", by: 50 }],
      [{ who: "T1", do: "add", key: "B", by: 30 }],
      [{ who: "T1", do: "end" }],
      [{ who: "T2", do: "add", key: "B", by: -50 }],
      [{ who: "T2", do: "end" }],
    ],
  );
  const three = run(
    "ring",
    ["A", "B", "C"],
    [
      [{ who: "T1", do: "add", key: "B", by: 10 }],
      [{ who: "T2", do: "add", key: "C", by: 10 }],
      [{ who: "T3", do: "add", key: "A", by: 10 }],
      [{ who: "T1", do: "check" }],
      [{ who: "T1", do: "abort" }],
      [{ who: "T3", do: "end" }],
      [{ who: "T2", do: "end" }],
    ],
    [
      { who: "T1", do: "add", key: "A", by: -10 },
      { who: "T2", do: "add", key: "B", by: -10 },
      { who: "T3", do: "add", key: "C", by: -10 },
    ],
  );
  return [
    make(ko ? "반대 차례로 붙들면" : "Opposite order", opposite, [
      ko
        ? "T1 은 A 에서 B 로 30 을, T2 는 B 에서 A 로 50 을 옮기려 합니다."
        : "T1 wants to move 30 from A to B, and T2 wants to move 50 from B to A.",
      ko ? "T1 이 A 에서 30 을 빼며 A 를 붙듭니다." : "T1 takes 30 from A, and holds A.",
      ko
        ? "T2 는 B 에서 50 을 빼며 B 를 붙듭니다. 아직은 아무도 기다리지 않습니다."
        : "T2 takes 50 from B, and holds B. So far nobody waits.",
      ko
        ? "T1 이 B 에 30 을 더하려는데 T2 가 붙들고 있습니다. T2 가 끝나기를 기다립니다."
        : "T1 wants to add 30 to B, but T2 holds it. T1 waits for T2 to end.",
      ko
        ? "T2 는 A 에 50 을 더하려 합니다. A 는 T1 이 붙들고 있습니다. 이제 서로를 기다립니다."
        : "T2 wants to add 50 to A, which T1 holds. Now they are waiting for each other.",
      ko
        ? "둘 다 영영 끝날 수 없습니다. 데이터베이스가 기다림을 따라가 고리를 찾아냅니다."
        : "Neither can ever finish. The database follows who waits for whom and finds the cycle.",
      ko
        ? "하나를 골라 오류로 끝냅니다. T1 이 되돌려지고, 풀린 A 를 T2 가 붙듭니다."
        : "It ends one of them with an error. T1 is rolled back, and T2 takes A.",
      ko
        ? "T2 가 확정합니다. A 는 150, B 는 50 입니다. T1 의 30 은 아직 옮겨지지 않았습니다."
        : "T2 commits. A is 150 and B is 50. The 30 that T1 wanted to move has not moved yet.",
      ko
        ? "T1 은 처음부터 다시 합니다. 이번에는 막는 쪽이 없어 A 와 B 를 모두 붙듭니다."
        : "T1 starts again from the beginning. Nobody is in the way now, and it holds A and B.",
      ko
        ? "T1 도 확정합니다. A 는 120, B 는 80 으로 두 이체가 모두 남았습니다."
        : "T1 commits too. A is 120 and B is 80, and both transfers are in.",
    ]),
    make(ko ? "같은 차례로 붙들면" : "Same order", same, [
      ko
        ? "같은 두 이체입니다. 이번에는 누구나 이름이 앞선 A 부터 고치기로 약속했습니다."
        : "The same two transfers. This time everyone has agreed to change A, the first name, first.",
      ko ? "T1 이 A 를 붙듭니다." : "T1 holds A.",
      ko
        ? "T2 도 A 부터 고치려다 기다립니다. 아직 아무것도 붙들지 않은 채입니다."
        : "T2 wants A first as well, and waits. It is not holding anything yet.",
      ko
        ? "그래서 T1 이 B 를 고치러 갔을 때 막는 쪽이 없습니다."
        : "So when T1 moves on to B, there is nobody in the way.",
      ko
        ? "T1 이 확정하자 A 와 B 가 함께 풀리고, T2 가 A 를 이어받습니다."
        : "T1 commits, which releases A and B together. T2 takes over A.",
      ko ? "T2 는 B 도 붙듭니다." : "T2 holds B as well.",
      ko
        ? "T2 가 확정합니다. 같은 120 과 80 인데, 되돌려진 쪽도 다시 한 쪽도 없습니다."
        : "T2 commits. The same 120 and 80, and nobody was rolled back or had to start again.",
    ]),
    make(ko ? "셋이 고리를 이루면" : "A cycle of three", three, [
      ko
        ? "T1 은 A 를, T2 는 B 를, T3 은 C 를 붙들고 있습니다. 아직 아무도 기다리지 않습니다."
        : "T1 holds A, T2 holds B and T3 holds C. Nobody is waiting yet.",
      ko
        ? "T1 이 B 도 고치려 합니다. T2 를 기다리니 화살표를 T1 에서 T2 로 긋습니다."
        : "T1 wants to change B too. It waits for T2, so we draw an arrow from T1 to T2.",
      ko
        ? "T2 는 C 를 고치려고 T3 을 기다립니다. 여기까지는 T3 이 끝나면 차례로 풀립니다."
        : "T2 wants C and waits for T3. So far, all of them are freed once T3 is done.",
      ko
        ? "그런데 T3 이 A 를 고치려 합니다. T1 을 기다리게 되어 화살표가 한 바퀴 돌았습니다."
        : "But then T3 wants A and has to wait for T1. Now the arrows go all the way around.",
      ko
        ? "데이터베이스가 화살표를 따라가다 처음 자리로 돌아옵니다. 고리입니다."
        : "The database follows the arrows and ends up where it started. That is a cycle.",
      ko
        ? "하나만 되돌리면 충분합니다. T1 이 물러나자 T3 이 A 를 얻어 움직입니다."
        : "Rolling back one of them is enough. T1 steps aside, and T3 gets A and moves on.",
      ko
        ? "T3 이 끝나며 C 를 놓습니다. 기다리던 T2 가 C 를 얻습니다."
        : "T3 is done and lets go of C. T2, which was waiting for it, gets C.",
      ko
        ? "T2 도 끝났습니다. 다시 해야 하는 쪽은 T1 하나뿐입니다."
        : "T2 is done as well. Only T1 has to start again.",
    ]),
  ];
}

const row = (s: DeadlockState, k: Key) =>
  `${k} ${s.rows[k]}, ${s.held[k] ? `붙든 쪽 ${s.held[k].who}(쓴 값 ${s.held[k].draft})` : "붙든 쪽 없음"}, ${s.line[k].length ? `기다리는 쪽 ${s.line[k].map((w) => w.who).join(" ")}` : "기다리는 쪽 없음"}`;

export function describe(s: DeadlockState): string {
  const parts = s.keys.map((k) => row(s, k));
  if (s.ring.length) parts.push(`서로를 기다림 ${s.ring.join(" ")}${s.found ? ", 찾아냄" : ""}`);
  if (s.victim) parts.push(`되돌려짐 ${s.victim}`);
  if (s.done.length) parts.push(`끝남 ${s.done.join(" ")}`);
  return parts.join(" / ");
}
