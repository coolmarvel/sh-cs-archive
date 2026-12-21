// 우선순위 역전과 상속 (OS-018). 스레드 셋, 큰 수가 높다(POSIX 실시간 우선순위처럼), 고정 우선순위 선점:
//   L(10): 0 에 와서 1 일하고, 잠금을 잡고 임계 구역 4, 놓고 1
//   H(30): 2 에 와서 1 일하고, 같은 잠금으로 임계 구역 2
//   M(20): 3 에 와서 잠금과 상관없이 4
// 두 시나리오: 상속이 없으면 H 가 잠금을 7 기다리고 그 가운데 4 가 M 몫이다. 상속이 있으면 잠금을 쥔 L 이 기다리는 H 의 30 으로
// 돌아 3 만 기다린다. 잠금을 놓으면 기다리던 가장 높은 스레드가 넘겨받는다. 자바로 치면 step() 이 한 칸씩 도는 상태 머신이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Name = "L" | "M" | "H";
type Op = "run" | "lock" | "cs" | "unlock";

export const THREADS: readonly { name: Name; base: number; arrival: number; ops: readonly Op[] }[] =
  [
    {
      name: "L",
      base: 10,
      arrival: 0,
      ops: ["run", "lock", "cs", "cs", "cs", "cs", "unlock", "run"],
    },
    { name: "M", base: 20, arrival: 3, ops: ["run", "run", "run", "run"] },
    { name: "H", base: 30, arrival: 2, ops: ["run", "lock", "cs", "cs", "unlock"] },
  ];
export const HORIZON = 13;

export interface InvState {
  t: number;
  inherit: boolean;
  /** 칸마다 CPU 를 쓴 스레드 */
  gantt: (Name | null)[];
  /** 칸마다 잠금을 쥔 스레드 */
  lockRow: (Name | null)[];
  running: Name | null;
  ready: Name[];
  /** 잠금을 기다리며 막힌 스레드 */
  blocked: Name[];
  done: Name[];
  holder: Name | null;
  /** 지금 우선순위 (상속이 바꾼다) */
  prio: Record<Name, number>;
  /** H 가 잠금을 기다린 시간 */
  hWait: number;
  /** 끝 단계의 정리 */
  summary: boolean;
}

export const describe = (s: InvState) =>
  `t ${s.t} | ${s.inherit ? "inherit" : "none"} | cpu ${s.running ?? "-"} | ready ${s.ready.join(",") || "-"} | blocked ${
    s.blocked.join(",") || "-"
  } | done ${s.done.join(",") || "-"} | lock ${s.holder ?? "-"} | prio L${s.prio.L} M${s.prio.M} H${s.prio.H} | H waited ${s.hWait} | ${s.gantt
    .map((g) => g ?? "-")
    .join("")}${s.summary ? " | summary" : ""}`;

/** 한 칸씩 돌리며 경계마다 모습을 찍는다 */
export function simulate(inherit: boolean): InvState[] {
  const at = new Map<Name, number>(); // 다음에 할 일의 차례
  const by = (n: Name) => THREADS.find((x) => x.name === n)!;
  let ready: Name[] = [];
  let running: Name | null = null;
  let holder: Name | null = null;
  let waiters: Name[] = [];
  const done: Name[] = [];
  const gantt: (Name | null)[] = [];
  const lockRow: (Name | null)[] = [];
  let hWait = 0;
  const out: InvState[] = [];
  const prioOf = (n: Name) =>
    inherit && holder === n && waiters.length
      ? Math.max(by(n).base, ...waiters.map((w) => by(w).base))
      : by(n).base;
  const prio = () => ({ L: prioOf("L"), M: prioOf("M"), H: prioOf("H") });

  for (let t = 0; t <= 100; t++) {
    for (const th of THREADS) if (th.arrival === t) ready.push(th.name);
    if (running) ready.unshift(running); // 도는 쪽은 같은 우선순위에서 앞선다
    running = null;
    // 고르기: 고른 스레드가 순간 일(잠금 잡기, 놓기, 끝)을 만나면 처리하고 다시 고른다
    for (;;) {
      if (!ready.length) break;
      const pick = [...ready].sort((a, b) => prioOf(b) - prioOf(a))[0];
      const k = at.get(pick) ?? 0;
      const op = by(pick).ops[k];
      if (op === undefined) {
        ready = ready.filter((x) => x !== pick);
        done.push(pick);
        continue;
      }
      if (op === "lock") {
        if (holder === null) {
          holder = pick;
          at.set(pick, k + 1);
        } else {
          ready = ready.filter((x) => x !== pick);
          waiters.push(pick);
        }
        continue;
      }
      if (op === "unlock") {
        at.set(pick, k + 1);
        holder = null;
        if (waiters.length) {
          const next = [...waiters].sort((a, b) => by(b).base - by(a).base)[0];
          waiters = waiters.filter((x) => x !== next);
          holder = next;
          at.set(next, (at.get(next) ?? 0) + 1);
          ready.push(next);
        }
        continue;
      }
      running = pick;
      ready = ready.filter((x) => x !== pick);
      break;
    }
    const all = THREADS.length;
    out.push({
      t,
      inherit,
      gantt: [...gantt],
      lockRow: [...lockRow],
      running,
      ready: THREADS.map((x) => x.name).filter((n) => ready.includes(n)),
      blocked: [...waiters],
      done: [...done],
      holder,
      prio: prio(),
      hWait,
      summary: false,
    });
    if (done.length === all) break;
    // 한 칸 돌리기
    if (running) at.set(running, (at.get(running) ?? 0) + 1);
    gantt.push(running);
    lockRow.push(holder);
    if (waiters.includes("H")) hWait++;
  }
  return out;
}

