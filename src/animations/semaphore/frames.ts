// 세마포어와 생산자 소비자 장면 (OS-014). 두 칸짜리 버퍼 하나를 생산자와 소비자가 정해진 순서표대로 실제로 돌린다.
// - 바른 순서: 세마포어 empty(빈 칸 수), full(찬 칸 수), mutex 셋. mutex 는 버퍼를 고치는 줄만 감싼다(OSTEP 그림 31.12).
// - 뮤텍스 먼저: mutex 를 empty, full 보다 먼저 잡는다(OSTEP 그림 31.11). 빈 버퍼에서 소비자가 mutex 를 쥔 채 잠들어
//   생산자가 들어오지 못한다. 세마포어에는 주인이 없어 스레드 덤프의 교착 상태 검사도 이 고리를 보지 못한다.
// - if 로 기다림: synchronized 와 wait, notifyAll. 소비자가 if 로 한 번만 확인하면, 깨어난 사이 다른 소비자가 값을 가져가
//   빈 버퍼에서 remove 를 부른다(OSTEP 그림 30.9 의 Mesa 의미론).
// 자바로 치면 스레드 스케줄러를 손으로 돌리는 작은 인터프리터를 한 명령마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type BufferScenario = "ordered" | "mutexFirst" | "ifWait";
export const SCENARIOS: readonly BufferScenario[] = ["ordered", "mutexFirst", "ifWait"];

export const SCENARIO_LABELS: Record<Locale, Record<BufferScenario, string>> = {
  ko: { ordered: "바른 순서", mutexFirst: "뮤텍스 먼저", ifWait: "if 로 기다림" },
  en: { ordered: "Right order", mutexFirst: "Mutex first", ifWait: "Wait in if" },
};

/** 버퍼 칸 수 */
export const CAPACITY = 2;

export type ThreadName = "P" | "C" | "C1" | "C2";
export const THREADS: Record<BufferScenario, readonly ThreadName[]> = {
  ordered: ["P", "C"],
  mutexFirst: ["P", "C"],
  ifWait: ["P", "C1", "C2"],
};
export type Role = "producer" | "consumer";
const roleOf = (n: ThreadName): Role => (n === "P" ? "producer" : "consumer");

export type SemName = "empty" | "full" | "mutex";
export const SEMS: readonly SemName[] = ["empty", "full", "mutex"];
const SEM_START: Record<SemName, number> = { empty: CAPACITY, full: 0, mutex: 1 };

/**
 * 자바 Thread.State 가운데 장면에 나오는 것.
 * Semaphore.acquire 와 Object.wait 로 기다리면 WAITING, synchronized 에 들어가거나 wait 뒤 다시 들어가려고 기다리면 BLOCKED.
 */
export type JavaState = "RUNNABLE" | "BLOCKED" | "WAITING" | "TERMINATED";

/** 스레드가 기다리는 것: 세마포어 허가, 모니터 입구(BLOCKED), 모니터의 대기 집합(wait 중) */
export type WaitTarget = SemName | "monitor" | "waitset";

/** 쥔 것: mutex 허가(장면의 약속, 세마포어 자신은 주인을 모른다) 또는 q 의 모니터 */
export type Held = "mutex" | "q";

type Instr =
  | { op: "acquire"; sem: SemName; line: number }
  | { op: "release"; sem: SemName; line: number }
  | { op: "add"; line: number }
  | { op: "remove"; line: number }
  | { op: "enter"; line: number }
  | {
      op: "check";
      /** 이 조건이 참이면 기다리러 간다 */ cond: "full" | "empty";
      line: number;
      /** 참일 때 갈 명령 번호(wait) */ yes: number;
      /** 거짓일 때 갈 명령 번호 */ no: number;
    }
  | {
      op: "wait";
      line: number;
      /** 다시 모니터를 얻은 뒤 갈 명령 번호: while 이면 check, if 면 다음 줄 */ then: number;
    }
  | { op: "notifyAll"; line: number }
  | { op: "exit"; line: number };

