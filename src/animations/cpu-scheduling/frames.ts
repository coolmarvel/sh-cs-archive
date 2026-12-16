// CPU 스케줄링 장면의 엔진 (OS-018). 프로세스 넷(A, B, C, D)을 한 단위 시간씩 돌리며 FCFS, SJF(비선점), SRTF, RR(퀀텀 2)이
// 고르는 순서를 실제로 계산한다. 단계는 시작 하나, 시간 단위마다 하나, 끝 하나다. 시각 t 의 단계는 t 에서 t + 1 까지의 일이다:
// t 에 도착한 프로세스를 준비 큐 끝에 넣고, 정책이 실행할 프로세스를 고르고(필요하면 밀어내고), 한 단위를 실행한 뒤,
// 준비 큐에 남은 프로세스의 대기 시간을 1 늘리고, 다 쓴 프로세스를 끝낸다.
// 같은 값이면 먼저 온 프로세스(도착 시각, 그다음 이름 순서)를 고른다. SRTF 는 남은 시간이 같으면 실행 중인 쪽이 계속한다.
// RR 은 같은 시각에 새로 온 프로세스가 퀀텀을 다 쓴 프로세스보다 앞에 선다.
// 자바로 치면 simulate() 는 정책마다 다른 pickNext() 를 가진 상태 머신이고, frames 는 단계마다 찍은 불변 스냅숏의 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["fcfs", "sjf", "srtf", "rr"] as const;
export type Policy = (typeof SCENARIOS)[number];

export const QUANTUM = 2;

export interface Proc {
  name: string;
  arrival: number;
  burst: number;
}

/** 네 정책이 함께 쓰는 프로세스 넷. 긴 A 가 먼저 오고 짧은 B, C, D 가 한 단위씩 늦게 온다 */
export const PROCS: readonly Proc[] = [
  { name: "A", arrival: 0, burst: 6 },
  { name: "B", arrival: 1, burst: 3 },
  { name: "C", arrival: 2, burst: 1 },
  { name: "D", arrival: 3, burst: 2 },
];

export const SCENARIO_LABELS: Record<Locale, Record<Policy, string>> = {
  ko: { fcfs: "FCFS", sjf: "SJF", srtf: "SRTF", rr: "RR 퀀텀 2" },
  en: { fcfs: "FCFS", sjf: "SJF", srtf: "SRTF", rr: "RR, quantum 2" },
};

/** 간트 차트의 한 토막. proc 이 null 이면 CPU 가 논다 */
export interface Segment {
  proc: number | null;
  start: number;
  end: number;
}

export type Mark = "arrived" | "preempted" | "done";

export interface Row {
  remaining: number;
  waited: number;
  /** 처음 CPU 를 받은 시각 */
  firstRun: number | null;
  /** 끝난 시각 */
  finish: number | null;
  /** 이 단계에 이 프로세스에 일어난 일 */
  marks: Mark[];
}

export interface Averages {
  waiting: number;
  turnaround: number;
  response: number;
}

export interface SchedState {
  policy: Policy;
  procs: Proc[];
  /** RR 의 퀀텀. 다른 정책은 null */
  quantum: number | null;
  stage: "idle" | "tick" | "done";
  /** 이 단계 구간의 시작 시각. 시작 단계는 0, 끝 단계는 모두 끝난 시각 */
  time: number;
  /** 이 단계 동안 CPU 를 쓴 프로세스 */
  running: number | null;
  /** 이 단계 동안 준비 큐에서 기다린 프로세스 (줄 선 차례) */
  queue: number[];
  /** RR: 실행 중인 프로세스가 이번 퀀텀에서 쓴 단위 수 (이 단계 포함) */
  quantumUsed: number;
  /** RR: 퀀텀을 다 썼지만 기다리는 프로세스가 없어 새 퀀텀으로 계속했으면 true */
  renewed: boolean;
  gantt: Segment[];
  rows: Row[];
  preemptions: number;
  arrived: number[];
  preempted: number | null;
  finished: number | null;
  /** 끝 단계의 평균. 그 전에는 null */
  avg: Averages | null;
  /** 이 단계에 바뀐 것: seg<k>, row<i>.remaining, row<i>.waited, row<i>.finish, preemptions, avg */
  changed: string[];
}

