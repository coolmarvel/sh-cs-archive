// 같은 줄을 고치려는 트랜잭션들 (DB-006). 고치는 쪽은 줄을 붙들고, 붙든 것은 트랜잭션이 끝날 때 한꺼번에 놓는다.
import { josa } from "@/animations/scheduling-metrics/model";
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LockTable } from "./lock-table";

export const KEYS = ["A", "B"] as const;
export type Key = (typeof KEYS)[number];
export type Who = "T1" | "T2" | "T3" | "T4";
export const START: Readonly<Record<Key, number>> = { A: 100, B: 100 };

/** add 는 잔액에 더하고 빼는 UPDATE, read 는 보통 SELECT, end 는 확정, undo 는 되돌리기, write 는 붙든 줄에 셈한 값을 쓰기 */
export type Move =
  | { who: Who; do: "add"; key: Key; by: number }
  | { who: Who; do: "read"; key: Key }
  | { who: Who; do: "end" | "undo" | "write" };

export interface Held {
  who: Who;
  /** 확정하지 않은 새 값. 막 이어받아 아직 쓰지 않았으면 null */
  draft: number | null;
}

export interface RowState {
  /** 장면에 나오는 줄 */
  keys: readonly Key[];
  /** 확정된 값 */
  rows: Readonly<Record<Key, number>>;
  held: Readonly<Record<Key, Held | null>>;
  line: Readonly<Record<Key, readonly { who: Who; by: number }[]>>;
  /** 이번 단계에 움직인 쪽들 */
  now: readonly Who[];
  did: Move["do"] | "start";
  /** 붙들지 않고 읽은 값 */
  read: { who: Who; key: Key; value: number } | null;
  /** 방금 확정된 값이 바뀐 줄 */
  changed: readonly Key[];
}

/** 한 단계에 여러 움직임을 묶을 수 있다 */
export function run(keys: readonly Key[], steps: readonly (readonly Move[])[]): RowState[] {
  const locks = new LockTable();
  let rows: Record<Key, number> = { ...START };
  const wants = new Map<Who, { key: Key; by: number }[]>();
  const drafts = new Map<Who, Partial<Record<Key, number>>>();
  const states: RowState[] = [];
  const push = (
    now: readonly Who[],
    did: RowState["did"],
    read: RowState["read"] = null,
    changed: readonly Key[] = [],
  ) => {
    const each = <T>(f: (key: Key) => T) =>
      Object.fromEntries(KEYS.map((k) => [k, f(k)])) as Record<Key, T>;
    states.push({
      keys,
      rows,
      held: each((k) => {
        const who = locks.holders(k)[0]?.who as Who | undefined;
        return who ? { who, draft: drafts.get(who)?.[k] ?? null } : null;
      }),
      line: each((k) =>
        locks.waiters(k).map((a) => ({
          who: a.who as Who,
          by: wants.get(a.who as Who)!.find((w) => w.key === k)!.by,
        })),
      ),
      now,
      did,
      read,
      changed,
    });
  };
  /** 붙든 줄의 확정된 값 위에서 셈해 쓴다 */
  const write = (who: Who) => {
    const mine = { ...drafts.get(who) };
    for (const { key, by } of wants.get(who) ?? [])
      if (locks.holders(key).some((a) => a.who === who) && mine[key] === undefined)
        mine[key] = rows[key] + by;
    drafts.set(who, mine);
  };
  push([], "start");
  for (const step of steps) {
    let read: RowState["read"] = null;
    const changed: Key[] = [];
    for (const m of step) {
      if (m.do === "read") read = { who: m.who, key: m.key, value: rows[m.key] };
      else if (m.do === "add") {
        wants.set(m.who, [...(wants.get(m.who) ?? []), { key: m.key, by: m.by }]);
        if (locks.ask(m.who, m.key, "FOR NO KEY UPDATE")) write(m.who);
      } else if (m.do === "write") write(m.who);
      else {
        if (m.do === "end")
          for (const [key, value] of Object.entries(drafts.get(m.who) ?? {}) as [Key, number][]) {
            rows = { ...rows, [key]: value };
            changed.push(key);
          }
        drafts.delete(m.who);
        wants.delete(m.who);
        locks.release(m.who);
      }
    }
    push([...new Set(step.map((m) => m.who))], step.at(-1)!.do, read, changed);
  }
  return states;
}

