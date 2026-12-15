// 교착 상태와 잠금 순서 장면 (OS-013). 스레드 T1, T2 와 ReentrantLock A, B 둘뿐인 작은 기계를 정해진 순서표대로 실제로 돌린다.
// - 반대 순서: T1 은 A 다음 B, T2 는 B 다음 A 를 잠근다. 서로 상대가 쥔 잠금을 기다리는 고리가 생기고, 검사기(jstack,
//   findDeadlockedThreads)가 고리를 찾지만 JVM 은 아무도 풀어 주지 않는다.
// - 같은 순서: 둘 다 A 다음 B. T2 는 A 에서 기다리지만 아무것도 쥐지 않았으므로 고리가 생기지 않는다.
// - tryLock: T2 가 A 를 tryLock(50ms) 로 기다리다 시간이 다 되면 B 까지 놓고 물러섰다가 다시 한다.
// 기다림 그래프(wait-for)의 화살표는 "기다리는 스레드 -> 그 잠금의 주인" 이고, 화살표를 따라 출발점으로 돌아오면 교착 상태다.
// 자바로 치면 스레드 스케줄러를 손으로 돌리는 작은 인터프리터를 한 명령마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type DeadlockScenario = "opposite" | "ordered" | "trylock";
export const SCENARIOS: readonly DeadlockScenario[] = ["opposite", "ordered", "trylock"];

export const SCENARIO_LABELS: Record<Locale, Record<DeadlockScenario, string>> = {
  ko: { opposite: "반대 순서", ordered: "같은 순서", trylock: "tryLock 물러서기" },
  en: { opposite: "Opposite order", ordered: "Same order", trylock: "tryLock back-off" },
};

export type ThreadName = "T1" | "T2";
export const THREADS: readonly ThreadName[] = ["T1", "T2"];
export type LockName = "A" | "B";
export const LOCKS: readonly LockName[] = ["A", "B"];

/** 자바 Thread.State 가운데 장면에 나오는 것 (ReentrantLock 이라 잠금을 기다리면 BLOCKED 가 아니라 WAITING) */
export type JavaState = "RUNNABLE" | "WAITING" | "TIMED_WAITING" | "TERMINATED";

type Instr =
  | { op: "lock"; lock: LockName; line: number }
  | {
      op: "tryLock";
      lock: LockName;
      ms: number;
      line: number;
      /** 실패하면 갈 명령 번호 */ fail: number;
    }
  | { op: "unlock"; lock: LockName; line: number }
  | { op: "work"; line: number }
  | { op: "sleep"; ms: number; line: number; /** 깨어나면 갈 명령 번호 */ then: number };

/** 스레드마다 보여 줄 코드 (줄 번호는 1부터) */
export const CODE: Record<DeadlockScenario, Record<ThreadName, readonly string[]>> = {
  opposite: {
    T1: ["A.lock();", "B.lock();", "transfer();", "B.unlock();", "A.unlock();"],
    T2: ["B.lock();", "A.lock();", "transfer();", "A.unlock();", "B.unlock();"],
  },
  ordered: {
    T1: ["A.lock();", "B.lock();", "transfer();", "B.unlock();", "A.unlock();"],
    T2: ["A.lock();", "B.lock();", "transfer();", "B.unlock();", "A.unlock();"],
  },
  trylock: {
    T1: ["A.lock();", "B.lock();", "transfer();", "B.unlock();", "A.unlock();"],
    T2: [
      "while (true) {",
      "  B.lock();",
      "  if (A.tryLock(50, ms)) break;",
      "  B.unlock();",
      "  Thread.sleep(30);",
      "}",
      "transfer();",
      "A.unlock();",
      "B.unlock();",
    ],
  },
};

const plain = (first: LockName, second: LockName): Instr[] => [
  { op: "lock", lock: first, line: 1 },
  { op: "lock", lock: second, line: 2 },
  { op: "work", line: 3 },
  { op: "unlock", lock: second, line: 4 },
  { op: "unlock", lock: first, line: 5 },
];