const clone = <T>(v: T): T => structuredClone(v);

export function averages(procs: readonly Proc[], rows: readonly Row[]): Averages {
  const n = procs.length;
  const sum = (f: (i: number) => number) => procs.reduce((a, _, i) => a + f(i), 0);
  return {
    waiting: sum((i) => rows[i].waited) / n,
    turnaround: sum((i) => rows[i].finish! - procs[i].arrival) / n,
    response: sum((i) => rows[i].firstRun! - procs[i].arrival) / n,
  };
}

/** 정책을 한 단위씩 돌려 단계마다 상태를 찍는다 (설명 문구 없음) */
export function simulate(
  policy: Policy,
  procs: readonly Proc[] = PROCS,
  quantum: number = QUANTUM,
): SchedState[] {
  const n = procs.length;
  const rows: Row[] = procs.map((p) => ({
    remaining: p.burst,
    waited: 0,
    firstRun: null,
    finish: null,
    marks: [],
  }));
  const base = {
    policy,
    procs: procs.map((p) => ({ ...p })),
    quantum: policy === "rr" ? quantum : null,
  };
  const out: SchedState[] = [
    {
      ...base,
      stage: "idle",
      time: 0,
      running: null,
      queue: [],
      quantumUsed: 0,
      renewed: false,
      gantt: [],
      rows: clone(rows),
      preemptions: 0,
      arrived: [],
      preempted: null,
      finished: null,
      avg: null,
      changed: [],
    },
  ];
  // 짧은 쪽 먼저, 같으면 먼저 온 쪽, 그래도 같으면 앞 이름
  const shortest = (list: number[], key: (i: number) => number) =>
    [...list].sort((a, b) => key(a) - key(b) || procs[a].arrival - procs[b].arrival || a - b)[0];
  let running: number | null = null;
  let queue: number[] = [];
  let used = 0;
  let preemptions = 0;
  let done = 0;
  const gantt: Segment[] = [];
  for (let t = 0; done < n; t++) {
    if (t > 100000) throw new Error("simulate: 끝나지 않는다");
    for (const r of rows) r.marks = [];
    const changed: string[] = [];
    const arrived: number[] = [];
    procs.forEach((p, i) => {
      if (p.arrival === t) arrived.push(i);
    });
    for (const i of arrived) {
      queue.push(i);
      rows[i].marks.push("arrived");
    }
    let preempted: number | null = null;
    let renewed = false;
    if (policy === "srtf" && running !== null && queue.length > 0) {
      const best = shortest(queue, (i) => rows[i].remaining);
      if (rows[best].remaining < rows[running].remaining) {
        preempted = running;
        queue.push(running);
        running = null;
      }
    }
    if (policy === "rr" && running !== null && used === quantum) {
      if (queue.length > 0) {
        preempted = running;
        queue.push(running);
        running = null;
      } else renewed = true;
      used = 0;
    }
    if (running === null && queue.length > 0) {
      const pick =
        policy === "fcfs" || policy === "rr"
          ? queue[0]
          : policy === "sjf"
            ? shortest(queue, (i) => procs[i].burst)
            : shortest(queue, (i) => rows[i].remaining);
      queue = queue.filter((i) => i !== pick);
      running = pick;
      used = 0;
    }
    if (preempted !== null) {
      rows[preempted].marks.push("preempted");
      preemptions++;
      changed.push("preemptions");
    }
    if (running !== null) {
      const r = rows[running];
      if (r.firstRun === null) r.firstRun = t;
      r.remaining--;
      used++;
      changed.push(`row${running}.remaining`);
    }
    const last = gantt.at(-1);
    if (last && last.proc === running && last.end === t) last.end++;
    else gantt.push({ proc: running, start: t, end: t + 1 });
    changed.push(`seg${gantt.length - 1}`);
    for (const i of queue) {
      rows[i].waited++;
      changed.push(`row${i}.waited`);
    }
    let finished: number | null = null;
    if (running !== null && rows[running].remaining === 0) {
      finished = running;
      rows[running].finish = t + 1;
      rows[running].marks.push("done");
      done++;
      changed.push(`row${running}.finish`);
    }
    out.push({
      ...base,
      stage: "tick",
      time: t,
      running,
      queue: [...queue],
      quantumUsed: policy === "rr" && running !== null ? used : 0,
      renewed,
      gantt: clone(gantt),
      rows: clone(rows),
      preemptions,
      arrived,
      preempted,
      finished,
      avg: null,
      changed,
    });
    if (finished !== null) {
      running = null;
      used = 0;
    }
  }
  for (const r of rows) r.marks = [];
  out.push({
    ...base,
    stage: "done",
    time: gantt.at(-1)!.end,
    running: null,
    queue: [],
    quantumUsed: 0,
    renewed: false,
    gantt: clone(gantt),
    rows: clone(rows),
    preemptions,
    arrived: [],
    preempted: null,
    finished: null,
    avg: averages(procs, rows),
    changed: ["avg"],
  });
  return out;
}

