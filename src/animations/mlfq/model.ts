// MLFQ 엔진 (OS-018, OSTEP 8장의 규칙 1 ~ 5). 시간을 한 단위씩 돌린다. 층 0 이 맨 위(가장 높음)이고, 할당은 그 층의 퀀텀과 같다.
// 경계 t 에서 하는 일의 차례:
//   1. 방금 한 단위를 돈 일: 버스트가 끝났으면 끝 또는 입출력, 아니면 층의 퀀텀(할당)을 다 썼을 때 한 층 아래 줄 끝으로
//      옛 규칙(4a, 4b)은 퀀텀을 다 쓰기 전에 입출력으로 CPU 를 내놓으면 쓴 시간을 0 으로 되돌린다. 규칙 4 는 되돌리지 않는다
//   2. 입출력을 마친 일은 제 층 줄 끝으로, 새로 온 일은 맨 위 줄 끝으로 (규칙 3)
//   3. 끌어올리기 주기가 되면 모든 일을 맨 위로, 쓴 시간은 0 으로 (규칙 5)
//   4. 더 높은 층에 기다리는 일이 있으면 도는 일을 제 층 줄 맨 앞으로 밀어낸다 (규칙 1)
//   5. CPU 가 비었으면 가장 높은 층의 줄 맨 앞을 고른다 (같은 층끼리는 퀀텀만큼 번갈아, 규칙 2)
// 자바로 치면 simulate() 는 상태를 한 객체에 모아 한 칸씩 바꾸는 루프이고, 경계마다 불변 스냅숏(Moment)을 남긴다.

export interface MJob {
  name: string;
  arrival: number;
  /** CPU 버스트들. 버스트 사이에는 io 만큼 입출력을 한다 */
  bursts: readonly number[];
  io?: number;
}

export interface MlfqRules {
  /** 층마다 퀀텀(= 할당). 0 이 맨 위 */
  slices: readonly number[];
  /** 규칙 4: 입출력을 해도 그 층에서 쓴 시간을 모두 센다. false 면 옛 규칙 4a, 4b */
  accounting: boolean;
  /** 규칙 5: 이 주기마다 모두 맨 위로 */
  boostEvery?: number;
}

export interface MMoment {
  t: number;
  /** 층마다 기다리는 줄 (작업 번호) */
  queues: number[][];
  running: number | null;
  io: number[];
  done: number[];
  /** 작업마다 지금 층. 아직 안 왔으면 -1 */
  level: number[];
  /** 작업마다 지금 층에서 쓴 시간 */
  used: number[];
  /** 지금까지 쓴 CPU 시간의 합 */
  cpu: number[];
  /** 단위마다 돈 작업과 그 층 */
  gantt: { job: number | null; level: number }[];
  /** 이 경계에서 일어난 일 */
  demoted: number[];
  preempted: number | null;
  boosted: boolean;
  /** 옛 규칙에서 입출력으로 쓴 시간을 되돌린 일 */
  reset: number[];
  finish: (number | null)[];
}

export function simulate(jobs: readonly MJob[], rules: MlfqRules, limit = 60): MMoment[] {
  const n = jobs.length;
  const bottom = rules.slices.length - 1;
  const level = Array<number>(n).fill(-1);
  const used = Array<number>(n).fill(0);
  const cpu = Array<number>(n).fill(0);
  const burst = Array<number>(n).fill(0);
  const left = jobs.map((j) => j.bursts[0]);
  const ioLeft = Array<number>(n).fill(0);
  const finish = Array<number | null>(n).fill(null);
  const queues: number[][] = rules.slices.map(() => []);
  const io: number[] = [];
  const done: number[] = [];
  const gantt: MMoment["gantt"] = [];
  let running: number | null = null;
  const out: MMoment[] = [];

  for (let t = 0; t <= limit; t++) {
    const demoted: number[] = [];
    const reset: number[] = [];
    let preempted: number | null = null;
    let boosted = false;
    // 1. 방금 돈 일
    if (running !== null) {
      const r = running;
      const full = used[r] >= rules.slices[level[r]];
      if (left[r] === 0) {
        if (full && level[r] < bottom) {
          level[r]++;
          demoted.push(r);
          used[r] = 0;
        } else if (full) used[r] = 0;
        burst[r]++;
        if (burst[r] >= jobs[r].bursts.length) {
          done.push(r);
          finish[r] = t;
        } else {
          left[r] = jobs[r].bursts[burst[r]];
          ioLeft[r] = jobs[r].io ?? 1;
          io.push(r);
          if (!rules.accounting && !full && used[r] > 0) {
            used[r] = 0;
            reset.push(r);
          }
        }
        running = null;
      } else if (full) {
        if (level[r] < bottom) {
          level[r]++;
          demoted.push(r);
        }
        used[r] = 0;
        queues[level[r]].push(r);
        running = null;
      }
    }
    // 2. 입출력을 마친 일과 새로 온 일
    for (const i of [...io]) {
      if (ioLeft[i] === 0) {
        io.splice(io.indexOf(i), 1);
        queues[level[i]].push(i);
      }
    }
    jobs.forEach((j, i) => {
      if (j.arrival === t) {
        level[i] = 0;
        queues[0].push(i);
      }
    });
    // 3. 끌어올리기
    if (rules.boostEvery && t > 0 && t % rules.boostEvery === 0) {
      boosted = true;
      const order = queues.flat();
      queues.forEach((q) => q.splice(0));
      queues[0].push(...order);
      for (let i = 0; i < n; i++)
        if (level[i] >= 0 && finish[i] === null) {
          level[i] = 0;
          used[i] = 0;
        }
    }
    // 4. 더 높은 층이 기다리면 밀어낸다
    if (running !== null) {
      const r = running;
      if (queues.slice(0, level[r]).some((q) => q.length)) {
        queues[level[r]].unshift(r);
        preempted = r;
        running = null;
      }
    }
    // 5. 고르기
    if (running === null) {
      const q = queues.find((x) => x.length);
      if (q) running = q.shift()!;
    }
    out.push({
      t,
      queues: queues.map((q) => [...q]),
      running,
      io: [...io],
      done: [...done],
      level: [...level],
      used: [...used],
      cpu: [...cpu],
      gantt: [...gantt],
      demoted,
      preempted,
      boosted,
      reset,
      finish: [...finish],
    });
    if (done.length === n) break;
    // 한 단위 돌리기
    if (running !== null) {
      left[running]--;
      used[running]++;
      cpu[running]++;
      gantt.push({ job: running, level: level[running] });
    } else gantt.push({ job: null, level: -1 });
    for (const i of io) ioLeft[i]--;
  }
  return out;
}

/** 무언가 일어난 경계만 (첫 경계와 끝 경계는 늘) */
export function eventful(ms: readonly MMoment[]): MMoment[] {
  return ms.filter((m, k) => {
    if (k === 0 || k === ms.length - 1) return true;
    const p = ms[k - 1];
    return (
      m.running !== p.running ||
      m.demoted.length > 0 ||
      m.preempted !== null ||
      m.boosted ||
      m.reset.length > 0 ||
      m.io.join() !== p.io.join() ||
      m.done.length !== p.done.length ||
      m.queues.some((q, i) => q.join() !== p.queues[i].join())
    );
  });
}
