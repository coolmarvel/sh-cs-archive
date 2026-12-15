// 경쟁 상태와 뮤텍스 장면 (OS-011). 스레드 둘과 공유 변수 count 하나뿐인 작은 기계를 정해진 순서표대로 실제로 돌린다.
// - 끼어들기: count++ 를 읽기, 더하기, 쓰기 세 줄로 나눠, T2 가 T1 의 읽기와 쓰기 사이에 끼어들면 증가 하나를 잃는다.
// - 뮤텍스: 세 줄을 lock() 과 unlock() 사이에 두면, 주인이 있는 잠금을 만난 T2 는 기다리는 줄에서 멈췄다가
//   unlock 에 깨어나 잠금을 얻는다.
// - CAS: 잠금 없이 compareAndSet 으로 "읽은 값 그대로일 때만" 바꾸고, 실패하면 다시 읽는다.
// 자바로 치면 스레드 스케줄러를 손으로 돌리는 작은 인터프리터 클래스를 한 명령마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type RaceScenario = "interleave" | "mutex" | "cas";
export const SCENARIOS: readonly RaceScenario[] = ["interleave", "mutex", "cas"];

export const SCENARIO_LABELS: Record<Locale, Record<RaceScenario, string>> = {
  ko: { interleave: "끼어들기", mutex: "뮤텍스", cas: "CAS" },
  en: { interleave: "Interleaving", mutex: "Mutex", cas: "CAS" },
};

export type ThreadName = "T1" | "T2";
export const THREADS: readonly ThreadName[] = ["T1", "T2"];

/** 두 스레드가 함께 실행하는 코드 (줄 번호는 1부터) */
export const CODE: Record<RaceScenario, readonly string[]> = {
  interleave: ["int r = count;", "r = r + 1;", "count = r;"],
  mutex: ["lock.lock();", "int r = count;", "r = r + 1;", "count = r;", "lock.unlock();"],
  cas: ["int r;", "do {", "    r = count.get();", "} while (!count.compareAndSet(r, r + 1));"],
};

export type Op = "load" | "add" | "store" | "lock" | "unlock" | "get" | "cas";
interface Instr {
  op: Op;
  /** CODE 의 줄 번호 (1부터) */
  line: number;
}
const PROGRAM: Record<RaceScenario, readonly Instr[]> = {
  interleave: [
    { op: "load", line: 1 },
    { op: "add", line: 2 },
    { op: "store", line: 3 },
  ],
  mutex: [
    { op: "lock", line: 1 },
    { op: "load", line: 2 },
    { op: "add", line: 3 },
    { op: "store", line: 4 },
    { op: "unlock", line: 5 },
  ],
  cas: [
    { op: "get", line: 3 },
    { op: "cas", line: 4 },
  ],
};

/** 코드 줄(1부터)이 하는 일. 장면이 읽기와 쓰기 화살표를 고를 때 쓴다 */
export function opAt(scenario: RaceScenario, line: number | null): Op | null {
  if (line === null) return null;
  return PROGRAM[scenario].find((i) => i.line === line)?.op ?? null;
}

/** 시나리오마다 한 단계에 움직이는 스레드의 순서표 */
export const SCHEDULE: Record<RaceScenario, readonly ThreadName[]> = {
  interleave: ["T1", "T2", "T1", "T1", "T2", "T2"],
  mutex: ["T1", "T1", "T2", "T1", "T1", "T1", "T2", "T2", "T2", "T2", "T2"],
  cas: ["T1", "T2", "T1", "T2", "T2", "T2"],
};

export type ThreadStatus = "ready" | "running" | "blocked" | "done";
export interface ThreadView {
  name: ThreadName;
  /** 다음에 실행할 줄 (1부터). 끝났으면 null */
  next: number | null;
  /** 이번 단계에 실행한(또는 실행하려다 멈춘) 줄. 이번에 움직이지 않았으면 null */
  ran: number | null;
  /** 지역 변수 r. 아직 읽지 않았으면 null */
  r: number | null;
  status: ThreadStatus;
}

export interface LockView {
  /** 잠금의 주인. 비어 있으면 null */
  owner: ThreadName | null;
  /** 잠금을 기다리며 멈춘 스레드 (먼저 온 순서) */
  waiting: readonly ThreadName[];
}

export interface CasView {
  thread: ThreadName;
  /** compareAndSet 이 기대한 값 (스레드가 읽어 둔 r) */
  expected: number;
  /** 그 순간 count 의 실제 값 */
  actual: number;
  ok: boolean;
}