const PROGRAM: Record<DeadlockScenario, Record<ThreadName, readonly Instr[]>> = {
  opposite: { T1: plain("A", "B"), T2: plain("B", "A") },
  ordered: { T1: plain("A", "B"), T2: plain("A", "B") },
  trylock: {
    T1: plain("A", "B"),
    T2: [
      { op: "lock", lock: "B", line: 2 },
      { op: "tryLock", lock: "A", ms: 50, line: 3, fail: 2 },
      { op: "unlock", lock: "B", line: 4 },
      { op: "sleep", ms: 30, line: 5, then: 0 },
      // tryLock 이 성공하면 break 로 반복문을 빠져나와 여기(명령 번호 4)로 온다: TRYLOCK_OK
      { op: "work", line: 7 },
      { op: "unlock", lock: "A", line: 8 },
      { op: "unlock", lock: "B", line: 9 },
    ],
  },
};
/** tryLock 성공(break) 뒤에 갈 명령 번호 */
const TRYLOCK_OK = 4;

/** 순서표의 한 칸: 스레드 하나가 한 명령을 실행하거나, 시간이 흘러 일이 생긴다 */
type Move =
  | { kind: "run"; who: ThreadName; t?: number }
  | { kind: "timeout"; who: ThreadName }
  | { kind: "wake"; who: ThreadName }
  | { kind: "detect"; t: number };