/** 숫자를 한국어로 읽을 때 받침이 있으면 첫째 조사, 없으면 둘째 조사 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔, 10 십은 받침) */
export function josa(n: number, withFinal: string, without: string): string {
  const d = Math.abs(Math.trunc(n)) % 10;
  const final = d === 0 || [1, 3, 6, 7, 8].includes(d);
  return `${n} ${final ? withFinal : without}`;
}

/** 숫자 뒤 "로" 와 "으로": 받침이 ㄹ(1 일, 7 칠, 8 팔)이거나 없으면 로, 다른 받침(0 영, 3 삼, 6 육, 10 십)이면 으로 */
export function ro(n: number): string {
  const d = Math.abs(Math.trunc(n)) % 10;
  return `${n} ${d === 0 || d === 3 || d === 6 ? "으로" : "로"}`;
}

/** 소수점 둘째 자리까지, 끝의 0 은 남긴다 (4.75, 7.00) */
export const fmt = (v: number) => v.toFixed(2);

const RULE: Record<Policy, Record<Locale, string>> = {
  fcfs: {
    ko: "FCFS 는 준비 큐에 온 순서대로 CPU 를 주고, 한 번 CPU 를 잡은 프로세스는 끝날 때까지 놓지 않습니다.",
    en: "FCFS hands out the CPU in the order processes joined the ready queue, and a process that holds the CPU keeps it until it finishes.",
  },
  sjf: {
    ko: "SJF 는 CPU 가 빌 때마다 준비 큐에서 버스트가 가장 짧은 프로세스를 고르고, 고른 프로세스는 끝날 때까지 실행합니다(비선점). 버스트가 같으면 먼저 온 쪽을 고릅니다.",
    en: "SJF picks the process with the shortest burst from the ready queue whenever the CPU is free, and runs it to completion (non-preemptive). On a tie it picks the one that came first.",
  },
  srtf: {
    ko: "SRTF 는 남은 시간이 가장 짧은 프로세스를 실행하고, 더 짧은 프로세스가 오면 실행 중인 프로세스를 밀어냅니다(선점). 남은 시간이 같으면 실행 중인 쪽이 계속하고, CPU 가 비어 있으면 먼저 온 쪽을 고릅니다.",
    en: "SRTF runs the process with the least time left and preempts the running process when a shorter one arrives. On a tie the running process keeps going; with the CPU free, the one that came first wins.",
  },
  rr: {
    ko: "RR 은 준비 큐 맨 앞의 프로세스에 퀀텀 2 만큼 CPU 를 주고, 퀀텀을 다 쓰고도 일이 남으면 준비 큐 끝으로 보냅니다. 같은 시각에 새로 온 프로세스는 퀀텀을 다 쓴 프로세스보다 앞에 섭니다.",
    en: "RR gives the process at the head of the ready queue a quantum of 2, and sends it to the tail if work is left when the quantum runs out. A process arriving at the same moment lines up ahead of the one whose quantum expired.",
  },
};

