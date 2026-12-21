// CAS: 잠그지 않고 바꾸기 (OS-011). 공유 변수 count 하나에 스레드 여럿이 1 씩 더한다.
//   CAS 고리: old = count, new = old + 1, CAS(count, old, new). count 가 아직 old 이면 new 로 바꾸고 성공,
//            아니면 값을 바꾸지 않고 지금 값을 old 로 돌려준다(x86 의 lock cmpxchg 가 그렇게 한다, SDM 2A CMPXCHG). 실패하면 다시.
//   fetch-and-add: 읽고 더하고 쓰기를 한 명령으로 (lock xadd). 옛 값을 돌려준다
// 시나리오 셋: 스레드 둘의 CAS(한 번 실패), 스레드 셋의 CAS(실패가 늘어남), 같은 셋의 fetch-and-add(실패 없음).
// 스레드가 무엇을 할지는 시나리오가 정한 차례(script)대로 하고, 값은 Shared 가 실제로 계산한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type CasMode = "cas" | "faa";
export type Act = "read" | "compute" | "cas" | "xadd";

export interface CasThread {
  name: string;
  old: number | null;
  next: number | null;
  /** 마지막 CAS 나 xadd 의 결과 */
  result: "ok" | "fail" | null;
  /** CAS 나 xadd 를 한 횟수 */
  tries: number;
  /** 이 단계에 한 일들. 읽기와 계산을 한 단계에 하기도 해서 차례대로 모두 남긴다 */
  acts: readonly Act[];
}

export interface CasState {
  mode: CasMode;
  threads: readonly CasThread[];
  count: number;
  /** 지금까지 실패한 CAS 수 */
  fails: number;
  /** 이 단계에 count 가 바뀌었나 */
  changed: boolean;
  summary: boolean;
}

/** 메모리의 공유 변수 하나와 그 위의 원자적 명령 둘 */
export class Shared {
  constructor(public value: number) {}

  /** lock cmpxchg: 같으면 바꾸고 성공, 다르면 지금 값을 돌려준다 */
  cas(expected: number, desired: number): { ok: boolean; current: number } {
    if (this.value === expected) {
      this.value = desired;
      return { ok: true, current: expected };
    }
    return { ok: false, current: this.value };
  }

  /** lock xadd: 더하고 옛 값을 돌려준다 */
  fetchAdd(delta: number): number {
    const old = this.value;
    this.value += delta;
    return old;
  }
}

export function describe(s: CasState): string {
  return `${s.mode} | count ${s.count}${s.changed ? " (changed)" : ""} | fails ${s.fails} | ${s.threads
    .map(
      (t) =>
        `${t.name} old ${t.old ?? "?"} new ${t.next ?? "?"} ${t.result ?? "-"} tries ${t.tries}${
          t.acts.length ? ` ${t.acts.join("+")}` : ""
        }`,
    )
    .join(" | ")}${s.summary ? " | summary" : ""}`;
}

/** 스레드들과 공유 변수를 돌리며 모습을 찍는다 */
class Run {
  readonly frames: Frame<CasState>[] = [];
  readonly shared = new Shared(0);
  readonly threads: CasThread[];
  fails = 0;
  changed = false;

  constructor(
    readonly mode: CasMode,
    n: number,
    readonly say: (ko: string, en: string) => string,
  ) {
    this.threads = Array.from({ length: n }, (_, i) => ({
      name: `T${i + 1}`,
      old: null,
      next: null,
      result: null,
      tries: 0,
      acts: [],
    }));
  }

  /** 한 단계에 여러 스레드가 할 일. 차례대로 실행한다 */
  step(acts: readonly [number, Act][]) {
    this.changed = false;
    const done: Act[][] = this.threads.map(() => []);
    for (const [i, act] of acts) {
      const t = this.threads[i];
      done[i].push(act);
      if (act === "read") {
        t.old = this.shared.value;
        t.next = null;
        t.result = null;
      } else if (act === "compute") {
        t.next = t.old! + 1;
        t.result = null;
      } else if (act === "cas") {
        const r = this.shared.cas(t.old!, t.next!);
        t.tries += 1;
        t.result = r.ok ? "ok" : "fail";
        if (r.ok) this.changed = true;
        else {
          this.fails += 1;
          t.old = r.current;
          t.next = null;
        }
      } else {
        t.old = this.shared.fetchAdd(1);
        t.next = t.old + 1;
        t.tries += 1;
        t.result = "ok";
        this.changed = true;
      }
    }
    this.threads.forEach((t, i) => (t.acts = done[i]));
  }

  shot(ko: string, en: string, summary = false) {
    this.frames.push({
      state: {
        mode: this.mode,
        threads: this.threads.map((t) => ({ ...t, acts: [...t.acts] })),
        count: this.shared.value,
        fails: this.fails,
        changed: this.changed,
        summary,
      },
      caption: this.say(ko, en),
    });
  }

  get tries() {
    return this.threads.reduce((a, t) => a + t.tries, 0);
  }
}