/** 스레드마다 보여 줄 코드 (줄 번호는 1부터) */
export const CODE: Record<BufferScenario, Partial<Record<ThreadName, readonly string[]>>> = {
  ordered: {
    P: [
      "while (true) {",
      "  empty.acquire();",
      "  mutex.acquire();",
      "  q.add(x);",
      "  mutex.release();",
      "  full.release();",
      "}",
    ],
    C: [
      "while (true) {",
      "  full.acquire();",
      "  mutex.acquire();",
      "  x = q.remove();",
      "  mutex.release();",
      "  empty.release();",
      "}",
    ],
  },
  mutexFirst: {
    P: [
      "while (true) {",
      "  mutex.acquire();",
      "  empty.acquire();",
      "  q.add(x);",
      "  full.release();",
      "  mutex.release();",
      "}",
    ],
    C: [
      "while (true) {",
      "  mutex.acquire();",
      "  full.acquire();",
      "  x = q.remove();",
      "  empty.release();",
      "  mutex.release();",
      "}",
    ],
  },
  ifWait: {
    P: [
      "synchronized (q) {",
      "  while (q.size() == 2)",
      "    q.wait();",
      "  q.add(x);",
      "  q.notifyAll();",
      "}",
    ],
    C1: [
      "synchronized (q) {",
      "  if (q.isEmpty())",
      "    q.wait();",
      "  x = q.remove();",
      "  q.notifyAll();",
      "}",
    ],
    C2: [
      "synchronized (q) {",
      "  if (q.isEmpty())",
      "    q.wait();",
      "  x = q.remove();",
      "  q.notifyAll();",
      "}",
    ],
  },
};

const semLoop = (order: readonly [SemName, SemName, "x", SemName, SemName], role: Role): Instr[] =>
  order.map((s, i): Instr => {
    const line = i + 2;
    if (s === "x") return role === "producer" ? { op: "add", line } : { op: "remove", line };
    return i < 2 ? { op: "acquire", sem: s, line } : { op: "release", sem: s, line };
  });

/** synchronized 블록 한 번. 기다림을 while 로 하면 wait 뒤 check 로, if 로 하면 다음 줄로 */
const monitorPass = (role: Role, loop: "while" | "if"): Instr[] => [
  { op: "enter", line: 1 },
  { op: "check", cond: role === "producer" ? "full" : "empty", line: 2, yes: 2, no: 3 },
  { op: "wait", line: 3, then: loop === "while" ? 1 : 3 },
  role === "producer" ? { op: "add", line: 4 } : { op: "remove", line: 4 },
  { op: "notifyAll", line: 5 },
  { op: "exit", line: 6 },
];

interface Program {
  instrs: readonly Instr[];
  /** 끝까지 가면 처음으로 돌아간다 (while (true)) */
  loop: boolean;
}

const PROGRAM: Record<BufferScenario, Partial<Record<ThreadName, Program>>> = {
  ordered: {
    P: { instrs: semLoop(["empty", "mutex", "x", "mutex", "full"], "producer"), loop: true },
    C: { instrs: semLoop(["full", "mutex", "x", "mutex", "empty"], "consumer"), loop: true },
  },
  mutexFirst: {
    P: { instrs: semLoop(["mutex", "empty", "x", "full", "mutex"], "producer"), loop: true },
    C: { instrs: semLoop(["mutex", "full", "x", "empty", "mutex"], "consumer"), loop: true },
  },
  ifWait: {
    P: { instrs: monitorPass("producer", "while"), loop: false },
    C1: { instrs: monitorPass("consumer", "if"), loop: false },
    C2: { instrs: monitorPass("consumer", "if"), loop: false },
  },
};

/** 순서표의 한 칸: 스레드 하나가 한 명령을 실행하거나, 1초 뒤 스레드 덤프를 찍는다 */
type Move = { kind: "run"; who: ThreadName } | { kind: "dump"; t: number };
const run = (who: ThreadName): Move => ({ kind: "run", who });

