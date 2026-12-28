// 기다림이 꼬리를 문 모습 (DB-006). T3 과 T4 는 T2 를, T2 는 T1 을 기다리고, T1 은 고쳐 놓은 채 쉰다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LockTable } from "../row-locks/lock-table";

export type Who = "T1" | "T2" | "T3" | "T4" | "T5";
export const KEYS = ["A", "B"] as const;
export type Key = (typeof KEYS)[number];

export interface JamState {
  held: Readonly<Record<Key, Who | null>>;
  line: Readonly<Record<Key, readonly Who[]>>;
  /** 지금 들여다보는 자리들 */
  look: readonly { who: Who; key: Key }[];
  /** 뿌리를 찾았나 */
  root: Who | null;
  /** 이번 단계에 관리자가 한 일 */
  cut: { who: Who; how: "cancel" | "terminate" } | null;
  /** 기다리지 않고 쉬는 쪽 */
  resting: Who | null;
}

/** 막힌 쪽에서 막는 쪽으로 따라간다. 끝에 닿으면 그쪽이 뿌리다 */
export function chain(locks: LockTable, from: Who): Who[] {
  const path = [from];
  for (;;) {
    const next = locks.blockers(path.at(-1)!)[0] as Who | undefined;
    if (!next || path.includes(next)) return path;
    path.push(next);
  }
}

/** T1 이 A 를, T2 가 B 를 붙든 뒤 T2 가 A 를, T3 과 T4 가 B 를 기다린다 */
export function jam(): LockTable {
  const locks = new LockTable();
  locks.ask("T1", "A", "FOR NO KEY UPDATE");
  locks.ask("T2", "B", "FOR NO KEY UPDATE");
  locks.ask("T2", "A", "FOR NO KEY UPDATE");
  locks.ask("T3", "B", "FOR NO KEY UPDATE");
  locks.ask("T4", "B", "FOR NO KEY UPDATE");
  return locks;
}

function snap(locks: LockTable, more: Partial<JamState> = {}): JamState {
  const each = <T>(f: (key: Key) => T) =>
    Object.fromEntries(KEYS.map((k) => [k, f(k)])) as Record<Key, T>;
  const held = each((k) => (locks.holders(k)[0]?.who as Who | undefined) ?? null);
  return {
    held,
    line: each((k) => locks.waiters(k).map((a) => a.who as Who)),
    look: [],
    root: null,
    cut: null,
    resting: held.A === "T1" ? "T1" : null,
    ...more,
  };
}