const names = (s: SchedState, list: number[]) => list.map((i) => s.procs[i].name).join(", ");

function startCaption(s: SchedState): Record<Locale, string> {
  const p = s.procs;
  const arr = p.map((x) => x.arrival).join(", ");
  const bur = p.map((x) => x.burst).join(", ");
  return {
    ko: `프로세스 ${names(
      s,
      p.map((_, i) => i),
    )} 가 차례로 시각 ${arr} 에 도착하고, CPU 를 각각 ${bur} 만큼 씁니다. ${RULE[s.policy].ko}`,
    en: `Processes ${names(
      s,
      p.map((_, i) => i),
    )} arrive at times ${arr} and need the CPU for ${bur} units respectively. ${RULE[s.policy].en}`,
  };
}

function tickCaption(s: SchedState, prev: SchedState): Record<Locale, string> {
  const ko: string[] = [];
  const en: string[] = [];
  const t = s.time;
  const P = (i: number) => s.procs[i].name;
  const run = s.running;
  const before = (i: number) => s.rows[i].remaining + (i === run ? 1 : 0);
  const prevRun = prev.stage === "tick" && prev.finished === null ? prev.running : null;
  if (s.arrived.length) {
    ko.push(`시각 ${t}: ${names(s, s.arrived)} 가 도착합니다.`);
    en.push(`Time ${t}: ${names(s, s.arrived)} ${s.arrived.length > 1 ? "arrive" : "arrives"}.`);
  } else {
    ko.push(`시각 ${t}:`);
    en.push(`Time ${t}:`);
  }
  if (run === null) {
    ko.push("준비된 프로세스가 없어 CPU 가 놉니다.");
    en.push("No process is ready, so the CPU idles.");
  } else if (s.preempted !== null) {
    const v = s.preempted;
    if (s.policy === "rr") {
      ko.push(
        `${P(v)} 가 퀀텀 ${josa(s.quantum!, "을", "를")} 다 써서 준비 큐 끝으로 가고, 맨 앞의 ${P(run)} 가 실행됩니다.`,
      );
      en.push(
        `${P(v)} has used its quantum of ${s.quantum} and goes to the tail of the ready queue; ${P(run)} at the head runs.`,
      );
    } else {
      ko.push(
        `${P(run)} 의 남은 시간 ${josa(before(run), "이", "가")} ${P(v)} 의 남은 시간 ${before(v)} 보다 짧아, ${P(run)} 가 ${P(v)} 를 밀어내고 실행됩니다. ${P(v)} 는 준비 큐 끝으로 갑니다.`,
      );
      en.push(
        `${P(run)} has ${before(run)} left, less than the ${before(v)} left for ${P(v)}, so ${P(run)} preempts ${P(v)} and runs. ${P(v)} goes to the tail of the ready queue.`,
      );
    }
  } else if (run === prevRun) {
    if (s.policy === "rr") {
      if (s.renewed) {
        ko.push(
          `${P(run)} 가 퀀텀을 다 썼지만 기다리는 프로세스가 없어 새 퀀텀으로 계속 실행합니다.`,
        );
        en.push(
          `${P(run)} has used its quantum, but nobody is waiting, so it keeps running on a new quantum.`,
        );
      } else {
        ko.push(`${P(run)} 가 퀀텀 ${s.quantum} 중 ${s.quantumUsed}번째 단위를 씁니다.`);
        en.push(`${P(run)} uses unit ${s.quantumUsed} of its quantum of ${s.quantum}.`);
      }
    } else if (s.policy === "srtf" && s.arrived.length) {
      const rival = s.arrived.reduce((a, b) => (before(b) < before(a) ? b : a));
      const cmp = before(rival) === before(run) ? "same" : "longer";
      if (cmp === "same") {
        ko.push(
          `${P(rival)} 의 남은 시간 ${josa(before(rival), "은", "는")} ${P(run)} 와 같아, 실행 중인 ${P(run)} 가 계속합니다.`,
        );
        en.push(
          `${P(rival)} has ${before(rival)} left, the same as ${P(run)}, so the running ${P(run)} keeps going.`,
        );
      } else {
        ko.push(
          `${P(rival)} 의 남은 시간 ${josa(before(rival), "은", "는")} ${P(run)} 의 ${before(run)} 보다 길어, ${P(run)} 가 계속 실행합니다.`,
        );
        en.push(
          `${P(rival)} has ${before(rival)} left, more than the ${before(run)} left for ${P(run)}, so ${P(run)} keeps running.`,
        );
      }
    } else if (s.policy === "sjf" && s.arrived.length) {
      const rival = s.arrived.reduce((a, b) => (s.procs[b].burst < s.procs[a].burst ? b : a));
      if (s.procs[rival].burst < before(run)) {
        ko.push(
          `${P(rival)} 의 버스트 ${josa(s.procs[rival].burst, "이", "가")} ${P(run)} 의 남은 시간 ${before(run)} 보다 짧지만, SJF 는 비선점이라 ${P(run)} 가 계속 실행합니다.`,
        );
        en.push(
          `The burst of ${P(rival)}, ${s.procs[rival].burst}, is shorter than the ${before(run)} left for ${P(run)}, but SJF is non-preemptive, so ${P(run)} keeps running.`,
        );
      } else {
        ko.push(`${P(run)} 가 계속 실행합니다.`);
        en.push(`${P(run)} keeps running.`);
      }
    } else if (s.policy === "fcfs" && s.arrived.length) {
      ko.push(
        `${P(run)} 는 끝날 때까지 CPU 를 놓지 않으므로, 새로 온 프로세스는 준비 큐 끝에서 기다립니다.`,
      );
      en.push(
        `${P(run)} holds the CPU until it finishes, so the newcomer waits at the tail of the ready queue.`,
      );
    } else {
      ko.push(`${P(run)} 가 계속 실행합니다.`);
      en.push(`${P(run)} keeps running.`);
    }
  } else {
    // CPU 가 비어 새로 고른다
    if (s.policy === "sjf" || s.policy === "srtf") {
      const what =
        s.policy === "sjf"
          ? { ko: "버스트가", en: "burst" }
          : { ko: "남은 시간이", en: "time left" };
      const v = s.policy === "sjf" ? s.procs[run].burst : before(run);
      const key = (i: number) => (s.policy === "sjf" ? s.procs[i].burst : before(i));
      const ties = [...prev.queue, ...s.arrived].filter((i) => i !== run && key(i) === v);
      if (ties.length) {
        const all = names(
          s,
          [run, ...ties].sort((a, b) => a - b),
        );
        ko.push(
          `CPU 가 비어, 준비 큐에서 ${what.ko} ${ro(v)} 가장 짧은 ${all} 가운데 먼저 온 ${P(run)} 를 실행합니다.`,
        );
        en.push(
          `The CPU is free; ${all} share the shortest ${what.en} of ${v} in the ready queue, and ${P(run)}, which came first, runs.`,
        );
      } else if (prev.queue.length + s.arrived.length > 1) {
        ko.push(`CPU 가 비어, 준비 큐에서 ${what.ko} ${ro(v)} 가장 짧은 ${P(run)} 를 실행합니다.`);
        en.push(
          `The CPU is free, so ${P(run)}, with the shortest ${what.en} of ${v} in the ready queue, runs.`,
        );
      } else {
        ko.push(`CPU 가 비어 있어 ${P(run)} 가 곧바로 실행됩니다.`);
        en.push(`The CPU is free, so ${P(run)} runs right away.`);
      }
    } else if (s.policy === "rr") {
      ko.push(
        `CPU 가 비어, 준비 큐 맨 앞의 ${P(run)} 가 퀀텀 ${josa(s.quantum!, "을", "를")} 받아 실행됩니다.`,
      );
      en.push(
        `The CPU is free, so ${P(run)} at the head of the ready queue runs with a quantum of ${s.quantum}.`,
      );
    } else {
      ko.push(`CPU 가 비어, 준비 큐 맨 앞의 ${P(run)} 가 실행됩니다.`);
      en.push(`The CPU is free, so ${P(run)} at the head of the ready queue runs.`);
    }
  }
  if (run !== null && s.rows[run].firstRun === t) {
    const a = s.procs[run].arrival;
    ko.push(`${P(run)} 의 응답 시간은 ${t} - ${a} = ${t - a} 입니다.`);
    en.push(`Response time of ${P(run)}: ${t} - ${a} = ${t - a}.`);
  }
  if (s.queue.length) {
    ko.push(`준비 큐의 ${names(s, s.queue)} 는 1 을 더 기다립니다.`);
    en.push(
      `${names(s, s.queue)} in the ready queue ${s.queue.length > 1 ? "wait" : "waits"} one more unit.`,
    );
  }
  if (s.finished !== null) {
    const f = s.finished;
    const end = s.rows[f].finish!;
    const a = s.procs[f].arrival;
    ko.push(
      `${P(f)} 가 시각 ${end} 에 끝납니다. 반환 시간은 ${end} - ${a} = ${end - a}, 대기 시간은 ${s.rows[f].waited} 입니다.`,
    );
    en.push(
      `${P(f)} finishes at time ${end}. Turnaround ${end} - ${a} = ${end - a}, waiting ${s.rows[f].waited}.`,
    );
  }
  return { ko: ko.join(" "), en: en.join(" ") };
}

