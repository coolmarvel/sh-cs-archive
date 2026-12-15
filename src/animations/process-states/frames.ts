// 프로세스 상태 전이: CPU 하나에서 프로세스 몇 개를 실제로 스케줄링하며 상태가 바뀔 때마다 Frame 을 남긴다.
// 모델(docs/domain-contract.md OS-001): New, Ready, Running, Waiting, Terminated 다섯 상태.
// 스케줄러는 준비 큐(FIFO). 시간 할당(quantum)이 있으면 라운드 로빈, 없으면 입출력이나 종료 때까지 계속 실행.
// 자바로 치면 이 파일은 시뮬레이터 클래스 하나이고, 프레임 배열은 실행 로그(List<Snapshot>)다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ProcState = "new" | "ready" | "running" | "waiting" | "terminated";
export type Reason = "admit" | "dispatch" | "timeout" | "io-request" | "io-done" | "exit";

export const STATE_NAMES: Record<ProcState, string> = {
  new: "New",
  ready: "Ready",
  running: "Running",
  waiting: "Waiting",
  terminated: "Terminated",
};

export interface ProcSpec {
  name: string;
  /** CPU, 입출력, CPU, ... 순서의 시간. 짝수 자리(0, 2, ..)가 CPU, 홀수 자리가 입출력. CPU 로 시작하고 끝난다 */
  bursts: readonly number[];
}

export interface Scenario {
  procs: readonly ProcSpec[];
  /** 시간 할당. null 이면 선점 없음 */
  quantum: number | null;
}

export interface Transition {
  proc: string;
  from: ProcState;
  to: ProcState;
  reason: Reason;
}

export interface ProcessStatesState {
  time: number;
  procs: readonly { name: string; state: ProcState }[];
  readyQueue: readonly string[];
  running: string | null;
  transition: Transition | null;
}

export const PROCESS_PRESETS: readonly { id: string; scenario: Scenario }[] = [
  {
    id: "io",
    scenario: {
      procs: [
        { name: "P1", bursts: [3, 2, 1] },
        { name: "P2", bursts: [3] },
      ],
      quantum: null,
    },
  },
  {
    id: "timeout",
    scenario: {
      procs: [
        { name: "P1", bursts: [5] },
        { name: "P2", bursts: [3] },
      ],
      quantum: 2,
    },
  },
  {
    id: "mixed",
    scenario: {
      procs: [
        { name: "P1", bursts: [1, 1, 2] },
        { name: "P2", bursts: [4] },
      ],
      quantum: 2,
    },
  },
];

const CAPTIONS = {
  ko: {
    start: (names: string) =>
      `${names} 생성: 모두 New 상태. 아직 준비 큐에 들어가지 않아 CPU 를 받을 수 없다`,
    admit: (t: number, p: string, q: string) => `t=${t}  ${p} 승인: New -> Ready. 준비 큐 [${q}]`,
    dispatch: (t: number, p: string) =>
      `t=${t}  ${p} 디스패치: Ready -> Running. 스케줄러가 준비 큐 맨 앞을 골랐다`,
    timeout: (t: number, p: string, quantum: number) =>
      `t=${t}  타이머 인터럽트, ${p} 시간 할당(${quantum}) 만료: Running -> Ready, 준비 큐 맨 뒤로`,
    ioRequest: (t: number, p: string, d: number) =>
      `t=${t}  ${p} 입출력 요청: Running -> Waiting. 입출력에 ${d} 만큼 걸리고 그동안 CPU 를 내놓는다`,
    ioDone: (t: number, p: string, busy: boolean) =>
      `t=${t}  ${p} 입출력 완료: Waiting -> Ready. ` +
      (busy
        ? "CPU 가 바빠 바로 Running 으로 가지 않고 준비 큐에서 차례를 기다린다"
        : "CPU 가 비어 있어도 먼저 Ready 로 가고, 다음 단계에서 디스패치된다"),
    exit: (t: number, p: string) => `t=${t}  ${p} 종료: Running -> Terminated`,
  },
  en: {
    start: (names: string) =>
      `${names} created: all New. They are not in the ready queue yet, so they cannot get the CPU`,
    admit: (t: number, p: string, q: string) =>
      `t=${t}  ${p} admitted: New -> Ready. Ready queue [${q}]`,
    dispatch: (t: number, p: string) =>
      `t=${t}  ${p} dispatched: Ready -> Running. The scheduler picked the head of the ready queue`,
    timeout: (t: number, p: string, quantum: number) =>
      `t=${t}  Timer interrupt, ${p} used its time slice (${quantum}): Running -> Ready, back of the queue`,
    ioRequest: (t: number, p: string, d: number) =>
      `t=${t}  ${p} requests I/O: Running -> Waiting. The I/O takes ${d} and the CPU is given up meanwhile`,
    ioDone: (t: number, p: string, busy: boolean) =>
      `t=${t}  ${p} I/O done: Waiting -> Ready. ` +
      (busy
        ? "The CPU is busy, so it waits its turn in the ready queue instead of going straight to Running"
        : "Even with an idle CPU it goes to Ready first and is dispatched in the next step"),
    exit: (t: number, p: string) => `t=${t}  ${p} finishes: Running -> Terminated`,
  },
} satisfies Record<Locale, unknown>;

