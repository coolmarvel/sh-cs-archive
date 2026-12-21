// CPU 스케줄링 묶음이 함께 쓰는 엔진 (OS-018). CPU 하나를 한 단위 시간씩 돌리며 정책이 고르는 차례를 실제로 계산한다.
// 경계 t 에서 일어나는 일의 차례: t 에 CPU 토막을 마친 작업을 끝내거나 입출력으로 보내고, 입출력을 마친 작업과
// 새로 온 작업을 준비 큐 끝에 넣고(작업 차례대로), 정책이 고르고(필요하면 밀어내고), t 에서 t + 1 까지 한 단위를 돌린다.
// 같은 값이면 짧은 쪽, 그다음 먼저 온 쪽, 그다음 앞 이름. SRTF 는 남은 시간이 같으면 돌던 쪽이 계속한다.
// RR 은 같은 시각에 온 작업이 퀀텀을 다 쓴 작업보다 앞에 서고, 기다리는 작업이 없으면 퀀텀을 새로 받아 계속한다(선점 아님).
// 우선순위는 작은 수가 높다. 에이징을 켜면 준비 큐에서 정해진 시간을 기다릴 때마다 수가 1 줄어든다(0 아래로는 안 감).
// 자바로 치면 simulate() 는 정책마다 다른 pickNext() 를 가진 상태 머신이고, 경계마다 찍은 불변 스냅숏의 List 를 돌려준다.

export interface Job {
  name: string;
  arrival: number;
  /** CPU 와 입출력 토막을 번갈아 적는다. 짝수 칸이 CPU, 홀수 칸이 입출력. 하나뿐이면 CPU 토막 하나 */
  bursts: readonly number[];
  /** 우선순위. 작은 수가 높다 */
  priority?: number;
}

export type Policy = "fcfs" | "sjf" | "srtf" | "rr" | "priority";

/** 묶음이 함께 쓰는 예제 넷: 도착 0, 1, 2, 3 에 버스트 6, 3, 1, 2 */
export const FOUR: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [6] },
  { name: "B", arrival: 1, bursts: [3] },
  { name: "C", arrival: 2, bursts: [1] },
  { name: "D", arrival: 3, bursts: [2] },
];

/** 소수 둘째 자리까지, 끝의 0 은 뺀다 (4.75, 2.5, 4) */
export const fmt = (n: number) => String(Math.round(n * 100) / 100);

/** 숫자를 한자어로 읽을 때 끝 글자에 받침이 있나 (영, 일, 삼, 육, 칠, 팔, 십, 백, 천) */
export function hasFinal(n: number): boolean {
  const s = fmt(n);
  const d = Number(s.at(-1));
  if (s.includes(".")) return [0, 1, 3, 6, 7, 8].includes(d);
  if (n === 0 || d === 0) return true;
  return [1, 3, 6, 7, 8].includes(d);
}

/** 숫자 뒤에 알맞은 조사를 붙인다: josa(7, "을", "를") = "7 을" */
export const josa = (n: number, withFinal: string, without: string) =>
  `${fmt(n)} ${hasFinal(n) ? withFinal : without}`;

/** 으로/로: 받침이 없거나 ㄹ 받침(일, 칠, 팔)이면 로 */
export const ro = (n: number) => {
  const s = fmt(n);
  const d = Number(s.at(-1));
  const rieul = [1, 7, 8].includes(d);
  return `${s} ${hasFinal(n) && !rieul ? "으로" : "로"}`;
};

export interface RunOptions {
  /** RR 의 퀀텀 */
  quantum?: number;
  /** priority: 더 높은 작업이 오면 밀어낸다 */
  preempt?: boolean;
  /** 에이징: 준비 큐에서 이만큼 기다릴 때마다 우선순위 수를 1 줄인다 */
  agingEvery?: number;
}

/** 간트 차트의 한 토막. job 이 null 이면 CPU 가 논다 */
export interface Segment {
  job: number | null;
  start: number;
  end: number;
}