export const SCHEDULE: Record<BufferScenario, readonly Move[]> = {
  ordered: [
    run("C"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("C"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("C"),
    run("C"),
    run("C"),
  ],
  mutexFirst: [run("C"), run("C"), run("P"), { kind: "dump", t: 1003 }],
  ifWait: [
    run("C1"),
    run("C1"),
    run("C1"),
    run("P"),
    run("C2"),
    run("P"),
    run("P"),
    run("P"),
    run("P"),
    run("C2"),
    run("C2"),
    run("C2"),
    run("C2"),
    run("C1"),
  ],
};

export interface ThreadView {
  name: ThreadName;
  role: Role;
  state: JavaState;
  holds: readonly Held[];
  /** 기다리는 것. 없으면 null */
  waitsOn: WaitTarget | null;
  /** 다음에 실행할 줄 (1부터). 끝났으면 null */
  next: number | null;
  /** 이번 단계에 실행한(또는 실행하려다 멈춘) 줄. 이번에 움직이지 않았으면 null */
  ran: number | null;
  /** 생산자는 마지막으로 넣은 값, 소비자는 마지막으로 꺼낸 값. 아직 없으면 null */
  item: number | null;
  /** 스레드를 끝낸 예외 이름. 없으면 null */
  error: string | null;
}

export interface SemView {
  name: SemName;
  /** 남은 허가 수 (Semaphore.availablePermits) */
  permits: number;
  /** 허가를 기다리는 스레드 (먼저 온 순서) */
  waiters: readonly ThreadName[];
}

export interface MonitorView {
  owner: ThreadName | null;
  /** 모니터에 들어가려고 BLOCKED 로 기다리는 스레드 (먼저 온 순서). notifyAll 로 깨어난 스레드도 여기 선다 */
  entry: readonly ThreadName[];
  /** wait 로 잠든 스레드 (대기 집합) */
  waitSet: readonly ThreadName[];
}

export interface BufferState {
  scenario: BufferScenario;
  /** 시각 (ms, 첫 단계 0, 실행 한 단계에 1) */
  t: number;
  capacity: number;
  /** 버퍼에 든 값 (앞이 먼저 나온다, FIFO) */
  items: readonly number[];
  threads: readonly ThreadView[];
  /** 세마포어 셋. if 로 기다림 시나리오에서는 빈 배열 */
  sems: readonly SemView[];
  /** q 의 모니터. 세마포어 시나리오에서는 null */
  monitor: MonitorView | null;
  /** 달릴 수 있는 스레드가 하나도 없는데 끝나지 않은 스레드가 있다 */
  stuck: boolean;
  /** 이번 단계에 스레드 덤프를 찍었고 교착 상태를 보고하지 않았다 */
  dumped: boolean;
  /** 이번 단계에 바뀐 칸: P.state, P.next, P.holds, P.item, empty.permits, full.waiters, monitor.owner, items, stuck, t ... */
  changed: readonly string[];
}

// ---------------------------------------------------------------- 기계

interface MThread {
  name: ThreadName;
  pc: number;
  state: JavaState;
  holds: Held[];
  waitsOn: WaitTarget | null;
  ran: number | null;
  item: number | null;
  error: string | null;
  /** notifyAll 로 깨어나 입구에 선 스레드가 모니터를 얻은 뒤 갈 명령 번호. 처음 들어가는 중이면 null */
  resume: number | null;
}

interface Machine {
  scenario: BufferScenario;
  t: number;
  items: number[];
  nextItem: number;
  threads: Map<ThreadName, MThread>;
  permits: Record<SemName, number>;
  semWaiters: Record<SemName, ThreadName[]>;
  owner: ThreadName | null;
  entry: ThreadName[];
  waitSet: ThreadName[];
  dumped: boolean;
}

const prog = (m: Machine, who: ThreadName) => PROGRAM[m.scenario][who]!;
const th = (m: Machine, who: ThreadName) => m.threads.get(who)!;

/** pc 를 한 칸 옮긴다. 반복문이면 처음으로, 아니면 끝에서 TERMINATED */
function advance(m: Machine, t: MThread, to?: number) {
  const p = prog(m, t.name);
  t.pc = to ?? t.pc + 1;
  if (t.pc >= p.instrs.length) {
    if (p.loop) t.pc = 0;
    else finish(t);
  }
}

function finish(t: MThread) {
  t.state = "TERMINATED";
  t.waitsOn = null;
  t.holds = [];
}

/** 세마포어 허가를 하나 돌려준다. 기다리는 스레드가 있으면 맨 앞 스레드가 그 허가를 곧바로 받는다 (깨어나 다시 겨루는 것을 한 단계로 줄였다) */
function releasePermit(m: Machine, sem: SemName) {
  const w = m.semWaiters[sem].shift();
  if (!w) {
    m.permits[sem]++;
    return;
  }
  const t = th(m, w);
  t.state = "RUNNABLE";
  t.waitsOn = null;
  if (sem === "mutex") t.holds = ["mutex"];
  advance(m, t);
}

/** 모니터를 놓고, 입구에 선 맨 앞 스레드에게 넘긴다 (누가 얻을지는 JVM 이 정하지 않는다. 장면은 먼저 선 순서) */
function releaseMonitor(m: Machine) {
  m.owner = null;
  const w = m.entry.shift();
  if (!w) return;
  const t = th(m, w);
  m.owner = w;
  t.state = "RUNNABLE";
  t.waitsOn = null;
  t.holds = ["q"];
  const to = t.resume;
  t.resume = null;
  advance(m, t, to ?? undefined);
}

function step(m: Machine, who: ThreadName) {
  const t = th(m, who);
  const instr = prog(m, who).instrs[t.pc];
  if (t.state !== "RUNNABLE") throw new Error(`${who} is ${t.state}`);
  t.ran = instr.line;
  switch (instr.op) {
    case "acquire":
      if (m.permits[instr.sem] > 0) {
        m.permits[instr.sem]--;
        if (instr.sem === "mutex") t.holds = ["mutex"];
        advance(m, t);
      } else {
        t.state = "WAITING";
        t.waitsOn = instr.sem;
        m.semWaiters[instr.sem].push(who);
      }
      break;
    case "release":
      if (instr.sem === "mutex") t.holds = [];
      advance(m, t);
      releasePermit(m, instr.sem);
      break;
    case "add":
      t.item = m.nextItem++;
      m.items.push(t.item);
      advance(m, t);
      break;
    case "remove": {
      const x = m.items.shift();
      if (x === undefined) {
        // 빈 큐의 remove: NoSuchElementException 이 synchronized 블록을 빠져나가며 모니터도 놓인다
        t.error = "NoSuchElementException";
        const owned = m.owner === who;
        finish(t);
        if (owned) releaseMonitor(m);
      } else {
        t.item = x;
        advance(m, t);
      }
      break;
    }
    case "enter":
      if (m.owner === null) {
        m.owner = who;
        t.holds = ["q"];
        advance(m, t);
      } else {
        t.state = "BLOCKED";
        t.waitsOn = "monitor";
        m.entry.push(who);
      }
      break;
    case "check": {
      const yes = instr.cond === "full" ? m.items.length === CAPACITY : m.items.length === 0;
      advance(m, t, yes ? instr.yes : instr.no);
      break;
    }
    case "wait":
      t.state = "WAITING";
      t.waitsOn = "waitset";
      t.holds = [];
      t.resume = instr.then;
      m.waitSet.push(who);
      releaseMonitor(m);
      break;
    case "notifyAll":
      for (const w of m.waitSet) {
        const x = th(m, w);
        x.state = "BLOCKED";
        x.waitsOn = "monitor";
        m.entry.push(w);
      }
      m.waitSet = [];
      advance(m, t);
      break;
    case "exit":
      t.holds = [];
      advance(m, t);
      releaseMonitor(m);
      break;
  }
}

function snapshot(m: Machine, prev: BufferState | null): BufferState {
  const threads: ThreadView[] = THREADS[m.scenario].map((n) => {
    const t = th(m, n);
    const instr = prog(m, n).instrs[t.pc];
    return {
      name: n,
      role: roleOf(n),
      state: t.state,
      holds: [...t.holds],
      waitsOn: t.waitsOn,
      next: t.state === "TERMINATED" || !instr ? null : instr.line,
      ran: t.ran,
      item: t.item,
      error: t.error,
    };
  });
  const semScene = m.scenario !== "ifWait";
  const sems: SemView[] = semScene
    ? SEMS.map((s) => ({ name: s, permits: m.permits[s], waiters: [...m.semWaiters[s]] }))
    : [];
  const monitor: MonitorView | null = semScene
    ? null
    : { owner: m.owner, entry: [...m.entry], waitSet: [...m.waitSet] };
  const alive = threads.filter((x) => x.state !== "TERMINATED");
  const stuck = alive.length > 0 && alive.every((x) => x.state !== "RUNNABLE");
  const s: Omit<BufferState, "changed"> = {
    scenario: m.scenario,
    t: m.t,
    capacity: CAPACITY,
    items: [...m.items],
    threads,
    sems,
    monitor,
    stuck,
    dumped: m.dumped,
  };
  const changed: string[] = [];
  if (prev) {
    for (const x of threads) {
      const p = prev.threads.find((y) => y.name === x.name)!;
      if (p.state !== x.state) changed.push(`${x.name}.state`);
      if (p.next !== x.next) changed.push(`${x.name}.next`);
      if (p.holds.join() !== x.holds.join()) changed.push(`${x.name}.holds`);
      if (p.waitsOn !== x.waitsOn) changed.push(`${x.name}.waitsOn`);
      if (p.item !== x.item) changed.push(`${x.name}.item`);
      if (p.error !== x.error) changed.push(`${x.name}.error`);
    }
    for (const x of sems) {
      const p = prev.sems.find((y) => y.name === x.name)!;
      if (p.permits !== x.permits) changed.push(`${x.name}.permits`);
      if (p.waiters.join() !== x.waiters.join()) changed.push(`${x.name}.waiters`);
    }
    if (monitor && prev.monitor) {
      if (prev.monitor.owner !== monitor.owner) changed.push("monitor.owner");
      if (prev.monitor.entry.join() !== monitor.entry.join()) changed.push("monitor.entry");
      if (prev.monitor.waitSet.join() !== monitor.waitSet.join()) changed.push("monitor.waitSet");
    }
    if (prev.items.join() !== s.items.join()) changed.push("items");
    if (prev.stuck !== s.stuck) changed.push("stuck");
    if (prev.dumped !== s.dumped) changed.push("dumped");
    if (prev.t !== s.t) changed.push("t");
  }
  return { ...s, changed };
}

/**
 * 세마포어 시나리오의 불변식: empty + full + (empty 를 얻고 아직 full 을 놓지 않은 생산자) + (full 을 얻고 아직 empty 를
 * 놓지 않은 소비자) = 칸 수. 허가를 넘겨받은 스레드는 이미 얻은 것으로 센다. 세마포어 시나리오가 아니면 null.
 */
export function permitBalance(s: BufferState): number | null {
  if (s.sems.length === 0) return null;
  const permits = (n: SemName) => s.sems.find((x) => x.name === n)!.permits;
  let inFlight = 0;
  for (const x of s.threads) {
    if (x.state === "TERMINATED" || x.next === null) continue;
    const code = CODE[s.scenario][x.name]!;
    const mine = x.role === "producer" ? ["empty", "full"] : ["full", "empty"];
    const gotAt = code.findIndex((l) => l.includes(`${mine[0]}.acquire`)) + 1;
    const giveAt = code.findIndex((l) => l.includes(`${mine[1]}.release`)) + 1;
    // 다음 줄이 (얻는 줄, 놓는 줄] 이면 얻고 아직 놓지 않았다. 얻는 줄에서 WAITING 이면 아직 얻지 못했다
    if (x.next > gotAt && x.next <= giveAt) inFlight++;
  }
  return permits("empty") + permits("full") + inFlight;
}

// ---------------------------------------------------------------- 문구

const CAPTIONS: Record<Locale, Record<BufferScenario, readonly string[]>> = {
  ko: {
    ordered: [
      "버퍼는 두 칸이고 비어 있습니다. 세마포어 empty 는 빈 칸 수 2, full 은 찬 칸 수 0, mutex 는 1 에서 시작합니다. 생산자 P 와 소비자 C 가 계속 넣고 꺼냅니다.",
      "C 가 먼저 full.acquire 를 부릅니다. 찬 칸이 없어 full 의 허가가 0 이므로 C 는 WAITING 으로 멈추고 full 의 줄에 섭니다.",
      "P 가 empty.acquire 로 빈 칸 하나를 예약합니다. empty 가 2 에서 1 이 됩니다.",
      "P 가 mutex.acquire 로 버퍼에 혼자 들어갑니다. mutex 가 0 이 됩니다.",
      "P 가 1 을 넣습니다. mutex 는 버퍼를 고치는 이 줄만 감쌉니다.",
      "P 가 mutex 를 놓습니다.",
      "P 가 full.release 로 찬 칸이 하나 늘었다고 알립니다. 기다리던 C 가 그 허가를 받아 깨어나므로 full 은 0 그대로입니다.",
      "P 가 다음 값을 넣으려고 empty.acquire 를 부릅니다. 남은 빈 칸 허가 1 을 가져가 empty 가 0 이 됩니다.",
      "P 가 다시 mutex 를 잡습니다.",
      "C 가 꺼내려고 mutex.acquire 를 부르지만 P 가 쥐고 있어 WAITING 으로 기다립니다. 버퍼를 고치는 짧은 동안만 서로를 막습니다.",
      "P 가 2 를 넣어 버퍼가 가득 찹니다.",
      "P 가 mutex 를 놓자 기다리던 C 가 그 허가를 넘겨받습니다.",
      "P 가 full.release 를 부릅니다. 기다리는 소비자가 없어 full 이 1 이 됩니다.",
      "P 가 셋째 값을 넣으려고 empty.acquire 를 부르지만 빈 칸 허가가 0 입니다. P 는 mutex 를 쥐지 않은 채 WAITING 으로 멈춥니다.",
      "C 가 1 을 꺼냅니다. 버퍼는 먼저 넣은 값이 먼저 나오는 FIFO 입니다.",
      "C 가 mutex 를 놓습니다.",
      "C 가 empty.release 로 빈 칸이 생겼다고 알리자 기다리던 P 가 깨어납니다. 누구도 mutex 를 쥔 채 잠들지 않았으므로 막혀도 곧 풀립니다.",
    ],
    mutexFirst: [
      "같은 버퍼를 mutex 부터 잡도록 바꿨습니다. 버퍼는 비어 있고 empty 2, full 0, mutex 1 입니다. 이번에는 소비자 C 가 먼저 돕니다.",
      "C 가 mutex.acquire 로 버퍼를 혼자 차지합니다.",
      "C 가 full.acquire 를 부르지만 찬 칸이 없어 WAITING 으로 멈춥니다. mutex 를 쥔 채로 잠들었습니다.",
      "P 가 값을 넣으려고 mutex.acquire 를 부르지만 C 가 쥐고 있어 P 도 멈춥니다. C 는 P 의 full.release 를, P 는 C 의 mutex.release 를 기다리는 고리입니다.",
      "1초 뒤 스레드 덤프를 찍어도 Found one Java-level deadlock 은 나오지 않습니다. 세마포어에는 주인이 없어 덤프는 누가 mutex 허가를 가져갔는지 모릅니다.",
    ],
    ifWait: [
      "이번에는 synchronized 와 wait, notifyAll 로 만든 버퍼입니다. 소비자 C1, C2 는 버퍼가 비었는지 if 로 한 번만 보고 wait 합니다. 생산자 P 는 while 로 봅니다.",
      "C1 이 synchronized 로 q 의 모니터를 얻습니다.",
      "C1 이 q.isEmpty 를 봅니다. 비어 있으므로 wait 로 갑니다.",
      "C1 이 q.wait 를 부릅니다. 모니터를 놓고 대기 집합에 들어가 WAITING 이 됩니다.",
      "P 가 모니터를 얻습니다. C1 이 wait 하며 모니터를 놓았기 때문에 들어올 수 있습니다.",
      "C2 도 꺼내러 오지만 모니터의 주인이 P 라 BLOCKED 로 입구에서 기다립니다.",
      "P 가 버퍼가 가득 찼는지 봅니다. 한 칸도 차지 않았으므로 넣으러 갑니다.",
      "P 가 1 을 넣습니다.",
      "P 가 notifyAll 을 부릅니다. C1 이 대기 집합에서 나오지만 P 가 아직 모니터를 쥐고 있어 곧바로 달리지 못하고 BLOCKED 가 됩니다.",
      "P 가 synchronized 블록을 나가 끝납니다. 누가 먼저 모니터를 얻을지는 정해져 있지 않고, 여기서는 먼저 와 있던 C2 가 얻습니다.",
      "C2 가 q.isEmpty 를 봅니다. 1 이 들어 있으므로 기다리지 않습니다.",
      "C2 가 1 을 꺼냅니다. 버퍼는 다시 비었습니다.",
      "C2 가 notifyAll 을 부르지만 대기 집합이 비어 있어 아무 일도 없습니다.",
      "C2 가 나가 끝나고 C1 이 모니터를 다시 얻어 wait 에서 돌아옵니다. if 라서 버퍼가 비었는지 다시 보지 않고 다음 줄로 갑니다.",
      "C1 이 빈 버퍼에서 q.remove 를 불러 NoSuchElementException 으로 끝납니다. while 이었다면 q.isEmpty 를 다시 보고 다시 wait 했을 것입니다.",
    ],
  },
  en: {
    ordered: [
      "The buffer has two slots and is empty. Semaphore empty counts free slots and starts at 2, full counts filled slots and starts at 0, and mutex starts at 1. Producer P and consumer C keep putting and taking.",
      "C calls full.acquire() first. No slot is filled, so full has 0 permits, and C stops in WAITING and queues on full.",
      "P calls empty.acquire() and reserves a free slot. empty goes from 2 to 1.",
      "P calls mutex.acquire() to have the buffer to itself. mutex becomes 0.",
      "P puts 1. The mutex covers only this line, which changes the buffer.",
      "P releases the mutex.",
      "P calls full.release() to say one more slot is filled. The waiting C receives that permit and wakes up, so full stays 0.",
      "P calls empty.acquire() for the next value. It takes the last free-slot permit, and empty becomes 0.",
      "P takes the mutex again.",
      "C calls mutex.acquire() to take a value, but P holds it, so C waits in WAITING. They block each other only for the short time the buffer is being changed.",
      "P puts 2, and the buffer is full.",
      "P releases the mutex, and the waiting C receives that permit.",
      "P calls full.release(). No consumer is waiting, so full becomes 1.",
      "P calls empty.acquire() for a third value, but there are no free-slot permits. P stops in WAITING without holding the mutex.",
      "C takes 1. The buffer is FIFO, so the value put first comes out first.",
      "C releases the mutex.",
      "C calls empty.release() to say a slot is free, and the waiting P wakes up. Nobody went to sleep holding the mutex, so every block clears soon.",
    ],
    mutexFirst: [
      "The same buffer, changed to take the mutex first. The buffer is empty with empty 2, full 0, mutex 1. This time consumer C runs first.",
      "C calls mutex.acquire() and has the buffer to itself.",
      "C calls full.acquire(), but no slot is filled, so it stops in WAITING. It went to sleep holding the mutex.",
      "P calls mutex.acquire() to put a value, but C holds it, so P stops too. C waits for P's full.release(), and P waits for C's mutex.release(): a cycle.",
      "A thread dump a second later does not print Found one Java-level deadlock. A semaphore has no owner, so the dump does not know who took the mutex permit.",
    ],
    ifWait: [
      "Now a buffer built with synchronized, wait() and notifyAll(). Consumers C1 and C2 check whether the buffer is empty once, with if, and then wait. Producer P checks with while.",
      "C1 enters synchronized and gets the monitor of q.",
      "C1 checks q.isEmpty(). The buffer is empty, so it goes to wait().",
      "C1 calls q.wait(). It releases the monitor, joins the wait set, and becomes WAITING.",
      "P gets the monitor. It can come in because C1 released the monitor in wait().",
      "C2 also comes to take a value, but P owns the monitor, so C2 waits at the entrance in BLOCKED.",
      "P checks whether the buffer is full. No slot is filled, so it goes on to put.",
      "P puts 1 into the buffer.",
      "P calls notifyAll(). C1 leaves the wait set, but P still holds the monitor, so C1 cannot run yet and becomes BLOCKED.",
      "P leaves the synchronized block and ends. Which thread gets the monitor next is not specified; here C2, which arrived first, gets it.",
      "C2 checks q.isEmpty(). The buffer holds 1, so it does not wait.",
      "C2 takes 1. The buffer is empty again.",
      "C2 calls notifyAll(), but the wait set is empty, so nothing happens.",
      "C2 leaves and ends, and C1 gets the monitor back and returns from wait(). Because it is an if, it does not check the buffer again and goes to the next line.",
      "C1 calls q.remove() on the empty buffer and ends with NoSuchElementException. With while, it would have checked q.isEmpty() again and gone back to wait().",
    ],
  },
};

export function bufferFrames(scenario: BufferScenario, locale: Locale): Frame<BufferState>[] {
  const m: Machine = {
    scenario,
    t: 0,
    items: [],
    nextItem: 1,
    threads: new Map(
      THREADS[scenario].map((n): [ThreadName, MThread] => [
        n,
        {
          name: n,
          pc: 0,
          state: "RUNNABLE",
          holds: [],
          waitsOn: null,
          ran: null,
          item: null,
          error: null,
          resume: null,
        },
      ]),
    ),
    permits: { ...SEM_START },
    semWaiters: { empty: [], full: [], mutex: [] },
    owner: null,
    entry: [],
    waitSet: [],
    dumped: false,
  };
  const captions = CAPTIONS[locale][scenario];
  const frames: Frame<BufferState>[] = [];
  let prev = snapshot(m, null);
  frames.push({ state: prev, caption: captions[0] });
  SCHEDULE[scenario].forEach((mv, i) => {
    for (const t of m.threads.values()) t.ran = null;
    if (mv.kind === "run") {
      m.t += 1;
      step(m, mv.who);
    } else {
      // 스레드 덤프: 상태를 찍을 뿐 아무도 깨우지 않는다. 세마포어에는 주인이 없어 교착 상태 검사도 보고하지 않는다
      m.t = mv.t;
      m.dumped = true;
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
export function stateLine(s: BufferState): string {
  const parts = [`t ${s.t}ms`, `q [${s.items.join(",")}]`];
  if (s.sems.length) parts.push(s.sems.map((x) => `${x.name} ${x.permits}`).join(" "));
  if (s.monitor) {
    const list = (xs: readonly string[]) => xs.join(",") || "-";
    parts.push(
      `monitor ${s.monitor.owner ?? "-"} entry ${list(s.monitor.entry)} waitset ${list(s.monitor.waitSet)}`,
    );
  }
  for (const x of s.threads) {
    let line = `${x.name} ${x.state}`;
    if (x.holds.length) line += ` holds ${x.holds.join(",")}`;
    if (x.waitsOn === "waitset") line += " in waitset";
    else if (x.waitsOn) line += ` wants ${x.waitsOn}`;
    if (x.error) line += ` ${x.error}`;
    parts.push(line);
  }
  if (s.stuck) parts.push("all waiting");
  if (s.dumped) parts.push("no deadlock found");
  return parts.join("; ");
}
