// 반대 순서로 잠그면 왜 영원히 멈추나 (레슨 opposite-lock-order).
// T1(A -> B) 과 T2(B -> A) 의 반대 순서 교착과, 운 좋게 비켜 간 인터리빙을 단계별로 보여 준다.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ThreadId = "T1" | "T2";
export type LockId = "A" | "B";
export type ThreadStatus = "ready" | "run" | "wait" | "done";

export interface ThreadState {
  status: ThreadStatus;
  step: string;
  holds: LockId[];
  wants: LockId | null;
}

export interface OppositeLockState {
  timeMs: number;
  actor: ThreadId | "both" | null;
  t1: ThreadState;
  t2: ThreadState;
  owner: Record<LockId, ThreadId | null>;
  changedLock: LockId | null;
  edges: Array<{ from: ThreadId; to: ThreadId }>;
  cycle: boolean;
  lucky: boolean;
}

export function scenarios(locale: Locale): Scenario<OppositeLockState>[] {
  const ko = locale === "ko";

  const deadlockFrames: Frame<OppositeLockState>[] = [
    {
      state: {
        timeMs: 0,
        actor: null,
        t1: { status: "ready", step: "lock A -> B", holds: [], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: null, B: null },
        changedLock: null,
        edges: [],
        cycle: false,
        lucky: false,
      },
      caption: ko
        ? "T1 은 A 다음 B, T2 는 B 다음 A 를 잠글 준비를 한다."
        : "T1 plans to lock A then B; T2 plans to lock B then A.",
    },
    {
      state: {
        timeMs: 1,
        actor: "T1",
        t1: { status: "run", step: "lock(A) ok", holds: ["A"], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: "T1", B: null },
        changedLock: "A",
        edges: [],
        cycle: false,
        lucky: false,
      },
      caption: ko
        ? "T1 이 먼저 잠금 A 의 주인이 된다."
        : "T1 runs first and becomes the owner of lock A.",
    },
    {
      state: {
        timeMs: 2,
        actor: "T2",
        t1: { status: "run", step: "lock(A) ok", holds: ["A"], wants: null },
        t2: { status: "run", step: "lock(B) ok", holds: ["B"], wants: null },
        owner: { A: "T1", B: "T2" },
        changedLock: "B",
        edges: [],
        cycle: false,
        lucky: false,
      },
      caption: ko
        ? "같은 틈에 T2 가 잠금 B 의 주인이 된다."
        : "Before T1 asks for B, T2 becomes the owner of lock B.",
    },
    {
      state: {
        timeMs: 3,
        actor: "T1",
        t1: { status: "wait", step: "lock(B) ...", holds: ["A"], wants: "B" },
        t2: { status: "run", step: "lock(B) ok", holds: ["B"], wants: null },
        owner: { A: "T1", B: "T2" },
        changedLock: "B",
        edges: [{ from: "T1", to: "T2" }],
        cycle: false,
        lucky: false,
      },
      caption: ko
        ? "T1 이 A 를 쥔 채 B 를 요청한다. 주인 T2 때문에 잠든다."
        : "Holding A, T1 calls lock(B) and sleeps waiting for owner T2.",
    },
    {
      state: {
        timeMs: 4,
        actor: "T2",
        t1: { status: "wait", step: "lock(B) ...", holds: ["A"], wants: "B" },
        t2: { status: "wait", step: "lock(A) ...", holds: ["B"], wants: "A" },
        owner: { A: "T1", B: "T2" },
        changedLock: "A",
        edges: [
          { from: "T1", to: "T2" },
          { from: "T2", to: "T1" },
        ],
        cycle: true,
        lucky: false,
      },
      caption: ko
        ? "T2 도 B 를 쥔 채 A 를 기다린다. 서로를 향한 고리가 닫혔다."
        : "Holding B, T2 calls lock(A) and sleeps too. The wait cycle closes.",
    },
    {
      state: {
        timeMs: 1004,
        actor: "both",
        t1: { status: "wait", step: "futex_do_wait", holds: ["A"], wants: "B" },
        t2: { status: "wait", step: "futex_do_wait", holds: ["B"], wants: "A" },
        owner: { A: "T1", B: "T2" },
        changedLock: null,
        edges: [
          { from: "T1", to: "T2" },
          { from: "T2", to: "T1" },
        ],
        cycle: true,
        lucky: false,
      },
      caption: ko
        ? "1초 뒤에도 둘 다 unlock 에 닿지 못해 영원히 멈춰 있다."
        : "A second later neither reaches unlock; both sleep forever.",
    },
  ];

  const luckyFrames: Frame<OppositeLockState>[] = [
    {
      state: {
        timeMs: 0,
        actor: null,
        t1: { status: "ready", step: "lock A -> B", holds: [], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: null, B: null },
        changedLock: null,
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "같은 반대 순서 코드지만 이번에는 T1 이 먼저 두 잠금을 잡는다."
        : "Same opposite-order code, but this time T1 runs ahead of T2.",
    },
    {
      state: {
        timeMs: 1,
        actor: "T1",
        t1: { status: "run", step: "lock(A) ok", holds: ["A"], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: "T1", B: null },
        changedLock: "A",
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "T1 이 A 를 잡는다. T2 는 아직 B 에 닿지 않았다."
        : "T1 acquires A before T2 starts locking B.",
    },
    {
      state: {
        timeMs: 2,
        actor: "T1",
        t1: { status: "run", step: "lock(B) ok", holds: ["A", "B"], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: "T1", B: "T1" },
        changedLock: "B",
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "B 가 비어 있어 T1 이 B 까지 한 번에 얻는다."
        : "B is still free, so T1 acquires B as well.",
    },
    {
      state: {
        timeMs: 4,
        actor: "T1",
        t1: { status: "done", step: "unlock(B, A)", holds: [], wants: null },
        t2: { status: "ready", step: "lock B -> A", holds: [], wants: null },
        owner: { A: null, B: null },
        changedLock: null,
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "T1 이 이체를 끝내고 B 와 A 를 모두 놓는다."
        : "T1 finishes the transfer and releases both B and A.",
    },
    {
      state: {
        timeMs: 6,
        actor: "T2",
        t1: { status: "done", step: "done", holds: [], wants: null },
        t2: { status: "run", step: "lock(B, A) ok", holds: ["B", "A"], wants: null },
        owner: { A: "T2", B: "T2" },
        changedLock: "A",
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "이제 T2 가 B 와 A 를 차례로 얻어 일을 마친다."
        : "T2 now takes B and A with no contention and does its work.",
    },
    {
      state: {
        timeMs: 8,
        actor: "both",
        t1: { status: "done", step: "done", holds: [], wants: null },
        t2: { status: "done", step: "unlock(A, B)", holds: [], wants: null },
        owner: { A: null, B: null },
        changedLock: null,
        edges: [],
        cycle: false,
        lucky: true,
      },
      caption: ko
        ? "운 좋게 끝났지만 코드의 위험은 그대로다. 다른 판에 멈춘다."
        : "It finished by luck, but the bug remains and hangs on another run.",
    },
  ];

  return [
    { label: ko ? "반대 순서: 교착" : "Opposite order: deadlock", frames: deadlockFrames },
    { label: ko ? "운 좋게 비켜 간 판" : "Lucky timing", frames: luckyFrames },
  ];
}

export function describe(s: OppositeLockState): string {
  const edges = s.edges.map((e) => `${e.from}->${e.to}`).join(",");
  return `t=${s.timeMs}ms T1(${s.t1.status}) T2(${s.t2.status}) A=${s.owner.A ?? "-"} B=${s.owner.B ?? "-"} edges=${edges || "-"} cycle=${s.cycle}`;
}