interface Proc {
  name: string;
  state: ProcState;
  bursts: readonly number[];
  /** 지금 버스트 위치 */
  idx: number;
  /** 지금 CPU 버스트의 남은 시간 */
  remaining: number;
  /** 입출력이 끝나는 시각 */
  ioUntil: number;
  /** 이번 디스패치에서 쓴 시간 (시간 할당 비교용) */
  sliceUsed: number;
}

export function processStatesFrames(
  scenario: Scenario,
  locale: Locale = "ko",
): Frame<ProcessStatesState>[] {
  const t = CAPTIONS[locale];
  const procs: Proc[] = scenario.procs.map((p) => ({
    name: p.name,
    state: "new",
    bursts: p.bursts,
    idx: 0,
    remaining: p.bursts[0] ?? 0,
    ioUntil: 0,
    sliceUsed: 0,
  }));
  const queue: Proc[] = [];
  let running: Proc | null = null;
  let time = 0;
  const frames: Frame<ProcessStatesState>[] = [];

  const snapshot = (transition: Transition | null): ProcessStatesState => ({
    time,
    procs: procs.map((p) => ({ name: p.name, state: p.state })),
    readyQueue: queue.map((p) => p.name),
    running: running?.name ?? null,
    transition,
  });

  const move = (p: Proc, to: ProcState, reason: Reason, caption: string) => {
    const transition: Transition = { proc: p.name, from: p.state, to, reason };
    p.state = to;
    frames.push({ state: snapshot(transition), caption });
  };

  frames.push({ state: snapshot(null), caption: t.start(procs.map((p) => p.name).join(", ")) });
  if (procs.length === 0) return frames;

  for (const p of procs) {
    queue.push(p);
    move(p, "ready", "admit", t.admit(time, p.name, queue.map((q) => q.name).join(", ")));
  }

  for (let guard = 0; guard < 1000; guard++) {
    if (!running && queue.length > 0) {
      const next = queue.shift()!;
      running = next;
      next.sliceUsed = 0;
      move(next, "running", "dispatch", t.dispatch(time, next.name));
    }
    if (procs.every((p) => p.state === "terminated")) break;

    // 다음 사건 시각: 실행 중 버스트 끝, 시간 할당 만료, 입출력 완료 중 가장 이른 것
    const candidates: number[] = [];
    if (running) {
      const sliceLeft = scenario.quantum === null ? Infinity : scenario.quantum - running.sliceUsed;
      candidates.push(time + Math.min(running.remaining, sliceLeft));
    }
    for (const p of procs) if (p.state === "waiting") candidates.push(p.ioUntil);
    if (candidates.length === 0) break;
    const next = Math.min(...candidates);
    if (running) {
      running.remaining -= next - time;
      running.sliceUsed += next - time;
    }
    time = next;

    // 1) 입출력 완료가 먼저 준비 큐에 들어간다 (같은 시각의 시간 할당 만료보다 앞)
    for (const p of procs) {
      if (p.state !== "waiting" || p.ioUntil !== time) continue;
      p.idx += 1;
      p.remaining = p.bursts[p.idx];
      queue.push(p);
      move(p, "ready", "io-done", t.ioDone(time, p.name, running !== null));
    }

    // 2) 실행 중인 프로세스의 사건
    const cur: Proc | null = running;
    if (!cur) continue;
    if (cur.remaining === 0) {
      running = null;
      if (cur.idx >= cur.bursts.length - 1) {
        move(cur, "terminated", "exit", t.exit(time, cur.name));
      } else {
        cur.idx += 1;
        const io = cur.bursts[cur.idx];
        cur.ioUntil = time + io;
        move(cur, "waiting", "io-request", t.ioRequest(time, cur.name, io));
      }
    } else if (scenario.quantum !== null && cur.sliceUsed >= scenario.quantum) {
      if (queue.length === 0) {
        // 기다리는 프로세스가 없으면 선점하지 않고 새 시간 할당으로 계속 실행한다
        cur.sliceUsed = 0;
        continue;
      }
      running = null;
      queue.push(cur);
      move(cur, "ready", "timeout", t.timeout(time, cur.name, scenario.quantum));
    }
  }
  return frames;
}

/** 시나리오를 한 줄로: "P1: CPU 3, I/O 2, CPU 1 / P2: CPU 3" */
export function describeScenario(scenario: Scenario): string {
  return scenario.procs
    .map(
      (p) =>
        `${p.name}: ` + p.bursts.map((b, i) => `${i % 2 === 0 ? "CPU" : "I/O"} ${b}`).join(", "),
    )
    .join(" / ");
}
