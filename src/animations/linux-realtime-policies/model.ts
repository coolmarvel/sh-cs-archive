// 리눅스 실시간 정책 (OS-018). CPU 하나, 칸 하나 50 ms, 1 초는 20 칸. 규칙은 sched(7) 과 커널 v6.18 그대로:
//   - 우선순위(1 ~ 99) 마다 줄이 있고, 비지 않은 가장 높은 줄의 맨 앞이 돈다. 실시간은 보통(SCHED_OTHER) 보다 늘 먼저
//   - 더 높은 쪽이 깨어나면 바로 밀어낸다. 밀려난 FIFO, RR 은 제 줄 맨 앞에 남고, RR 은 남은 퀀텀을 마저 쓴다
//   - FIFO 는 스스로 멈출 때까지 돈다. RR 은 퀀텀(sched_rr_timeslice_ms 100 = 두 칸)을 다 쓰면 제 줄 끝으로
//   - fair 서버 (deadline.c sched_init_dl_servers: 1000 ms 마다 50 ms, defer): 보통 태스크가 굶으면 주기의 끝 50 ms
//     (deadline - runtime 에 켜진다) 동안 보통 태스크를 돌린다. 장면에서는 칸 19 (950 ms) 가 그 자리다
// 자바로 치면 simulate() 는 우선순위별 Deque 배열과 커서 하나로 도는 루프다.

export const UNIT_MS = 50;
export const PERIOD = 20;
export const RR_SLICE = 2;

export type Policy = "fifo" | "rr" | "other";

export interface RtTask {
  name: string;
  policy: Policy;
  /** 실시간 우선순위 1 ~ 99. 보통은 0 */
  prio: number;
  arrival: number;
  /** 할 일 (칸). 없으면 끝없는 루프 */
  work?: number;
}

export interface RtMoment {
  t: number;
  running: number | null;
  /** 실시간 줄: 높은 우선순위부터, 같은 우선순위 안에서는 줄 차례 */
  rtQueue: number[];
  /** 기다리는 보통 태스크 */
  fairQueue: number[];
  done: number[];
  /** 칸마다 돈 태스크 */
  gantt: (number | null)[];
  /** 지금 fair 서버가 보통 태스크를 돌리는가 */
  server: boolean;
  /** 이 경계에서 밀려난 태스크 */
  preempted: number | null;
  /** RR 의 남은 퀀텀 (칸) */
  sliceLeft: number[];
  cpu: number[];
}

export function simulate(tasks: readonly RtTask[], horizon = PERIOD): RtMoment[] {
  const n = tasks.length;
  const isRt = (i: number) => tasks[i].policy !== "other";
  const lists = new Map<number, number[]>(); // 우선순위 -> 줄
  const listOf = (i: number) => {
    const p = tasks[i].prio;
    if (!lists.has(p)) lists.set(p, []);
    return lists.get(p)!;
  };
  const fair: number[] = [];
  const done: number[] = [];
  const cpu = Array<number>(n).fill(0);
  const sliceLeft = tasks.map((t) => (t.policy === "rr" ? RR_SLICE : 0));
  const gantt: (number | null)[] = [];
  let running: number | null = null;
  let server = false;
  let fairRanThisPeriod = 0;
  const out: RtMoment[] = [];
  const queued = () => [...lists.entries()].sort((a, b) => b[0] - a[0]).flatMap(([, q]) => q);

  for (let t = 0; t <= horizon; t++) {
    let preempted: number | null = null;
    if (t % PERIOD === 0) fairRanThisPeriod = 0;
    // 1. 방금 돈 태스크
    if (running !== null) {
      const r = running;
      const w = tasks[r].work;
      if (w !== undefined && cpu[r] >= w) {
        done.push(r);
        running = null;
      } else if (server && !isRt(r) && t % PERIOD === 0) {
        // fair 서버의 50 ms 가 끝났다
        fair.unshift(r);
        running = null;
      } else if (tasks[r].policy === "rr" && sliceLeft[r] === 0) {
        sliceLeft[r] = RR_SLICE;
        listOf(r).push(r);
        running = null;
      }
    }
    if (server && t % PERIOD === 0) server = false;
    // 2. 도착
    tasks.forEach((task, i) => {
      if (task.arrival !== t) return;
      if (isRt(i)) listOf(i).push(i);
      else fair.push(i);
    });
    // 3. fair 서버: 보통 태스크가 이 주기에 못 돌았으면 950 ms 에 켜진다
    if (
      !server &&
      t % PERIOD === PERIOD - 1 &&
      fairRanThisPeriod === 0 &&
      (fair.length || (running !== null && !isRt(running)))
    ) {
      server = true;
      if (running !== null && isRt(running)) {
        listOf(running).unshift(running);
        preempted = running;
        running = null;
      }
    }
    // 4. 더 높은 실시간이 기다리면 밀어낸다 (보통 태스크는 실시간이 오면 늘 밀린다)
    if (!server && running !== null) {
      const top = queued()[0];
      if (top !== undefined && (!isRt(running) || tasks[top].prio > tasks[running].prio)) {
        if (isRt(running)) listOf(running).unshift(running);
        else fair.unshift(running);
        preempted = running;
        running = null;
      }
    }
    // 5. 고르기
    if (running === null) {
      if (server && fair.length) running = fair.shift()!;
      else {
        const top = queued()[0];
        if (top !== undefined) {
          listOf(top).splice(listOf(top).indexOf(top), 1);
          running = top;
        } else if (fair.length) running = fair.shift()!;
      }
    }
    out.push({
      t,
      running,
      rtQueue: queued(),
      fairQueue: [...fair],
      done: [...done],
      gantt: [...gantt],
      server,
      preempted,
      sliceLeft: [...sliceLeft],
      cpu: [...cpu],
    });
    if (t === horizon) break;
    // 한 칸 돌리기
    if (running !== null) {
      cpu[running]++;
      if (tasks[running].policy === "rr") sliceLeft[running]--;
      if (!isRt(running)) fairRanThisPeriod++;
    }
    gantt.push(running);
  }
  return out;
}