/** 경계 t 의 모습. running 은 t 에서 t + 1 까지 도는 작업 */
export interface Moment {
  t: number;
  running: number | null;
  /** 고른 뒤의 준비 큐 (줄 선 차례) */
  queue: number[];
  /** 입출력 중인 작업 */
  io: number[];
  arrived: number[];
  /** t 에 CPU 토막을 마치고 입출력으로 간 작업 */
  toIo: number[];
  /** t 에 입출력을 마치고 준비 큐로 돌아온 작업 */
  ioDone: number[];
  preempted: number | null;
  /** t 에 끝난 작업 */
  finished: number[];
  /** RR: 퀀텀을 다 썼지만 기다리는 작업이 없어 새 퀀텀으로 계속 */
  renewed: boolean;
  /** 작업마다 지금 CPU 토막의 남은 양 (끝났으면 0) */
  remaining: number[];
  /** 작업마다 지금까지 준비 큐에서 기다린 시간 */
  waited: number[];
  /** 작업마다 지금 우선순위 (에이징이 바꾼다) */
  prio: number[];
  firstRun: (number | null)[];
  finish: (number | null)[];
  /** t 까지 지난 토막 */
  gantt: Segment[];
  preemptions: number;
}

export interface Averages {
  waiting: number;
  turnaround: number;
  response: number;
}

const cpuTotal = (j: Job) => j.bursts.filter((_, k) => k % 2 === 0).reduce((a, b) => a + b, 0);

