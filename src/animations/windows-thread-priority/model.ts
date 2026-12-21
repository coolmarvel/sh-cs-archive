// 윈도우 스레드 스케줄링 (OS-018, MS Learn "Scheduling Priorities", "Priority Boosts", "Context Switches", "Priority Inversion").
// 칸 하나가 퀀텀 하나. 규칙:
//   - 우선순위 0 ~ 31, 우선순위마다 준비 줄. 가장 높은 줄의 맨 앞이 돈다. 같은 우선순위는 퀀텀마다 번갈아 (돈 스레드는 줄 끝으로)
//   - 더 높은 스레드가 준비되면 낮은 스레드는 멈추고(줄 끝으로) 높은 스레드가 퀀텀을 받는다
//   - 기다림이 풀린 스레드는 부스트를 받는다(기본 0 ~ 15 만, 15 를 넘지 않음). 퀀텀을 하나 마칠 때마다 1 씩 내려 기본까지
//   - AutoBoost: 잠금 주인을 더 높은 스레드가 기다리면, 주인은 놓을 때까지 기다리는 쪽의 우선순위 아래로 내려가지 않는다
// 부스트 크기는 문서에 수가 없어 장면은 예로 2 를 쓴다. 자바로 치면 simulate() 는 우선순위별 ArrayDeque 32 개로 도는 루프다.

export type Op = "run" | "lock" | "unlock" | "wait";

export interface WinThread {
  name: string;
  base: number;
  arrival: number;
  /** 할 일. "wait" 는 다음 깨움(wake) 까지 기다림 */
  ops: readonly Op[];
  /** 깨우는 칸들 (기다림이 풀리는 때) */
  wakes?: readonly number[];
}

export interface WinOptions {
  boost: number;
  autoBoost: boolean;
}

export interface WinMoment {
  t: number;
  running: number | null;
  /** 준비 줄: 높은 우선순위부터 */
  ready: number[];
  waiting: number[];
  /** 잠금을 기다리며 막힌 스레드 */
  blocked: number[];
  done: number[];
  /** 지금(동적) 우선순위 */
  prio: number[];
  holder: number | null;
  gantt: (number | null)[];
  /** 이 경계에서 일어난 일 */
  boosted: number[];
  preempted: number | null;
}

export function simulate(
  threads: readonly WinThread[],
  opts: WinOptions,
  horizon: number,
): WinMoment[] {
  const n = threads.length;
  const at = Array<number>(n).fill(0);
  const prio = threads.map((t) => t.base);
  const state = Array<"new" | "ready" | "waiting" | "blocked" | "done">(n).fill("new");
  let queue: number[] = []; // 준비 줄 (차례). 고를 때 우선순위를 본다
  let running: number | null = null;
  let holder: number | null = null;
  const waiters: number[] = [];
  const gantt: (number | null)[] = [];
  const out: WinMoment[] = [];
  const floorOf = (i: number) =>
    opts.autoBoost && holder === i && waiters.length ? Math.max(...waiters.map((w) => prio[w])) : 0;
  const effective = (i: number) => Math.max(prio[i], floorOf(i));

  /** 도는 스레드의 순간 일(잠금, 놓기, 기다림, 끝) 을 "run" 이 나올 때까지 처리한다 */
  const settle = () => {
    while (running !== null) {
      const r: number = running;
      const op = threads[r].ops[at[r]];
      if (op === "run") return;
      if (op === undefined) {
        state[r] = "done";
        running = null;
      } else if (op === "wait") {
        at[r]++;
        state[r] = "waiting";
        running = null;
      } else if (op === "lock") {
        if (holder === null) {
          holder = r;
          at[r]++;
        } else {
          state[r] = "blocked";
          waiters.push(r);
          running = null;
        }
      } else {
        at[r]++;
        holder = null;
        const next = waiters.sort((a, b) => prio[b] - prio[a]).shift();
        if (next !== undefined) {
          holder = next;
          at[next]++;
          state[next] = "ready";
          queue.push(next);
        }
      }
    }
  };

  for (let t = 0; t <= horizon; t++) {
    const boosted: number[] = [];
    let preempted: number | null = null;
    // 1. 방금 퀀텀을 마친 스레드의 순간 일
    settle();
    // 2. 도착과 깨움 (기다림으로 시작하는 스레드는 바로 기다린다)
    threads.forEach((th, i) => {
      if (th.arrival === t) {
        if (th.ops[0] === "wait") {
          state[i] = "waiting";
          at[i] = 1;
        } else {
          state[i] = "ready";
          queue.push(i);
        }
      }
      if (state[i] === "waiting" && th.wakes?.includes(t)) {
        state[i] = "ready";
        if (th.base <= 15 && opts.boost > 0) {
          prio[i] = Math.min(15, th.base + opts.boost);
          boosted.push(i);
        }
        queue.push(i);
      }
    });
    // 3. 더 높은 스레드가 준비되면 밀어내고, 같은 우선순위가 기다리면 줄 끝으로
    if (running !== null) {
      const r: number = running;
      if (queue.some((i) => effective(i) > effective(r))) {
        queue.push(r);
        preempted = r;
        running = null;
      } else if (queue.some((i) => effective(i) === effective(r))) {
        queue.push(r);
        running = null;
      }
    }
    // 4. 고르기: 고른 스레드의 순간 일도 처리하고 다시 고른다
    while (running === null && queue.length) {
      const best = Math.max(...queue.map(effective));
      const pick = queue.find((i) => effective(i) === best)!;
      queue = queue.filter((i) => i !== pick);
      running = pick;
      settle();
    }
    out.push({
      t,
      running,
      ready: [...queue].sort((a, b) => effective(b) - effective(a)),
      waiting: threads.map((_, i) => i).filter((i) => state[i] === "waiting"),
      blocked: [...waiters],
      done: threads.map((_, i) => i).filter((i) => state[i] === "done"),
      prio: threads.map((_, i) => effective(i)),
      holder,
      gantt: [...gantt],
      boosted,
      preempted,
    });
    if (t === horizon) break;
    // 한 칸 돌리기: 퀀텀을 마치면 부스트가 1 씩 내린다
    if (running !== null) {
      at[running]++;
      if (prio[running] > threads[running].base) prio[running]--;
    }
    gantt.push(running);
  }
  return out;
}