export interface RaceState {
  scenario: RaceScenario;
  threads: readonly ThreadView[];
  count: number;
  /** 뮤텍스 시나리오의 잠금. 다른 시나리오는 null */
  lock: LockView | null;
  /** 이번 단계의 compareAndSet 결과. 없으면 null */
  cas: CasView | null;
  /** 끝난 증가의 수 (count++ 를 마친 스레드 수). count 보다 크면 그만큼 잃었다 */
  finished: number;
  /** 이번 단계에 바뀐 칸: count, finished, lock.owner, lock.waiting, cas, T1.r, T1.next, T1.status, ... */
  changed: readonly string[];
}

/** 잃어버린 증가의 수 */
export const lost = (s: RaceState) => s.finished - s.count;

// ---------------------------------------------------------------- 문구

const CAPTIONS: Record<Locale, Record<RaceScenario, readonly string[]>> = {
  ko: {
    interleave: [
      "count 는 0 에서 시작합니다. 두 스레드 T1, T2 가 같은 코드 count++ 를 한 번씩 실행합니다. count++ 는 읽기, 더하기, 쓰기 세 줄로 나뉩니다.",
      "T1 이 count 를 읽어 자기 지역 변수 r 에 0 을 담습니다.",
      "T1 이 1 을 더하기 전에 스레드가 바뀌어 T2 도 count 를 읽습니다. T1 이 아직 쓰지 않았으므로 T2 의 r 도 0 입니다.",
      "T1 이 자기 r 을 1 로 바꿉니다. r 은 지역 변수라서 count 는 아직 0 그대로입니다.",
      "T1 이 r 의 값 1 을 count 에 씁니다. T1 의 증가는 끝났고 count 는 1 입니다.",
      "T2 가 자기 r 을 1 로 바꿉니다. T2 는 T1 이 쓴 1 을 모른 채 처음 읽은 0 에 1 을 더했습니다.",
      "T2 가 1 을 count 에 씁니다. 두 스레드 모두 증가를 마쳤지만 count 는 2 가 아니라 1 입니다. T1 의 증가 하나를 잃었습니다(lost update).",
    ],
    mutex: [
      "count 는 0 이고 잠금 lock 은 비어 있습니다. 두 스레드는 읽기, 더하기, 쓰기 세 줄을 lock.lock() 과 lock.unlock() 사이에 두었습니다.",
      "T1 이 lock.lock() 을 부릅니다. 잠금이 비어 있으므로 T1 이 주인이 되고 다음 줄로 갑니다.",
      "T1 이 count 를 읽어 r 에 0 을 담습니다.",
      "여기서 T2 로 바뀌어도 T2 는 count 를 읽지 못합니다. 주인이 T1 이라 T2 의 lock.lock() 은 돌아오지 않고, T2 는 기다리는 줄에 서서 멈춥니다(blocked).",
      "T1 이 r 을 1 로 바꿉니다. T2 는 여전히 기다립니다.",
      "T1 이 1 을 count 에 씁니다.",
      "T1 이 lock.unlock() 으로 잠금을 놓습니다. 잠금이 비고 기다리던 T2 가 깨어납니다. T1 은 끝났습니다.",
      "깨어난 T2 의 lock.lock() 이 이번에는 잠금을 얻고 돌아옵니다. 이제 주인은 T2 입니다.",
      "T2 가 count 를 읽습니다. T1 이 잠금을 놓기 전에 쓴 1 이 보이므로 r 은 1 입니다.",
      "T2 가 r 을 2 로 바꿉니다.",
      "T2 가 2 를 count 에 씁니다.",
      "T2 가 잠금을 놓고 끝납니다. 두 증가가 모두 남아 count 는 2 입니다. 그 대신 T2 는 T1 이 끝날 때까지 기다렸습니다.",
    ],
    cas: [
      "count 는 AtomicInteger 이고 0 에서 시작합니다. 두 스레드는 잠금 없이 읽고, compareAndSet 으로 읽은 값이 그대로일 때만 바꾸기를 시도합니다.",
      "T1 이 count.get() 으로 0 을 읽어 r 에 담습니다.",
      "T2 도 0 을 읽습니다. 여기까지는 끼어들기 시나리오와 같습니다.",
      "T1 이 compareAndSet(0, 1) 을 부릅니다. count 가 기대한 0 그대로이므로 한 번에 1 로 바뀌고 true 가 돌아옵니다. T1 은 끝났습니다.",
      "T2 가 compareAndSet(0, 1) 을 부릅니다. count 는 이미 1 이라 기대한 0 과 다르므로 아무것도 바꾸지 않고 false 가 돌아옵니다. T2 는 반복문 처음으로 돌아갑니다.",
      "T2 가 count 를 다시 읽습니다. 이번에는 1 입니다.",
      "T2 가 compareAndSet(1, 2) 를 부르고 성공합니다. count 는 2 입니다. 아무도 멈춰 기다리지 않았고, 진 쪽이 한 번 더 시도했습니다.",
    ],
  },
  en: {
    interleave: [
      "count starts at 0. Two threads, T1 and T2, each run the same count++ once. count++ splits into three lines: read, add and write.",
      "T1 reads count and puts 0 into its local variable r.",
      "Before T1 adds 1, the scheduler switches threads and T2 reads count too. T1 has not written yet, so T2's r is also 0.",
      "T1 changes its r to 1. r is a local variable, so count is still 0.",
      "T1 writes the value 1 from r into count. T1's increment is done and count is 1.",
      "T2 changes its r to 1. T2 added 1 to the 0 it read first, without knowing about the 1 that T1 wrote.",
      "T2 writes 1 into count. Both threads finished their increment, but count is 1, not 2. T1's increment is lost (a lost update).",
    ],
    mutex: [
      "count is 0 and lock is free. Both threads put the three lines, read, add and write, between lock.lock() and lock.unlock().",
      "T1 calls lock.lock(). The lock is free, so T1 becomes its owner and moves on.",
      "T1 reads count and puts 0 into r.",
      "Even if the scheduler switches to T2 here, T2 cannot read count. T1 owns the lock, so T2's lock.lock() does not return; T2 joins the waiting line and blocks.",
      "T1 changes r to 1. T2 is still waiting.",
      "T1 writes 1 into count.",
      "T1 releases the lock with lock.unlock(). The lock is free and the waiting T2 wakes up. T1 is done.",
      "This time the lock.lock() of the woken T2 gets the lock and returns. T2 is now the owner.",
      "T2 reads count. It sees the 1 that T1 wrote before releasing the lock, so r is 1.",
      "T2 changes r to 2.",
      "T2 writes 2 into count.",
      "T2 releases the lock and is done. Both increments are kept and count is 2. The price: T2 waited until T1 was done.",
    ],
    cas: [
      "count is an AtomicInteger starting at 0. Both threads read without a lock and use compareAndSet to replace the value only if it is still what they read.",
      "T1 reads 0 with count.get() and puts it into r.",
      "T2 reads 0 too. So far this is the same as the Interleaving scenario.",
      "T1 calls compareAndSet(0, 1). count is still the expected 0, so it becomes 1 in one step and true is returned. T1 is done.",
      "T2 calls compareAndSet(0, 1). count is already 1, not the expected 0, so nothing changes and false is returned. T2 goes back to the top of the loop.",
      "T2 reads count again. This time it is 1.",
      "T2 calls compareAndSet(1, 2) and succeeds. count is 2. Nobody stopped to wait; the thread that lost simply tried once more.",
    ],
  },
};
export const RACE_CAPTIONS = CAPTIONS;