function doneCaption(s: SchedState): Record<Locale, string> {
  const avg = s.avg!;
  const n = s.procs.length;
  const waits = s.rows.map((r) => r.waited).join(" + ");
  const head = {
    ko: `모든 프로세스가 시각 ${s.time} 에 끝났습니다. 평균 대기 시간은 (${waits}) / ${n} = ${fmt(avg.waiting)}, 평균 반환 시간은 ${fmt(avg.turnaround)}, 평균 응답 시간은 ${fmt(avg.response)} 입니다.`,
    en: `All processes finished by time ${s.time}. Average waiting time (${waits}) / ${n} = ${fmt(avg.waiting)}, average turnaround ${fmt(avg.turnaround)}, average response ${fmt(avg.response)}.`,
  };
  const other = (p: Policy) => simulate(p, s.procs, s.quantum ?? QUANTUM).at(-1)!.avg!;
  let tail: Record<Locale, string>;
  if (s.policy === "fcfs") {
    // 버스트가 가장 짧은 프로세스가 가장 긴 프로세스 뒤에서 기다린 시간
    const shortI = s.procs.reduce((a, _, i) => (s.procs[i].burst < s.procs[a].burst ? i : a), 0);
    const longI = s.procs.reduce((a, _, i) => (s.procs[i].burst > s.procs[a].burst ? i : a), 0);
    const P = (i: number) => s.procs[i].name;
    const w = s.rows[shortI].waited;
    tail = {
      ko: `버스트 ${s.procs[shortI].burst} 인 ${P(shortI)} 가 버스트 ${s.procs[longI].burst} 인 ${P(longI)} 뒤에서 ${josa(w, "을", "를")} 기다렸습니다. 짧은 일이 긴 일 뒤에 줄줄이 묶이는 이 모습을 호위 효과라고 부릅니다.`,
      en: `${P(shortI)}, with a burst of ${s.procs[shortI].burst}, waited ${w} behind ${P(longI)} with a burst of ${s.procs[longI].burst}. Short jobs stuck in line behind a long one: this is the convoy effect.`,
    };
  } else if (s.policy === "sjf") {
    const f = other("fcfs");
    tail = {
      ko: `짧은 일을 먼저 끝내 평균 대기가 FCFS 의 ${fmt(f.waiting)} 보다 줄었습니다. 그래도 비선점이라, 시각 0 에 홀로 와 있던 A 를 고른 뒤에는 짧은 B, C, D 가 A 가 끝나기를 기다렸습니다.`,
      en: `Finishing short jobs first brings the average wait below the ${fmt(f.waiting)} of FCFS. Being non-preemptive, though, once it picked A, the only process at time 0, the short B, C and D had to wait for A to finish.`,
    };
  } else if (s.policy === "srtf") {
    const a = s.rows[0];
    tail = {
      ko: `남은 시간이 짧은 쪽을 늘 먼저 돌려 네 정책 가운데 평균 대기가 가장 짧습니다. 대신 A 는 시각 0 에 시작하고도 ${a.finish} 에야 끝났습니다. 짧은 일이 계속 오면 긴 일은 굶을 수 있습니다.`,
      en: `Always running whatever has the least time left gives the shortest average wait of the four policies. In exchange A, which started at time 0, finished only at ${a.finish}. If short jobs keep coming, a long job can starve.`,
    };
  } else {
    const f = other("fcfs");
    const j = other("sjf");
    tail = {
      ko: `평균 대기는 SJF 의 ${fmt(j.waiting)} 보다 길지만, 평균 응답은 FCFS 의 ${fmt(f.response)}, SJF 의 ${fmt(j.response)} 보다 짧습니다. 버스트를 몰라도 모두에게 일찍 CPU 를 한 번씩 주는 대가로 선점이 ${s.preemptions}번 일어났습니다.`,
      en: `The average wait is longer than the ${fmt(j.waiting)} of SJF, but the average response beats FCFS at ${fmt(f.response)} and SJF at ${fmt(j.response)}. Giving everyone an early turn without knowing any burst cost ${s.preemptions} preemptions.`,
    };
  }
  return { ko: `${head.ko} ${tail.ko}`, en: `${head.en} ${tail.en}` };
}