/** 무언가 바뀐 경계만 남긴다 */
export function events(ms: readonly InvState[]): InvState[] {
  return ms.filter((m, k) => {
    if (k === 0 || k === ms.length - 1) return true;
    const p = ms[k - 1];
    return (
      m.running !== p.running ||
      m.holder !== p.holder ||
      m.blocked.join() !== p.blocked.join() ||
      m.ready.join() !== p.ready.join() ||
      m.done.length !== p.done.length ||
      JSON.stringify(m.prio) !== JSON.stringify(p.prio)
    );
  });
}

export function scenarios(locale: Locale): Scenario<InvState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (inherit: boolean, lines: [string, string][], summary: [string, string]) => {
    const ms = events(simulate(inherit));
    const frames: Frame<InvState>[] = ms.map((state, k) => ({ state, caption: say(...lines[k]) }));
    frames.push({ state: { ...ms[ms.length - 1], summary: true }, caption: say(...summary) });
    return frames;
  };

  const none = build(
    false,
    [
      ["시각 0. 우선순위 10 인 L 이 혼자 돕니다.", "Time 0. L, at priority 10, runs alone."],
      [
        "시각 1. L 이 잠금을 잡고 임계 구역에 들어갑니다. 할 일은 4 입니다.",
        "Time 1. L takes the lock and enters its critical section, 4 units of work.",
      ],
      [
        "시각 2. 30 인 H 가 와서 L 을 밀어냅니다. L 은 잠금을 쥔 채 멈춥니다.",
        "Time 2. H arrives at 30 and preempts L, which stops while still holding the lock.",
      ],
      [
        "시각 3. H 는 L 이 쥔 잠금에 막히고, 방금 온 20 인 M 이 돕니다.",
        "Time 3. H blocks on the lock L holds, and M, just arrived at 20, runs.",
      ],
      [
        "시각 7. 잠금과 상관없는 M 이 4 를 다 쓰고서야 L 이 다시 돕니다.",
        "Time 7. Only after M, which never touches the lock, uses all 4 does L run again.",
      ],
      [
        "시각 10. L 이 잠금을 놓자 H 가 넘겨받아 바로 돕니다.",
        "Time 10. L releases the lock; H takes it over and runs at once.",
      ],
      [
        "시각 12. H 가 끝나고 L 이 남은 일을 합니다.",
        "Time 12. H finishes and L does its remaining work.",
      ],
      ["시각 13. 모두 끝났습니다.", "Time 13. All done."],
    ],
    [
      "H 가 잠금을 기다린 7 가운데 4 는 상관없는 M 몫입니다. 이것이 우선순위 역전입니다.",
      "Of the 7 that H waited for the lock, 4 went to the unrelated M. That is priority inversion.",
    ],
  );

  const inherit = build(
    true,
    [
      [
        "시각 0. 이번에는 잠금이 우선순위 상속을 씁니다. L 이 돕니다.",
        "Time 0. This time the lock uses priority inheritance. L runs.",
      ],
      [
        "시각 1. L 이 잠금을 잡고 임계 구역에 들어갑니다.",
        "Time 1. L takes the lock and enters its critical section.",
      ],
      ["시각 2. 30 인 H 가 와서 L 을 밀어냅니다.", "Time 2. H arrives at 30 and preempts L."],
      [
        "시각 3. H 가 잠금에 막히자 L 이 H 의 30 을 물려받습니다. M 은 기다립니다.",
        "Time 3. When H blocks on the lock, L inherits H's 30. M has to wait.",
      ],
      [
        "시각 6. L 이 잠금을 놓고 10 으로 돌아갑니다. H 가 잠금을 받아 돕니다.",
        "Time 6. L releases the lock and drops back to 10. H takes the lock and runs.",
      ],
      [
        "시각 8. H 가 끝났습니다. 잠금을 기다린 시간은 3 뿐입니다. 이제 M 이 돕니다.",
        "Time 8. H finishes, having waited only 3 for the lock. Now M runs.",
      ],
      [
        "시각 12. M 이 끝나고 L 이 남은 일을 합니다.",
        "Time 12. M finishes and L does its remaining work.",
      ],
      ["시각 13. 모두 끝났습니다.", "Time 13. All done."],
    ],
    [
      "H 의 잠금 대기가 7 에서 3 으로 줄었습니다. M 이 끼어들 틈이 없었습니다.",
      "H's wait for the lock fell from 7 to 3. M never got a chance to cut in.",
    ],
  );

  return [
    { label: say("상속 없음", "No inheritance"), frames: none },
    { label: say("우선순위 상속", "Priority inheritance"), frames: inherit },
  ];
}