export function scenarios(locale: Locale): Scenario<JamState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: JamState[], captions: string[]): Scenario<JamState> => ({
    label,
    frames: captions.map((caption, i): Frame<JamState> => ({ state: states[i], caption })),
  });

  const seen = jam();
  const [, blocker, root] = chain(seen, "T3");
  const follow = [
    snap(seen, {
      look: [
        { who: "T3", key: "B" },
        { who: "T4", key: "B" },
      ],
    }),
    snap(seen, { look: [{ who: blocker, key: "B" }] }),
    snap(seen, { look: [{ who: blocker, key: "A" }] }),
    snap(seen, { look: [{ who: root, key: "A" }] }),
    snap(seen, { look: [{ who: root, key: "A" }], root }),
  ];

  const middle = jam();
  const branch = [snap(middle, { look: [{ who: "T2", key: "B" }], root: "T1" })];
  middle.giveUp("T2");
  middle.release("T2");
  branch.push(
    snap(middle, { look: [{ who: "T3", key: "B" }], cut: { who: "T2", how: "terminate" } }),
  );
  middle.release("T3");
  middle.release("T4");
  branch.push(snap(middle));
  middle.ask("T5", "A", "FOR NO KEY UPDATE");
  branch.push(snap(middle, { look: [{ who: "T5", key: "A" }] }));
  branch.push(snap(middle, { look: [{ who: "T1", key: "A" }], root: "T1" }));

  const whole = jam();
  const trunk = [
    snap(whole, { look: [{ who: "T1", key: "A" }], root: "T1" }),
    snap(whole, { cut: { who: "T1", how: "cancel" }, root: "T1" }),
  ];
  whole.release("T1");
  trunk.push(
    snap(whole, { look: [{ who: "T2", key: "A" }], cut: { who: "T1", how: "terminate" } }),
  );
  whole.release("T2");
  trunk.push(snap(whole, { look: [{ who: "T3", key: "B" }] }));
  whole.release("T3");
  whole.release("T4");
  trunk.push(snap(whole));

  return [
    make(ko ? "따라가 보기" : "Following the chain", follow, [
      ko
        ? "몇 분째 화면이 멈췄다는 연락이 왔습니다. T3 과 T4 가 B 를 기다리고 있습니다."
        : "People say their screens have been stuck for minutes. T3 and T4 are waiting for B.",
      ko
        ? "B 를 붙든 쪽은 T2 입니다. 그런데 T2 는 무엇을 하고 있을까요?"
        : "The one that holds B is T2. But what is T2 doing?",
      ko
        ? "T2 도 기다리는 중입니다. B 를 붙든 채, A 를 고치려고 줄을 섰습니다."
        : "T2 is waiting too. It holds B while standing in line to update A.",
      ko
        ? "A 를 붙든 쪽은 T1 입니다. 한 번 더 따라갑니다."
        : "A is held by T1. We follow once more.",
      ko
        ? "T1 은 아무도 기다리지 않습니다. A 를 고쳐 놓고 확정하지 않은 채 쉽니다. 여기가 뿌리입니다."
        : "T1 waits for nobody. It changed A and rests without committing. This is the root.",
    ]),
    make(ko ? "가운데를 끊으면" : "Cutting the middle", branch, [
      ko
        ? "T3 과 T4 가 원하는 B 는 T2 가 붙들고 있습니다. T2 의 접속을 끊어 보려 합니다."
        : "T2 holds B, which T3 and T4 want. So we decide to disconnect T2.",
      ko
        ? "T2 가 하던 일이 되돌려지고 B 가 풀립니다. T3 이 B 를 붙듭니다."
        : "T2's work is rolled back and B is released. T3 takes B.",
      ko
        ? "T3 과 T4 가 차례로 끝났습니다. 다 풀린 것처럼 보입니다."
        : "T3 and T4 finish one after the other. Everything seems to be fine.",
      ko
        ? "그런데 A 는 그대로입니다. A 를 고치려는 T5 가 와서 다시 섭니다."
        : "But nothing has changed at A. T5 comes to update A and is stuck again.",
      ko
        ? "뿌리인 T1 이 남아 있으면 기다리는 쪽이 다시 생깁니다. T2 만 하던 일을 잃었습니다."
        : "While T1, the root, is still there, lines form again. Only T2 lost its work.",
    ]),
    make(ko ? "뿌리를 끊으면" : "Cutting the root", trunk, [
      ko
        ? "이번에는 뿌리인 T1 을 손봅니다. 먼저 돌고 있는 문장만 취소해 봅니다."
        : "This time we deal with T1, the root. First we only cancel its running statement.",
      ko
        ? "달라진 것이 없습니다. 쉬는 T1 에게는 취소할 문장이 없습니다."
        : "Nothing changes. T1 is resting, so there is no statement to cancel.",
      ko
        ? "접속을 끊습니다. T1 의 변경이 되돌려지고, 풀린 A 를 T2 가 이어받습니다."
        : "We disconnect it. T1's change is rolled back, and T2 takes A as it is released.",
      ko
        ? "T2 가 일을 마치고 확정하자 A 와 B 가 함께 풀립니다. T3 이 B 를 붙듭니다."
        : "T2 finishes and commits, which releases both A and B. T3 takes B.",
      ko
        ? "T3 과 T4 도 차례로 끝났습니다. 잃은 것은 T1 이 하다 만 일뿐입니다."
        : "T3 and T4 finish in turn. All that was lost is the work T1 had left half done.",
    ]),
  ];
}

export function describe(s: JamState): string {
  const row = (k: Key) =>
    `${k} ${s.held[k] ? `붙든 쪽 ${s.held[k]}${s.held[k] === s.resting ? "(쉬는 중)" : ""}` : "붙든 쪽 없음"}, ${s.line[k].length ? `기다리는 쪽 ${s.line[k].join(" ")}` : "기다리는 쪽 없음"}`;
  const cut = s.cut ? ` / ${s.cut.who} ${s.cut.how === "cancel" ? "문장 취소" : "접속 끊기"}` : "";
  const look = s.look.length
    ? ` / 보는 곳 ${s.look.map((l) => `${l.key} 의 ${l.who}`).join(", ")}`
    : "";
  return `${KEYS.map(row).join(" / ")}${look}${s.root ? ` / 뿌리 ${s.root}` : ""}${cut}`;
}