// ---------------------------------------------------------------- 기계

interface ThreadCtx {
  name: ThreadName;
  /** PROGRAM 의 다음 명령 위치. 끝났으면 PROGRAM 길이 */
  pc: number;
  r: number | null;
  blocked: boolean;
}

/** 스레드 둘과 count 하나, (뮤텍스면) 잠금 하나 */
export class RaceMachine {
  readonly program: readonly Instr[];
  count = 0;
  finished = 0;
  owner: ThreadName | null = null;
  waiting: ThreadName[] = [];
  cas: CasView | null = null;
  readonly threads: ThreadCtx[];

  constructor(readonly scenario: RaceScenario) {
    this.program = PROGRAM[scenario];
    this.threads = THREADS.map((name) => ({ name, pc: 0, r: null, blocked: false }));
  }

  thread(name: ThreadName): ThreadCtx {
    const t = this.threads.find((x) => x.name === name);
    if (!t) throw new Error(name);
    return t;
  }

  done(t: ThreadCtx) {
    return t.pc >= this.program.length;
  }

  /** name 의 다음 명령 하나를 실행하고 그 줄을 돌려준다 */
  step(name: ThreadName): number {
    const t = this.thread(name);
    if (this.done(t)) throw new Error(`${name} 은 이미 끝났다`);
    if (t.blocked) throw new Error(`${name} 은 잠금을 기다리며 멈춰 있다`);
    const ins = this.program[t.pc];
    this.cas = null;
    switch (ins.op) {
      case "load":
      case "get":
        t.r = this.count;
        t.pc++;
        break;
      case "add":
        t.r = (t.r ?? 0) + 1;
        t.pc++;
        break;
      case "store":
        this.count = t.r ?? 0;
        this.finished++;
        t.pc++;
        break;
      case "lock":
        if (this.owner === null) {
          this.owner = name;
          t.pc++;
        } else {
          // 주인이 있으면 lock() 은 돌아오지 않는다: 같은 줄에 머문 채 기다리는 줄에 선다
          t.blocked = true;
          this.waiting.push(name);
        }
        break;
      case "unlock": {
        if (this.owner !== name) throw new Error(`${name} 은 잠금의 주인이 아니다`);
        this.owner = null;
        // 잠금이 비면 기다리던 스레드를 깨운다. 깨어난 스레드는 다음 차례에 lock() 을 다시 시도한다
        const woken = this.waiting.shift();
        if (woken) this.thread(woken).blocked = false;
        t.pc++;
        break;
      }
      case "cas": {
        const expected = t.r ?? 0;
        const ok = this.count === expected;
        this.cas = { thread: name, expected, actual: this.count, ok };
        if (ok) {
          this.count = expected + 1;
          this.finished++;
          t.pc++;
        } else {
          // 실패하면 반복문 처음(get)으로 돌아간다
          t.pc = this.program.findIndex((i) => i.op === "get");
        }
        break;
      }
    }
    return ins.line;
  }