export function schedFrames(
  policy: Policy,
  locale: Locale,
  procs: readonly Proc[] = PROCS,
  quantum: number = QUANTUM,
): Frame<SchedState>[] {
  const states = simulate(policy, procs, quantum);
  return states.map((s, i) => {
    const c =
      s.stage === "idle"
        ? startCaption(s)
        : s.stage === "done"
          ? doneCaption(s)
          : tickCaption(s, states[i - 1]);
    return { state: s, caption: c[locale] };
  });
}

/** 장면의 aria-label 이자 시험이 단계를 대조하는 한 줄 */
export function stateLine(s: SchedState): string {
  const P = (i: number | null) => (i === null ? "-" : s.procs[i].name);
  const at = s.stage === "idle" ? "start" : s.stage === "done" ? `done ${s.time}` : `t${s.time}`;
  const left = s.rows.map((r, i) => `${P(i)}${r.remaining}`).join(" ");
  const wait = s.rows.map((r, i) => `${P(i)}${r.waited}`).join(" ");
  const q = s.quantum !== null && s.running !== null ? ` q${s.quantumUsed}/${s.quantum}` : "";
  const avg = s.avg
    ? `; avg w${fmt(s.avg.waiting)} t${fmt(s.avg.turnaround)} r${fmt(s.avg.response)}`
    : "";
  return `${s.policy} ${at} run ${P(s.running)}${q}; queue [${s.queue.map(P).join(" ")}]; left ${left}; wait ${wait}; preempt ${s.preemptions}${avg}`;
}