/** 정책을 돌려 경계마다 모습을 찍는다. 마지막 경계는 모든 작업이 끝난 시각 */
export function simulate(policy: Policy, jobs: readonly Job[], opts: RunOptions = {}): Moment[] {
  const n = jobs.length;
  const quantum = opts.quantum ?? 2;
  const phase = jobs.map(() => 0); // 지금 몇째 토막인가
  const left = jobs.map((j) => j.bursts[0]); // 지금 토막의 남은 양
  const ioUntil: (number | null)[] = jobs.map(() => null);
  const waited = jobs.map(() => 0);
  const ageClock = jobs.map(() => 0);
  const prio = jobs.map((j) => j.priority ?? 0);
  const firstRun: (number | null)[] = jobs.map(() => null);
  const finish: (number | null)[] = jobs.map(() => null);
  const gantt: Segment[] = [];
  let queue: number[] = [];
  let running: number | null = null;
  let used = 0;
  let preemptions = 0;
  let done = 0;
  const out: Moment[] = [];

  const better = (a: number, b: number, key: (i: number) => number) =>
    key(a) - key(b) || jobs[a].arrival - jobs[b].arrival || a - b;
  const best = (list: number[], key: (i: number) => number) =>
    [...list].sort((a, b) => better(a, b, key))[0];

  for (let t = 0; ; t++) {
    if (t > 10000) throw new Error("simulate: 끝나지 않는다");
    const finished: number[] = [];
    const toIo: number[] = [];
    // 1. 돌던 작업이 토막을 마쳤나
    if (running !== null && left[running] === 0) {
      const r = running;
      if (phase[r] + 1 >= jobs[r].bursts.length) {
        finish[r] = t;
        finished.push(r);
        done++;
      } else {
        phase[r]++;
        ioUntil[r] = t + jobs[r].bursts[phase[r]];
        toIo.push(r);
      }
      running = null;
      used = 0;
    }
    // 2. 입출력을 마친 작업과 새로 온 작업 (작업 차례대로)
    const ioDone: number[] = [];
    const arrived: number[] = [];
    for (let i = 0; i < n; i++) {
      if (ioUntil[i] === t) {
        ioUntil[i] = null;
        phase[i]++;
        left[i] = jobs[i].bursts[phase[i]];
        ioDone.push(i);
        queue.push(i);
      }
      if (jobs[i].arrival === t) {
        arrived.push(i);
        queue.push(i);
      }
    }
    if (done === n) {
      out.push(snapshot(t, null, false, null, arrived, toIo, ioDone, finished));
      break;
    }
    // 3. 밀어내기
    let preempted: number | null = null;
    let renewed = false;
    if (running !== null && queue.length > 0) {
      if (policy === "srtf") {
        const b = best(queue, (i) => left[i]);
        if (left[b] < left[running]) preempted = running;
      } else if (policy === "priority" && opts.preempt) {
        const b = best(queue, (i) => prio[i]);
        if (prio[b] < prio[running]) preempted = running;
      }
    }
    if (policy === "rr" && running !== null && used === quantum) {
      if (queue.length > 0) preempted = running;
      else renewed = true;
      used = 0;
    }
    if (preempted !== null) {
      queue.push(preempted);
      running = null;
      preemptions++;
    }
    // 4. 고르기
    if (running === null && queue.length > 0) {
      const pick: number =
        policy === "fcfs" || policy === "rr"
          ? queue[0]
          : policy === "sjf"
            ? best(queue, (i) => left[i])
            : policy === "srtf"
              ? best(queue, (i) => left[i])
              : best(queue, (i) => prio[i]);
      queue = queue.filter((i) => i !== pick);
      running = pick;
      used = 0;
      if (firstRun[pick] === null) firstRun[pick] = t;
    }
    out.push(snapshot(t, running, renewed, preempted, arrived, toIo, ioDone, finished));
    // 5. t 에서 t + 1 까지 돌리기
    if (running !== null) {
      left[running]--;
      used++;
    }
    const last = gantt.at(-1);
    if (last && last.job === running && last.end === t) last.end++;
    else gantt.push({ job: running, start: t, end: t + 1 });
    for (const i of queue) {
      waited[i]++;
      if (opts.agingEvery) {
        ageClock[i]++;
        if (ageClock[i] === opts.agingEvery) {
          ageClock[i] = 0;
          if (prio[i] > 0) prio[i]--;
        }
      }
    }
  }
  return out;

  function snapshot(
    t: number,
    run: number | null,
    renewed: boolean,
    preempted: number | null,
    arrived: number[],
    toIo: number[],
    ioDone: number[],
    finished: number[],
  ): Moment {
    return {
      t,
      running: run,
      queue: [...queue],
      io: jobs.map((_, i) => i).filter((i) => ioUntil[i] !== null),
      arrived,
      toIo,
      ioDone,
      preempted,
      finished,
      renewed,
      remaining: jobs.map((_, i) => (finish[i] !== null ? 0 : left[i])),
      waited: [...waited],
      prio: [...prio],
      firstRun: [...firstRun],
      finish: [...finish],
      gantt: gantt.map((s) => ({ ...s })),
      preemptions,
    };
  }
}

export function averages(jobs: readonly Job[], end: Moment): Averages {
  const n = jobs.length;
  const sum = (f: (i: number) => number) => jobs.reduce((a, _, i) => a + f(i), 0);
  return {
    waiting: sum((i) => end.waited[i]) / n,
    turnaround: sum((i) => end.finish[i]! - jobs[i].arrival) / n,
    response: sum((i) => end.firstRun[i]! - jobs[i].arrival) / n,
  };
}

/** 무언가 일어난 경계만 (도착, 고름, 밀어냄, 끝, 입출력 오감, 에이징으로 바뀐 우선순위). 첫 경계와 끝 경계는 늘 넣는다 */
export function eventful(ms: readonly Moment[]): Moment[] {
  return ms.filter((m, k) => {
    if (k === 0 || k === ms.length - 1) return true;
    const prev = ms[k - 1];
    return (
      m.arrived.length > 0 ||
      m.finished.length > 0 ||
      m.toIo.length > 0 ||
      m.ioDone.length > 0 ||
      m.preempted !== null ||
      m.renewed ||
      m.running !== prev.running ||
      m.prio.some((x, i) => x !== prev.prio[i])
    );
  });
}