export function scenarios(locale: Locale): Scenario<RowState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: RowState[], captions: string[]): Scenario<RowState> => ({
    label,
    frames: captions.map((caption, i): Frame<RowState> => ({ state: states[i], caption })),
  });
  const two = run(KEYS, [
    [{ who: "T1", do: "add", key: "A", by: -30 }],
    [{ who: "T2", do: "read", key: "A" }],
    [{ who: "T3", do: "add", key: "B", by: 10 }],
    [
      { who: "T3", do: "end" },
      { who: "T2", do: "add", key: "A", by: 50 },
    ],
    [{ who: "T1", do: "end" }],
    [{ who: "T2", do: "write" }],
    [{ who: "T2", do: "end" }],
  ]);
  const many = run(
    ["A"],
    [
      [{ who: "T1", do: "add", key: "A", by: -30 }],
      [{ who: "T2", do: "add", key: "A", by: 50 }],
      [{ who: "T3", do: "add", key: "A", by: 10 }],
      [{ who: "T4", do: "add", key: "A", by: -20 }],
      [
        { who: "T1", do: "end" },
        { who: "T2", do: "write" },
      ],
      [
        { who: "T2", do: "end" },
        { who: "T3", do: "write" },
      ],
      [
        { who: "T3", do: "end" },
        { who: "T4", do: "write" },
      ],
      [{ who: "T4", do: "end" }],
    ],
  );
  const undo = run(KEYS, [
    [{ who: "T1", do: "add", key: "A", by: -30 }],
    [{ who: "T1", do: "add", key: "B", by: 30 }],
    [{ who: "T2", do: "add", key: "B", by: 50 }],
    [{ who: "T3", do: "add", key: "A", by: 10 }],
    [{ who: "T1", do: "undo" }],
    [
      { who: "T3", do: "write" },
      { who: "T2", do: "write" },
    ],
    [
      { who: "T3", do: "end" },
      { who: "T2", do: "end" },
    ],
  ]);
  const last = many.at(-1)!.rows.A;
  return [
    make(ko ? "둘이 같은 줄을 고치면" : "Two writers, one row", two, [
      ko
        ? "계좌 A 와 B 에 100 씩 있습니다. 줄마다 붙들 수 있는 자리가 하나씩 있습니다."
        : "Accounts A and B hold 100 each. Every row has one spot for whoever is holding it.",
      ko
        ? "T1 이 A 에서 30 을 뺍니다. 고치면서 A 줄을 붙들고, 70 을 써 두었습니다."
        : "T1 takes 30 from A. The update holds row A and writes 70, not yet committed.",
      ko
        ? "T2 가 A 를 읽습니다. 읽기는 줄을 붙들지 않아 기다리지 않고, 확정된 100 을 봅니다."
        : "T2 reads A. A plain read holds nothing, so it does not wait, and it sees the committed 100.",
      ko
        ? "T3 은 B 를 고칩니다. 다른 줄이라 곧바로 붙듭니다."
        : "T3 updates B. It is a different row, so T3 gets hold of it at once.",
      ko
        ? "T3 은 확정하고 떠났습니다. T2 는 A 에 50 을 더하려다 T1 때문에 줄을 섭니다."
        : "T3 has committed and left. T2 wants to add 50 to A, but T1 holds it, so T2 waits.",
      ko
        ? "T1 이 확정하자 A 는 70 이 되고 잠금이 풀립니다. 기다리던 T2 가 이어서 붙듭니다."
        : "T1 commits: A becomes 70 and the lock is released. T2, next in line, takes it.",
      ko
        ? "T2 는 처음에 읽은 100 이 아니라 지금의 70 에 50 을 더해 120 을 씁니다."
        : "T2 adds 50 to the 70 that is there now, not to the 100 it read before, and writes 120.",
      ko
        ? "T2 도 확정합니다. 30 을 뺀 것도, 50 을 더한 것도 남아 A 는 120 입니다."
        : "T2 commits too. Both the 30 taken and the 50 added are in, and A is 120.",
    ]),
    make(ko ? "넷이 줄을 서면" : "Four in a line", many, [
      ko
        ? "이번에는 A 하나를 넷이 고치려 합니다."
        : "This time four transactions all want to update row A.",
      ko ? "T1 이 먼저 와서 A 를 붙들었습니다." : "T1 comes first and holds A.",
      ko
        ? "T2 가 50 을 더하려 합니다. 붙들 자리가 없어 줄의 맨 앞에 섭니다."
        : "T2 wants to add 50. The spot is taken, so T2 stands at the front of the line.",
      ko ? "T3 이 와서 그 뒤에 섭니다." : "T3 arrives and stands behind T2.",
      ko
        ? "T4 까지 셋이 기다립니다. 기다리는 쪽이 늘수록 마지막 쪽은 오래 기다립니다."
        : "With T4 there are three waiting. The longer the line, the longer the last one waits.",
      ko
        ? "T1 이 끝나도 하나만 붙듭니다. 먼저 온 T2 가 붙들고, 나머지는 계속 기다립니다."
        : "When T1 is done, only one takes the row: T2, the first to come. The others keep waiting.",
      ko
        ? "T2 가 끝나야 다음 차례가 옵니다. 이번에는 T3 이 붙들었습니다."
        : "The next turn comes only when T2 is done. This time T3 gets the row.",
      ko
        ? "남은 T4 가 마지막으로 A 를 고칩니다."
        : "T4 is the only one left, and it updates A last.",
      ko
        ? `넷이 하나씩 차례로 고쳐, 빠진 것 없이 ${josa(last, "이", "가")} 남았습니다.`
        : `The four took turns, nothing was lost, and ${last} is what remains.`,
    ]),
    make(ko ? "되돌리면" : "Rolling back", undo, [
      ko
        ? "T1 이 A 에서 B 로 30 을 옮기려 합니다. 고칠 줄이 둘입니다."
        : "T1 is about to move 30 from A to B. That takes updates to two rows.",
      ko ? "먼저 A 에서 30 을 빼며 A 를 붙듭니다." : "First it takes 30 from A, and holds A.",
      ko
        ? "B 에 30 을 더하며 B 도 붙듭니다. 앞에서 붙든 A 도 놓지 않았습니다."
        : "Then it adds 30 to B and holds B too. It has not let go of A.",
      ko ? "T2 가 B 에 50 을 더하려다 기다립니다." : "T2 wants to add 50 to B, and waits.",
      ko
        ? "T3 은 A 에 10 을 더하려다 기다립니다. T1 하나가 둘을 세웠습니다."
        : "T3 wants to add 10 to A, and waits. T1 alone is making two others wait.",
      ko
        ? "T1 이 되돌립니다. 써 둔 70 과 130 은 버려지고, 붙든 두 줄이 한꺼번에 풀립니다."
        : "T1 rolls back. Its 70 and 130 are thrown away, and both rows are let go at once.",
      ko
        ? "T2 와 T3 은 T1 이 다녀가지 않은 것처럼, 원래의 100 에서 셈합니다."
        : "T2 and T3 work from the original 100, as if T1 had never been there.",
      ko ? "둘 다 확정했습니다. A 는 110, B 는 150 입니다." : "Both commit. A is 110 and B is 150.",
    ]),
  ];
}

export function describe(s: RowState): string {
  const rows = s.keys.map((k) => {
    const h = s.held[k];
    const held = h
      ? `붙든 쪽 ${h.who}${h.draft === null ? "" : `(쓴 값 ${h.draft})`}`
      : "붙든 쪽 없음";
    const line = s.line[k].length
      ? `기다리는 쪽 ${s.line[k].map((w) => w.who).join(" ")}`
      : "기다리는 쪽 없음";
    return `${k} 확정된 값 ${s.rows[k]}, ${held}, ${line}`;
  });
  return rows.join(" / ");
}