export const SCHEDULE: Record<DeadlockScenario, readonly Move[]> = {
  opposite: [
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "detect", t: 1004 },
  ],
  ordered: [
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
  ],
  trylock: [
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T2" },
    { kind: "timeout", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T1" },
    { kind: "run", who: "T1" },
    { kind: "wake", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
    { kind: "run", who: "T2" },
  ],
};

export interface ThreadView {
  name: ThreadName;
  state: JavaState;
  /** 쥔 잠금 (얻은 순서) */
  holds: readonly LockName[];
  /** 기다리는 잠금. 없으면 null */
  waitsFor: LockName | null;
  /** 다음에 실행할 줄 (1부터). 끝났으면 null */
  next: number | null;
  /** 이번 단계에 실행한(또는 실행하려다 멈춘) 줄. 이번에 움직이지 않았으면 null */
  ran: number | null;
  /** TIMED_WAITING 이 끝나는 시각 (ms). 아니면 null */
  until: number | null;
  /** tryLock 시나리오에서 B 를 잡으러 간 횟수 */
  attempts: number;
}

export interface LockView {
  name: LockName;
  owner: ThreadName | null;
  /** 이 잠금을 기다리는 스레드 (먼저 온 순서) */
  waiters: readonly ThreadName[];
}

/** 기다림 그래프의 화살표: from 이 lock 을 기다리고, 그 주인이 to */
export interface WaitEdge {
  from: ThreadName;
  to: ThreadName;
  lock: LockName;
  /** 시간 제한이 있는 기다림 (tryLock) */
  timed: boolean;
}

export interface DeadlockState {
  scenario: DeadlockScenario;
  /** 시각 (ms, 첫 단계 0) */
  t: number;
  threads: readonly ThreadView[];
  locks: readonly LockView[];
  edges: readonly WaitEdge[];
  /** 화살표를 따라 돌아오는 고리 (T1 부터). 없으면 null */
  cycle: readonly ThreadName[] | null;
  /** 검사기가 고리를 찾아 보고했나 (반대 순서의 마지막 단계) */
  detected: boolean;
  /** tryLock 이 이번 단계에 시간이 다 되어 false 를 돌려줬나 */
  timedOut: boolean;
  /** 이번 단계에 바뀐 칸: T1.state, T1.holds, T1.next, A.owner, A.waiters, edges, cycle, detected, t ... */
  changed: readonly string[];
}

// ---------------------------------------------------------------- 기계

interface MThread {
  name: ThreadName;
  pc: number;
  state: JavaState;
  holds: LockName[];
  waitsFor: LockName | null;
  until: number | null;
  ran: number | null;
  attempts: number;
  sleeping: boolean;
}

interface Machine {
  scenario: DeadlockScenario;
  t: number;
  threads: Record<ThreadName, MThread>;
  owner: Record<LockName, ThreadName | null>;
  waiters: Record<LockName, ThreadName[]>;
  detected: boolean;
  timedOut: boolean;
}

const prog = (m: Machine, who: ThreadName) => PROGRAM[m.scenario][who];

function finishIfDone(m: Machine, th: MThread) {
  if (th.pc >= prog(m, th.name).length) {
    th.state = "TERMINATED";
    th.waitsFor = null;
    th.until = null;
  }
}

/** 잠금을 놓고, 기다리던 스레드가 있으면 맨 앞 스레드에게 넘긴다 (ReentrantLock 이 깨운 스레드가 다시 시도해 얻는 것을 한 단계로 줄였다) */
function release(m: Machine, th: MThread, lock: LockName) {
  th.holds = th.holds.filter((l) => l !== lock);
  m.owner[lock] = null;
  const q = m.waiters[lock];
  const nextOwner = q.shift();
  if (!nextOwner) return;
  const w = m.threads[nextOwner];
  m.owner[lock] = w.name;
  w.holds = [...w.holds, lock];
  const instr = prog(m, w.name)[w.pc];
  w.pc = instr.op === "tryLock" ? TRYLOCK_OK : w.pc + 1;
  w.waitsFor = null;
  w.until = null;
  w.state = "RUNNABLE";
  finishIfDone(m, w);
}

function run(m: Machine, who: ThreadName) {
  const th = m.threads[who];
  const instr = prog(m, who)[th.pc];
  if (!instr) throw new Error(`${who} has nothing to run`);
  if (th.state !== "RUNNABLE") throw new Error(`${who} is ${th.state}`);
  th.ran = instr.line;
  switch (instr.op) {
    case "lock":
    case "tryLock": {
      if (instr.lock === "B" && m.scenario === "trylock" && who === "T2") th.attempts++;
      const owner = m.owner[instr.lock];
      if (owner === null) {
        m.owner[instr.lock] = who;
        th.holds = [...th.holds, instr.lock];
        th.pc = instr.op === "tryLock" ? TRYLOCK_OK : th.pc + 1;
      } else if (owner === who) {
        throw new Error("reentrant acquire is not used in this scene");
      } else {
        th.waitsFor = instr.lock;
        m.waiters[instr.lock].push(who);
        if (instr.op === "tryLock") {
          th.state = "TIMED_WAITING";
          th.until = m.t + instr.ms;
        } else {
          th.state = "WAITING";
        }
      }
      break;
    }
    case "unlock":
      th.pc++;
      release(m, th, instr.lock);
      break;
    case "work":
      th.pc++;
      break;
    case "sleep":
      th.state = "TIMED_WAITING";
      th.sleeping = true;
      th.until = m.t + instr.ms;
      th.pc = instr.then;
      break;
  }
  finishIfDone(m, th);
}

function timeout(m: Machine, who: ThreadName) {
  const th = m.threads[who];
  const instr = prog(m, who)[th.pc];
  if (instr.op !== "tryLock" || th.state !== "TIMED_WAITING" || th.until === null)
    throw new Error("no tryLock to time out");
  m.t = th.until;
  m.waiters[instr.lock] = m.waiters[instr.lock].filter((x) => x !== who);
  th.waitsFor = null;
  th.until = null;
  th.state = "RUNNABLE";
  th.ran = instr.line;
  th.pc = instr.fail;
  m.timedOut = true;
}

function wake(m: Machine, who: ThreadName) {
  const th = m.threads[who];
  if (!th.sleeping || th.until === null) throw new Error("not sleeping");
  m.t = th.until;
  th.sleeping = false;
  th.until = null;
  th.state = "RUNNABLE";
  th.ran = null;
}

export function waitEdges(m: {
  threads: readonly ThreadView[];
  locks: readonly LockView[];
}): WaitEdge[] {
  const out: WaitEdge[] = [];
  for (const th of m.threads) {
    if (th.waitsFor === null) continue;
    const owner = m.locks.find((l) => l.name === th.waitsFor)!.owner;
    if (owner === null || owner === th.name) continue;
    out.push({ from: th.name, to: owner, lock: th.waitsFor, timed: th.state === "TIMED_WAITING" });
  }
  return out;
}

/** 화살표를 따라가 출발점으로 돌아오는 고리를 찾는다 (스레드마다 기다리는 잠금은 하나뿐이라 따라갈 길도 하나) */
export function findCycle(edges: readonly WaitEdge[]): ThreadName[] | null {
  for (const start of THREADS) {
    const path: ThreadName[] = [];
    let at: ThreadName | undefined = start;
    while (at !== undefined && !path.includes(at)) {
      path.push(at);
      at = edges.find((e) => e.from === at)?.to;
    }
    if (at === start) return path;
  }
  return null;
}

function snapshot(m: Machine, prev: DeadlockState | null): DeadlockState {
  const threads: ThreadView[] = THREADS.map((n) => {
    const th = m.threads[n];
    const instr = prog(m, n)[th.pc];
    return {
      name: n,
      state: th.state,
      holds: [...th.holds],
      waitsFor: th.waitsFor,
      next: th.state === "TERMINATED" || !instr ? null : instr.line,
      ran: th.ran,
      until: th.until,
      attempts: th.attempts,
    };
  });
  const locks: LockView[] = LOCKS.map((l) => ({
    name: l,
    owner: m.owner[l],
    waiters: [...m.waiters[l]],
  }));
  const edges = waitEdges({ threads, locks });
  const cycle = findCycle(edges);
  const s: Omit<DeadlockState, "changed"> = {
    scenario: m.scenario,
    t: m.t,
    threads,
    locks,
    edges,
    cycle,
    detected: m.detected,
    timedOut: m.timedOut,
  };
  const changed: string[] = [];
  if (prev) {
    for (const th of threads) {
      const p = prev.threads.find((x) => x.name === th.name)!;
      if (p.state !== th.state) changed.push(`${th.name}.state`);
      if (p.holds.join() !== th.holds.join()) changed.push(`${th.name}.holds`);
      if (p.next !== th.next) changed.push(`${th.name}.next`);
      if (p.waitsFor !== th.waitsFor) changed.push(`${th.name}.waitsFor`);
    }
    for (const l of locks) {
      const p = prev.locks.find((x) => x.name === l.name)!;
      if (p.owner !== l.owner) changed.push(`${l.name}.owner`);
      if (p.waiters.join() !== l.waiters.join()) changed.push(`${l.name}.waiters`);
    }
    const key = (e: WaitEdge) => `${e.from}>${e.to}:${e.lock}:${e.timed}`;
    if (prev.edges.map(key).join() !== edges.map(key).join()) changed.push("edges");
    if ((prev.cycle ?? []).join() !== (cycle ?? []).join()) changed.push("cycle");
    if (prev.detected !== s.detected) changed.push("detected");
    if (prev.t !== s.t) changed.push("t");
  }
  return { ...s, changed };
}

// ---------------------------------------------------------------- 문구

const CAPTIONS: Record<Locale, Record<DeadlockScenario, readonly string[]>> = {
  ko: {
    opposite: [
      "잠금 A, B 는 비어 있습니다. T1 은 A 다음 B 를, T2 는 B 다음 A 를 잠근 뒤 이체를 합니다. 두 스레드가 두 잠금을 반대 순서로 잡습니다.",
      "T1 이 A 를 잠급니다. A 가 비어 있으므로 T1 이 주인이 됩니다.",
      "스레드가 바뀌어 T2 가 B 를 잠급니다. B 도 비어 있으므로 T2 가 주인이 됩니다. 이제 두 잠금 모두 주인이 있습니다.",
      "T1 이 B 를 잠그려 합니다. B 의 주인은 T2 라 T1 은 WAITING 으로 멈춥니다. 기다림 그래프에 T1 에서 T2 로 가는 화살표가 생깁니다.",
      "T2 가 A 를 잠그려 합니다. A 의 주인은 멈춰 있는 T1 이라 T2 도 멈춥니다. 화살표를 따라가면 T1, T2, 다시 T1 로 돌아옵니다. 서로가 놓기를 기다리는 고리, 곧 교착 상태입니다.",
      "1초 뒤 jstack 이나 findDeadlockedThreads 로 검사하면 이 고리를 찾아 Found one Java-level deadlock 을 보고합니다. 그래도 JVM 은 아무도 깨우지 않습니다. 두 스레드는 프로세스를 끝낼 때까지 그대로입니다.",
    ],
    ordered: [
      "같은 이체를 두 스레드 모두 A 다음 B 순서로 잠그게 바꿨습니다. 잠금 A, B 는 비어 있습니다.",
      "T1 이 A 를 잠가 주인이 됩니다.",
      "T2 도 A 를 잠그려 하지만 주인이 T1 이라 기다립니다. 화살표는 T2 에서 T1 으로 하나 생기지만, T2 는 아무 잠금도 쥐지 않았으므로 T2 를 기다리는 스레드가 없습니다.",
      "T1 이 B 를 잠급니다. B 는 비어 있으므로 곧바로 얻습니다. 같은 순서로 잠그면 둘째 잠금을 쥔 채 첫 잠금을 기다리는 스레드가 생길 수 없습니다.",
      "T1 이 두 잠금을 쥔 채 이체를 합니다.",
      "T1 이 B 를 놓습니다. B 를 기다리던 스레드는 없습니다.",
      "T1 이 A 를 놓고 끝납니다. 기다리던 T2 가 깨어나 A 를 얻습니다. 화살표가 사라집니다.",
      "T2 가 B 도 잠급니다.",
      "T2 가 두 잠금을 쥔 채 이체를 합니다.",
      "T2 가 B 를 놓습니다.",
      "T2 가 A 를 놓고 끝납니다. T2 는 T1 이 끝날 때까지 기다렸을 뿐 고리는 한 번도 생기지 않았습니다.",
    ],
    trylock: [
      "T1 은 A 다음 B 를 그대로 잠그고, T2 는 B 를 잡은 뒤 A 를 tryLock 으로 50ms 만 기다립니다. 못 얻으면 B 까지 놓고 30ms 쉬었다가 처음부터 다시 합니다.",
      "T1 이 A 를 잠가 주인이 됩니다.",
      "T2 가 첫 시도로 B 를 잠가 주인이 됩니다.",
      "T1 이 B 를 잠그려 합니다. 주인이 T2 라 T1 은 WAITING 으로 멈춥니다.",
      "T2 가 A 를 tryLock 으로 잡으려 합니다. A 의 주인은 T1 이라 T2 는 TIMED_WAITING 으로 54ms 까지 기다립니다. 고리가 생겼지만 T2 의 기다림에는 끝이 있습니다.",
      "54ms 가 되도록 A 를 얻지 못해 tryLock 이 false 를 돌려줍니다. T2 는 여전히 B 를 쥐고 있으므로 아직 아무것도 풀리지 않았습니다.",
      "T2 가 B 를 놓습니다. 기다리던 T1 이 깨어나 B 를 얻습니다. T2 가 쥔 잠금을 스스로 내려놓아 고리가 끊어졌습니다.",
      "T2 는 30ms 를 쉽니다. 두 스레드가 같은 간격으로 물러섰다 다시 부딪치는 일을 줄이려면 쉬는 시간을 무작위로 고릅니다.",
      "T1 이 두 잠금을 쥔 채 이체를 합니다.",
      "T1 이 B 를 놓습니다.",
      "T1 이 A 를 놓고 끝납니다.",
      "86ms 에 T2 가 깨어나 반복문 처음으로 돌아갑니다.",
      "T2 가 둘째 시도로 B 를 잠급니다.",
      "A 가 비어 있으므로 tryLock 이 곧바로 true 를 돌려주고 반복문을 빠져나갑니다.",
      "T2 가 두 잠금을 쥔 채 이체를 합니다.",
      "T2 가 A 를 놓습니다.",
      "T2 가 B 를 놓고 끝납니다. 시도 두 번, 시간 초과 한 번으로 끝났습니다. 그 대가로 T2 는 B 를 잡았다 놓은 첫 시도의 일을 버렸습니다.",
    ],
  },
  en: {
    opposite: [
      "Locks A and B are free. T1 locks A then B, T2 locks B then A, and then each makes a transfer. The two threads take the two locks in opposite order.",
      "T1 calls A.lock(). A is free, so T1 becomes its owner.",
      "The scheduler switches to T2, which calls B.lock(). B is free too, so T2 becomes its owner. Both locks now have owners.",
      "T1 calls B.lock(). B's owner is T2, so T1 stops in WAITING. The wait-for graph gets an arrow from T1 to T2.",
      "T2 calls A.lock(). A's owner is T1, which is stopped, so T2 stops too. Following the arrows leads from T1 to T2 and back to T1. A cycle in which each waits for the other to let go is a deadlock.",
      "A second later, jstack or findDeadlockedThreads finds this cycle and reports Found one Java-level deadlock. Even so, the JVM wakes nobody. Both threads stay as they are until the process ends.",
    ],
    ordered: [
      "The same transfer, but both threads now lock A first and then B. Locks A and B are free.",
      "T1 calls A.lock() and becomes the owner of A.",
      "T2 also calls A.lock(), but T1 owns it, so T2 waits. There is one arrow from T2 to T1, but T2 holds no lock, so nobody waits for T2.",
      "T1 calls B.lock(). B is free, so T1 gets it at once. With one order, no thread can hold the second lock while waiting for the first.",
      "T1 makes the transfer while holding both locks.",
      "T1 releases B. Nobody was waiting for B.",
      "T1 releases A and ends. The waiting T2 wakes up and gets A. The arrow disappears.",
      "T2 calls B.lock() and gets B.",
      "T2 makes the transfer while holding both locks.",
      "T2 releases B.",
      "T2 releases A and ends. T2 only waited until T1 finished, and a cycle never formed.",
    ],
    trylock: [
      "T1 still locks A then B. T2 takes B and then waits for A with tryLock for only 50 ms. If it fails, it releases B too, sleeps 30 ms, and starts over.",
      "T1 calls A.lock() and becomes the owner of A.",
      "On its first attempt T2 calls B.lock() and becomes the owner of B.",
      "T1 calls B.lock(). T2 owns it, so T1 stops in WAITING.",
      "T2 calls A.tryLock(50, ms). T1 owns A, so T2 waits in TIMED_WAITING until 54 ms. There is a cycle, but T2's wait has an end.",
      "At 54 ms T2 still does not have A, so tryLock returns false. T2 still holds B, so nothing has been released yet.",
      "T2 releases B. The waiting T1 wakes up and gets B. By giving up the lock it held, T2 broke the cycle.",
      "T2 sleeps for 30 ms. To make it less likely that both threads back off in step and collide again, pick the sleep at random.",
      "T1 makes the transfer while holding both locks.",
      "T1 releases B.",
      "T1 releases A and ends.",
      "At 86 ms T2 wakes up and goes back to the top of the loop.",
      "On its second attempt T2 calls B.lock() and gets B.",
      "A is free, so A.tryLock() returns true at once and the loop ends.",
      "T2 makes the transfer while holding both locks.",
      "T2 releases A.",
      "T2 releases B and ends. It took two attempts and one timeout. The price is the work of the first attempt, which took B and then gave it back.",
    ],
  },
};

export function deadlockFrames(scenario: DeadlockScenario, locale: Locale): Frame<DeadlockState>[] {
  const mk = (n: ThreadName): MThread => ({
    name: n,
    pc: 0,
    state: "RUNNABLE",
    holds: [],
    waitsFor: null,
    until: null,
    ran: null,
    attempts: 0,
    sleeping: false,
  });
  const m: Machine = {
    scenario,
    t: 0,
    threads: { T1: mk("T1"), T2: mk("T2") },
    owner: { A: null, B: null },
    waiters: { A: [], B: [] },
    detected: false,
    timedOut: false,
  };
  const captions = CAPTIONS[locale][scenario];
  const frames: Frame<DeadlockState>[] = [];
  let prev = snapshot(m, null);
  frames.push({ state: prev, caption: captions[0] });
  SCHEDULE[scenario].forEach((mv, i) => {
    for (const th of Object.values(m.threads)) th.ran = null;
    m.timedOut = false;
    if (mv.kind === "run") {
      m.t = mv.t ?? m.t + 1;
      run(m, mv.who);
    } else if (mv.kind === "timeout") timeout(m, mv.who);
    else if (mv.kind === "wake") wake(m, mv.who);
    else {
      // 검사기: 기다림 그래프에서 고리를 찾아 보고만 한다 (아무도 깨우지 않는다)
      m.t = mv.t;
      m.detected = snapshot(m, null).cycle !== null;
    }
    const s = snapshot(m, prev);
    frames.push({ state: s, caption: captions[i + 1] });
    prev = s;
  });
  if (frames.length !== captions.length)
    throw new Error(`${scenario}: ${frames.length} frames, ${captions.length} captions`);
  return frames;
}

/** 장면 aria-label 과 e2e 에 쓰는 한 줄 요약 (언어와 상관없음) */
export function stateLine(s: DeadlockState): string {
  const th = s.threads.map(
    (x) =>
      `${x.name} ${x.state} holds ${x.holds.join(",") || "-"}${x.waitsFor ? ` wants ${x.waitsFor}` : ""}`,
  );
  const edges = s.edges.map((e) => `${e.from}>${e.to}${e.timed ? "~" : ""}`).join(",") || "-";
  const parts = [`t ${s.t}ms`, ...th, `edges ${edges}`];
  if (s.cycle) parts.push(`cycle ${[...s.cycle, s.cycle[0]].join(">")}`);
  if (s.timedOut) parts.push("tryLock false");
  if (s.detected) parts.push("found 1 deadlock");
  return parts.join("; ");
}