export function scenarios(locale: Locale): Scenario<CasState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  // 1. 스레드 둘: T2 가 한 번 실패하고 다시 해서 성공한다
  const two = (): Frame<CasState>[] => {
    const r = new Run("cas", 2, say);
    r.shot(
      "count 는 0 입니다. T1 과 T2 가 CAS 로 1 씩 더합니다.",
      "count is 0. T1 and T2 each add 1 using compare-and-swap.",
    );
    r.step([
      [0, "read"],
      [0, "compute"],
    ]);
    r.shot(
      "T1 이 count 를 읽어 old = 0, 바꿀 값 new = 1 을 정합니다.",
      "T1 reads count into old = 0 and works out new = 1.",
    );
    r.step([
      [1, "read"],
      [1, "compute"],
    ]);
    r.shot(
      "T2 도 같은 0 을 읽어 old = 0, new = 1 입니다.",
      "T2 reads the same 0, so it also has old = 0 and new = 1.",
    );
    r.step([[0, "cas"]]);
    r.shot(
      "T1 의 CAS: count 가 아직 0 이라 1 로 바꾸고 성공합니다.",
      "T1's CAS: count is still 0, so it becomes 1 and the CAS succeeds.",
    );
    r.step([[1, "cas"]]);
    r.shot(
      "T2 의 CAS: count 가 0 이 아니라 1 입니다. 바꾸지 않고 실패하며 1 을 돌려줍니다.",
      "T2's CAS: count is 1, not 0. Nothing changes; the CAS fails and hands back 1.",
    );
    r.step([[1, "compute"]]);
    r.shot(
      "T2 는 받은 1 을 old 로 두고 new = 2 를 다시 계산합니다.",
      "T2 takes the returned 1 as old and recomputes new = 2.",
    );
    r.step([[1, "cas"]]);
    r.shot(
      "다시 한 CAS: count 가 1 그대로라 2 로 바뀝니다.",
      "The retried CAS finds count still at 1 and sets it to 2.",
    );
    r.shot(
      `count = ${r.shared.value}, 실패 ${r.fails} 번. 실패한 쪽은 잠금 없이 다시 해서 맞췄습니다.`,
      `count = ${r.shared.value} with ${r.fails} failure. The loser simply retried, no lock involved.`,
      true,
    );
    return r.frames;
  };

  // 2. 스레드 셋: 한 번에 하나만 이기고 나머지는 모두 다시 한다
  const three = (): Frame<CasState>[] => {
    const r = new Run("cas", 3, say);
    r.shot(
      "이번에는 세 스레드가 같은 count 에 CAS 로 1 씩 더합니다.",
      "Now three threads add 1 to the same count with CAS.",
    );
    r.step([
      [0, "read"],
      [1, "read"],
      [2, "read"],
      [0, "compute"],
      [1, "compute"],
      [2, "compute"],
    ]);
    r.shot(
      "셋 모두 0 을 읽어 old = 0, new = 1 입니다.",
      "All three read 0, so each has old = 0 and new = 1.",
    );
    r.step([[0, "cas"]]);
    r.shot("T1 의 CAS 가 먼저 성공해 count 는 1 입니다.", "T1's CAS wins first: count is 1.");
    r.step([
      [1, "cas"],
      [2, "cas"],
    ]);
    r.shot(
      "T2 와 T3 의 CAS 는 둘 다 실패하고 지금 값 1 을 받습니다.",
      "The CAS of T2 and of T3 both fail, and each gets back the current 1.",
    );
    r.step([
      [1, "compute"],
      [2, "compute"],
    ]);
    r.shot("둘 다 new = 2 를 다시 계산합니다.", "Both recompute new = 2.");
    r.step([[1, "cas"]]);
    r.shot("T2 가 이겨 count 는 2 입니다.", "T2 wins this round: count is 2.");
    r.step([[2, "cas"]]);
    r.shot(
      "T3 은 또 실패합니다. 이번에 받은 값은 2 입니다.",
      "T3 fails again. This time it gets back 2.",
    );
    r.step([[2, "compute"]]);
    r.shot("T3 이 new = 3 을 계산합니다.", "T3 computes new = 3.");
    r.step([[2, "cas"]]);
    r.shot(
      "세 번째 시도에서 T3 이 성공해 count 는 3 입니다.",
      "On its third try T3 succeeds: count is 3.",
    );
    r.shot(
      `세 번 더하는 데 CAS 를 ${r.tries} 번 했고 ${r.fails} 번 실패했습니다.`,
      `Three additions took ${r.tries} CAS attempts, ${r.fails} of which failed.`,
      true,
    );
    return r.frames;
  };

  // 3. fetch-and-add: 같은 셋이 lock xadd 로 더한다
  const faa = (): Frame<CasState>[] => {
    const r = new Run("faa", 3, say);
    r.shot(
      "같은 세 스레드가 이번에는 fetch-and-add 로 더합니다.",
      "The same three threads now add with fetch-and-add.",
    );
    r.step([[0, "xadd"]]);
    r.shot(
      "T1 의 lock xadd 가 0 을 돌려받고 count 를 1 로 만듭니다.",
      "T1's lock xadd gets back 0 and makes count 1.",
    );
    r.step([[1, "xadd"]]);
    r.shot(
      "동시에 해도 잠금 명령은 차례로 일어납니다. T2 는 1 을 받습니다.",
      "Even when issued together, locked instructions happen one at a time. T2 gets 1.",
    );
    r.step([[2, "xadd"]]);
    r.shot("T3 은 2 를 받고 count 는 3 입니다.", "T3 gets 2 and count is 3.");
    r.shot(
      `시도 ${r.tries} 번에 실패 ${r.fails} 번. 읽고 더하고 쓰기가 명령 하나라 끼어들 틈이 없습니다.`,
      `${r.tries} attempts, ${r.fails} failures. Read, add and write are one instruction, so nothing gets in between.`,
      true,
    );
    return r.frames;
  };

  return [
    { label: say("스레드 둘", "Two threads"), frames: two() },
    { label: say("스레드 셋", "Three threads"), frames: three() },
    { label: say("fetch-and-add", "Fetch-and-add"), frames: faa() },
  ];
}