export { cpuTotal };

/** 장면이 그리는 한 단계 (말 없는 값만. 두 언어가 같다) */
export interface Picture {
  t: number;
  /** 간트 칸 수 */
  horizon: number;
  jobs: { name: string; arrival: number; burst: number; prio: number }[];
  gantt: Segment[];
  running: number | null;
  queue: number[];
  io: number[];
  /** 끝난 차례 */
  done: number[];
  /** 와 있는 작업 (도착 시각 <= t) */
  present: number[];
  remaining: number[];
  waited: number[];
  prio: number[];
  firstRun: (number | null)[];
  finish: (number | null)[];
  /** 이번 단계에 일어난 일 */
  arrived: number[];
  preempted: number | null;
  finished: number[];
  toIo: number[];
  ioDone: number[];
  /** 지금까지 선점한 횟수 */
  preemptions: number;
  /** 이 시나리오에 입출력 토막이 있나 (있으면 입출력 자리를 그린다) */
  withIo: boolean;
  /** 끝 단계의 평균. 그 전에는 null */
  avg: Averages | null;
}

export function picture(
  jobs: readonly Job[],
  m: Moment,
  horizon: number,
  withAvg = false,
): Picture {
  const done = jobs
    .map((_, i) => i)
    .filter((i) => m.finish[i] !== null)
    .sort((a, b) => m.finish[a]! - m.finish[b]! || a - b);
  return {
    t: m.t,
    horizon,
    jobs: jobs.map((j) => ({
      name: j.name,
      arrival: j.arrival,
      burst: cpuTotal(j),
      prio: j.priority ?? 0,
    })),
    gantt: m.gantt.map((s) => ({ ...s })),
    running: m.running,
    queue: [...m.queue],
    io: [...m.io],
    done,
    present: jobs.map((_, i) => i).filter((i) => jobs[i].arrival <= m.t),
    remaining: [...m.remaining],
    waited: [...m.waited],
    prio: [...m.prio],
    firstRun: [...m.firstRun],
    finish: [...m.finish],
    arrived: [...m.arrived],
    preempted: m.preempted,
    finished: [...m.finished],
    toIo: [...m.toIo],
    ioDone: [...m.ioDone],
    preemptions: m.preemptions,
    withIo: jobs.some((j) => j.bursts.length > 1),
    avg: withAvg ? averages(jobs, m) : null,
  };
}

/** 정책을 돌려 사건이 있는 시각마다 그림을 찍고, 끝에 평균을 보이는 그림을 하나 더한다 */
export function pictures(
  policy: Policy,
  jobs: readonly Job[],
  horizon: number,
  opts: RunOptions = {},
): Picture[] {
  const ms = eventful(simulate(policy, jobs, opts));
  const pics = ms.map((m) => picture(jobs, m, horizon));
  pics.push(picture(jobs, ms.at(-1)!, horizon, true));
  return pics;
}

/** 장면을 말로 옮긴 글: 시각, CPU, 큐, 끝난 작업, 작업마다 대기 */
export function describePicture(p: Picture): string {
  const n = (i: number) => p.jobs[i].name;
  const list = (xs: number[]) => (xs.length ? xs.map(n).join(",") : "-");
  const rows = p.jobs.map(
    (j, i) => `${j.name} wait ${p.waited[i]}${p.finish[i] !== null ? ` end ${p.finish[i]}` : ""}`,
  );
  const avg = p.avg
    ? ` | avg wait ${p.avg.waiting} turnaround ${p.avg.turnaround} response ${p.avg.response}`
    : "";
  return `t ${p.t} | cpu ${p.running === null ? "-" : n(p.running)} | queue ${list(p.queue)} | io ${list(p.io)} | done ${list(p.done)} | ${rows.join(", ")} | preempted ${p.preemptions}${avg}`;
}
