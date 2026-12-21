// 리눅스 공정 스케줄러의 몫 나누기 (OS-018). 커널 v6.18 kernel/sched/core.c 의 sched_prio_to_weight 와
// fair.c 의 update_curr: curr->vruntime += calc_delta_fair(delta_exec) = delta_exec * 1024 / 무게.
// 장면은 한 번에 3 ms 씩 돌린다고 단순하게 잡고 "vruntime 이 가장 작은 일이 돈다"(CFS 의 규칙)로 고른다.
// 6.6 부터의 EEVDF 는 "몫을 덜 받은 일(lag >= 0) 가운데 가상 마감이 가장 이른 일" 을 고르는데, 이 장면의 작업들에서는
// 고르는 순서가 같다(model.test.ts 가 두 규칙을 함께 돌려 본다). 자바로 치면 Entity 는 값 객체, run() 은 순수 함수다.

/** nice -20 ~ 19 의 무게 (core.c sched_prio_to_weight[40]) */
export const WEIGHTS = [
  88761, 71755, 56483, 46273, 36291, 29154, 23254, 18705, 14949, 11916, 9548, 7620, 6100, 4904,
  3906, 3121, 2501, 1991, 1586, 1277, 1024, 820, 655, 526, 423, 335, 272, 215, 172, 137, 110, 87,
  70, 56, 45, 36, 29, 23, 18, 15,
] as const;

export const weightOf = (nice: number) => WEIGHTS[nice + 20];

export const TURN = 3;

export interface Task {
  name: string;
  nice: number;
  /** 그룹 이름 (cgroup). 없으면 그룹 없이 한 줄로 */
  group?: string;
}

export interface Turn {
  /** 이번에 돈 작업 */
  ran: number;
  /** 돈 뒤의 값 */
  vruntime: number[];
  cpu: number[];
  /** 그룹마다 vruntime (그룹이 있을 때) */
  groupVruntime: Record<string, number>;
}

/** 그룹 이름들 (나온 차례) */
export const groupsOf = (tasks: readonly Task[]) => [
  ...new Set(tasks.flatMap((t) => (t.group ? [t.group] : []))),
];

/**
 * turns 번 고르고 돌린다. pick 은 "cfs" (vruntime 최소) 또는 "eevdf" (eligible 가운데 가상 마감 최소).
 * 그룹이 있으면 먼저 그룹을, 그 안에서 작업을 같은 규칙으로 고른다 (그룹의 무게는 모두 1024, cpu.weight 100 과 같다).
 */
export function run(tasks: readonly Task[], turns: number, pick: "cfs" | "eevdf" = "cfs"): Turn[] {
  const n = tasks.length;
  const vr = Array<number>(n).fill(0);
  const cpu = Array<number>(n).fill(0);
  const groups = groupsOf(tasks);
  const gvr: Record<string, number> = Object.fromEntries(groups.map((g) => [g, 0]));
  const choose = (ids: number[], v: (i: number) => number, w: (i: number) => number) => {
    if (pick === "cfs") return ids.reduce((best, i) => (v(i) < v(best) ? i : best), ids[0]);
    const total = ids.reduce((a, i) => a + w(i), 0);
    const avg = ids.reduce((a, i) => a + w(i) * v(i), 0) / total;
    const eligible = ids.filter((i) => v(i) <= avg + 1e-9);
    const deadline = (i: number) => v(i) + (TURN * 1024) / w(i);
    return eligible.reduce((best, i) => (deadline(i) < deadline(best) ? i : best), eligible[0]);
  };
  const out: Turn[] = [];
  for (let k = 0; k < turns; k++) {
    let ids = tasks.map((_, i) => i);
    let g: string | undefined;
    if (groups.length) {
      const gi = choose(
        groups.map((_, i) => i),
        (i) => gvr[groups[i]],
        () => 1024,
      );
      g = groups[gi];
      ids = ids.filter((i) => tasks[i].group === g);
    }
    const r = choose(
      ids,
      (i) => vr[i],
      (i) => weightOf(tasks[i].nice),
    );
    vr[r] += (TURN * 1024) / weightOf(tasks[r].nice);
    cpu[r] += TURN;
    if (g) gvr[g] += TURN;
    out.push({ ran: r, vruntime: [...vr], cpu: [...cpu], groupVruntime: { ...gvr } });
  }
  return out;
}