  view(acting: ThreadName | null, ran: number | null): ThreadView[] {
    return this.threads.map((t) => {
      const status: ThreadStatus = this.done(t)
        ? "done"
        : t.blocked
          ? "blocked"
          : t.name === acting
            ? "running"
            : "ready";
      return {
        name: t.name,
        next: this.done(t) ? null : this.program[t.pc].line,
        ran: t.name === acting ? ran : null,
        r: t.r,
        status,
      };
    });
  }
}

/** 바뀐 칸을 찾으려고 상태를 칸 이름과 글자로 펼친다 */
function cells(s: Omit<RaceState, "changed">): Map<string, string> {
  const m = new Map<string, string>();
  m.set("count", String(s.count));
  m.set("finished", String(s.finished));
  for (const t of s.threads) {
    m.set(`${t.name}.r`, String(t.r));
    m.set(`${t.name}.next`, String(t.next));
    m.set(`${t.name}.status`, t.status);
  }
  if (s.lock) {
    m.set("lock.owner", String(s.lock.owner));
    m.set("lock.waiting", s.lock.waiting.join(","));
  }
  m.set("cas", s.cas ? `${s.cas.thread}:${s.cas.expected}:${s.cas.actual}:${s.cas.ok}` : "");
  return m;
}

export function raceFrames(scenario: RaceScenario, locale: Locale): Frame<RaceState>[] {
  const m = new RaceMachine(scenario);
  const captions = CAPTIONS[locale][scenario];
  const schedule = SCHEDULE[scenario];
  if (captions.length !== schedule.length + 1)
    throw new Error(`${scenario}: 설명 ${captions.length}개, 단계 ${schedule.length + 1}개`);
  const frames: Frame<RaceState>[] = [];
  let prev: Map<string, string> | null = null;
  const snap = (acting: ThreadName | null, ran: number | null, caption: string) => {
    const base: Omit<RaceState, "changed"> = {
      scenario,
      threads: m.view(acting, ran),
      count: m.count,
      lock: scenario === "mutex" ? { owner: m.owner, waiting: [...m.waiting] } : null,
      cas: m.cas && { ...m.cas },
      finished: m.finished,
    };
    const now = cells(base);
    const changed = prev ? [...now].filter(([k, v]) => prev?.get(k) !== v).map(([k]) => k) : [];
    prev = now;
    frames.push({ state: { ...base, changed }, caption, line: ran ?? undefined });
  };
  snap(null, null, captions[0]);
  schedule.forEach((name, i) => {
    const line = m.step(name);
    snap(name, line, captions[i + 1]);
  });
  return frames;
}

/** 장면 요약 (스크린 리더와 e2e): count, 끝난 증가, 스레드마다 상태와 다음 줄과 r, 잠금, CAS */
export function stateLine(s: RaceState): string {
  const parts = [`count=${s.count} finished=${s.finished}`];
  for (const t of s.threads)
    parts.push(`${t.name} ${t.status} next=${t.next ?? "-"} r=${t.r ?? "-"}`);
  if (s.lock) parts.push(`lock=${s.lock.owner ?? "-"} wait=${s.lock.waiting.join(",") || "-"}`);
  if (s.cas)
    parts.push(
      `cas ${s.cas.thread} ${s.cas.expected}${s.cas.ok ? "==" : "!="}${s.cas.actual} ${s.cas.ok ? "ok" : "fail"}`,
    );
  return parts.join("; ");
}
