// 쓴 차례와 보이는 차례 (OS-011). CPU 둘에 저장 버퍼가 하나씩 있고 메모리는 하나다(x86 의 모형, Intel SDM 3A 11.2, 14.10).
//   쓰기(store)  는 먼저 그 CPU 의 저장 버퍼에 들어가고, 나중에 차례대로 메모리로 빠진다(drain)
//   읽기(load)   는 자기 버퍼에 같은 주소가 있으면 그 값을(store forwarding), 없으면 메모리를 읽는다. 남의 버퍼는 보지 못한다
//   mfence       는 자기 버퍼를 다 비운 뒤에야 다음 명령으로 간다
//   잠금 명령    (lock cmpxchg, xchg) 은 자기 버퍼를 비운 뒤 메모리를 한 번에 읽고 바꾼다
// 시나리오 셋: 저장 버퍼 시험에서 둘 다 0, mfence 를 넣으면 0, 0 이 없음, 잠그기와 풀기로 data = 42 가 보임.
// Machine 은 메모리 표 하나와 저장 버퍼 줄 둘을 들고, 장면은 단계마다 그 모습을 찍어 그린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Mode = "sb" | "fence" | "lock";
export type CpuId = 0 | 1;

export interface Pending {
  name: string;
  value: number;
}

export interface CpuView {
  /** 이 CPU 에서 도는 스레드 */
  thread: string;
  /** 차례대로 실행할 명령 */
  lines: readonly string[];
  /** 끝낸 명령 수 */
  done: number;
  /** 이 단계에 실행한 명령의 자리. 없으면 -1 */
  at: number;
  /** 막혀서 기다리는 중인가 (lock 이 잠겨 있을 때) */
  waiting: boolean;
  /** 읽은 값을 담는 레지스터. 읽기가 없는 스레드는 null */
  reg: { name: string; value: number | null } | null;
  /** 아직 메모리에 닿지 않은 쓰기 */
  buffer: readonly Pending[];
}

export interface MoState {
  mode: Mode;
  cpus: readonly [CpuView, CpuView];
  /** 메모리의 칸. m 은 잠금 낱말(0 풀림, 1 잠김) */
  memory: readonly Pending[];
  /** 이 단계에 값이 바뀐 메모리 칸 */
  changed: readonly string[];
  /** 이 단계에 메모리에서 읽은 것 */
  read: { cpu: CpuId; name: string } | null;
  /** 이 단계에 버퍼가 빠진 CPU */
  drained: readonly CpuId[];
  /** 풀기에서 다음 잠그기로 이어진 앞뒤 관계를 그린다 */
  sync: boolean;
  /** 끝 단계의 결과 */
  result: string | null;
}

/** 저장 버퍼 둘과 메모리 하나 */
export class Machine {
  readonly memory = new Map<string, number>();
  readonly buffers: [Pending[], Pending[]] = [[], []];

  constructor(init: Record<string, number>) {
    for (const [k, v] of Object.entries(init)) this.memory.set(k, v);
  }

  get(name: string): number {
    const v = this.memory.get(name);
    if (v === undefined) throw new Error(`no memory cell ${name}`);
    return v;
  }

  /** 쓰기는 버퍼 끝에 들어간다 */
  store(cpu: CpuId, name: string, value: number) {
    this.buffers[cpu].push({ name, value });
  }

  /** 읽기: 자기 버퍼에 같은 주소가 있으면 가장 나중 것, 없으면 메모리 */
  load(cpu: CpuId, name: string): { value: number; from: "buffer" | "memory" } {
    const mine = this.buffers[cpu].filter((p) => p.name === name);
    if (mine.length) return { value: mine[mine.length - 1].value, from: "buffer" };
    return { value: this.get(name), from: "memory" };
  }

  /** 버퍼의 맨 앞 하나를 메모리로 (쓴 차례대로) */
  drainOne(cpu: CpuId): Pending | undefined {
    const p = this.buffers[cpu].shift();
    if (p) this.memory.set(p.name, p.value);
    return p;
  }

  drainAll(cpu: CpuId): Pending[] {
    const out: Pending[] = [];
    while (this.buffers[cpu].length) out.push(this.drainOne(cpu)!);
    return out;
  }

  /** mfence: 앞의 쓰기가 모두 메모리에 닿아야 다음으로 간다 */
  fence(cpu: CpuId): Pending[] {
    return this.drainAll(cpu);
  }

  /** lock cmpxchg: 버퍼를 비우고, 메모리 값이 기대와 같으면 바꾼다 */
  lockedCas(cpu: CpuId, name: string, expect: number, value: number): boolean {
    this.drainAll(cpu);
    if (this.get(name) !== expect) return false;
    this.memory.set(name, value);
    return true;
  }

  /** xchg: 버퍼를 비우고, 새 값을 넣으며 옛 값을 돌려준다 */
  lockedXchg(cpu: CpuId, name: string, value: number): number {
    this.drainAll(cpu);
    const old = this.get(name);
    this.memory.set(name, value);
    return old;
  }
}

/**
 * 버퍼 없이 명령 넷을 한 줄로 섞은 모든 차례(순차 일관성)에서 나오는 (r1, r2). 저장 버퍼 시험의 비교 기준이다.
 * T1: x = 1; r1 = y   T2: y = 1; r2 = x
 */
export function interleavedResults(): string[] {
  const out = new Set<string>();
  const walk = (i: number, j: number, mem: { x: number; y: number }, r1: number, r2: number) => {
    if (i === 2 && j === 2) {
      out.add(`${r1},${r2}`);
      return;
    }
    if (i < 2) {
      if (i === 0) walk(1, j, { ...mem, x: 1 }, r1, r2);
      else walk(2, j, mem, mem.y, r2);
    }
    if (j < 2) {
      if (j === 0) walk(i, 1, { ...mem, y: 1 }, r1, r2);
      else walk(i, 2, mem, r1, mem.x);
    }
  };
  walk(0, 0, { x: 0, y: 0 }, -1, -1);
  return [...out].sort();
}

export function describe(s: MoState): string {
  const cpu = (c: CpuView, i: number) =>
    `CPU ${i} ${c.thread} done ${c.done}/${c.lines.length}${c.at >= 0 ? ` at ${c.lines[c.at]}` : ""}${
      c.waiting ? " waiting" : ""
    } buffer [${c.buffer.map((p) => `${p.name}=${p.value}`).join(",")}]${
      c.reg ? ` ${c.reg.name}=${c.reg.value ?? "?"}` : ""
    }`;
  return `${s.mode} | ${s.cpus.map(cpu).join(" | ")} | memory ${s.memory
    .map((p) => `${p.name}=${p.value}`)
    .join(" ")}${s.read ? ` | read ${s.read.name} by CPU ${s.read.cpu}` : ""}${
    s.drained.length ? ` | drained ${s.drained.join(",")}` : ""
  }${s.sync ? " | unlock then lock" : ""}${s.result ? ` | result ${s.result}` : ""}`;
}

interface ThreadPlan {
  thread: string;
  lines: readonly string[];
  reg: string | null;
}

/** 한 시나리오를 찍는 도우미: 기계의 지금 모습과 스레드의 진행을 상태로 묶는다 */
class Recorder {
  readonly frames: Frame<MoState>[] = [];
  readonly progress: [
    { done: number; reg: number | null; waiting: boolean },
    { done: number; reg: number | null; waiting: boolean },
  ] = [
    { done: 0, reg: null, waiting: false },
    { done: 0, reg: null, waiting: false },
  ];

  constructor(
    readonly mode: Mode,
    readonly m: Machine,
    readonly plans: readonly [ThreadPlan, ThreadPlan],
    readonly order: readonly string[],
    readonly say: (ko: string, en: string) => string,
  ) {}

  shot(
    ko: string,
    en: string,
    extra: Partial<Pick<MoState, "changed" | "read" | "drained" | "sync" | "result">> & {
      at?: [number, number];
    } = {},
  ) {
    const at = extra.at ?? [-1, -1];
    const cpus = this.plans.map((p, i) => ({
      thread: p.thread,
      lines: p.lines,
      done: this.progress[i].done,
      at: at[i],
      waiting: this.progress[i].waiting,
      reg: p.reg ? { name: p.reg, value: this.progress[i].reg } : null,
      buffer: this.m.buffers[i].map((b) => ({ ...b })),
    })) as unknown as [CpuView, CpuView];
    this.frames.push({
      state: {
        mode: this.mode,
        cpus,
        memory: this.order.map((name) => ({ name, value: this.m.get(name) })),
        changed: extra.changed ?? [],
        read: extra.read ?? null,
        drained: extra.drained ?? [],
        sync: extra.sync ?? false,
        result: extra.result ?? null,
      },
      caption: this.say(ko, en),
    });
  }

  /** 명령 하나를 끝낸 것으로 센다. 이 단계에 실행한 자리를 돌려준다 */
  step(cpu: CpuId): [number, number] {
    const at: [number, number] = [-1, -1];
    at[cpu] = this.progress[cpu].done;
    this.progress[cpu].done += 1;
    return at;
  }
}

export function scenarios(locale: Locale): Scenario<MoState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  // 1. 저장 버퍼 시험: 둘 다 0 을 읽는다
  const sb = (): Frame<MoState>[] => {
    const m = new Machine({ x: 0, y: 0 });
    const r = new Recorder(
      "sb",
      m,
      [
        { thread: "T1", lines: ["x = 1", "r1 = y"], reg: "r1" },
        { thread: "T2", lines: ["y = 1", "r2 = x"], reg: "r2" },
      ],
      ["x", "y"],
      say,
    );
    r.shot(
      "x 와 y 는 0 입니다. T1 은 CPU 0, T2 는 CPU 1 에서 동시에 돕니다.",
      "x and y start at 0. T1 runs on CPU 0 and T2 on CPU 1, at the same time.",
    );
    m.store(0, "x", 1);
    r.shot(
      "T1 의 x = 1 은 메모리가 아니라 CPU 0 의 저장 버퍼에 먼저 들어갑니다.",
      "T1's x = 1 goes into CPU 0's store buffer first, not into memory.",
      { at: r.step(0) },
    );
    m.store(1, "y", 1);
    r.shot(
      "T2 의 y = 1 도 CPU 1 의 저장 버퍼에서 기다립니다.",
      "T2's y = 1 also waits in CPU 1's store buffer.",
      { at: r.step(1) },
    );
    const a = m.load(0, "y");
    r.progress[0].reg = a.value;
    r.shot(
      "T1 이 y 를 읽습니다. 자기 버퍼에 y 가 없어 메모리의 0 을 봅니다.",
      "T1 reads y. Its own buffer holds no y, so it gets 0 from memory.",
      { at: r.step(0), read: { cpu: 0, name: "y" } },
    );
    const b = m.load(1, "x");
    r.progress[1].reg = b.value;
    r.shot(
      "T2 도 x 를 읽어 0 을 얻습니다. x = 1 은 아직 CPU 0 의 버퍼에 있습니다.",
      "T2 reads x and also gets 0. The x = 1 is still in CPU 0's buffer.",
      { at: r.step(1), read: { cpu: 1, name: "x" } },
    );
    m.drainAll(0);
    m.drainAll(1);
    r.shot(
      "그제야 두 버퍼가 빠져 메모리는 x = 1, y = 1 이 됩니다.",
      "Only now do both buffers drain, and memory holds x = 1 and y = 1.",
      { changed: ["x", "y"], drained: [0, 1] },
    );
    r.shot(
      "결과는 r1 = 0, r2 = 0. 네 명령을 차례대로 섞어서는 나올 수 없습니다.",
      "The result is r1 = 0, r2 = 0, which no interleaving of the four steps in order can give.",
      { result: `r1 = ${a.value}, r2 = ${b.value}` },
    );
    return r.frames;
  };

  // 2. mfence: 읽기 전에 버퍼를 비운다
  const fence = (): Frame<MoState>[] => {
    const m = new Machine({ x: 0, y: 0 });
    const r = new Recorder(
      "fence",
      m,
      [
        { thread: "T1", lines: ["x = 1", "mfence", "r1 = y"], reg: "r1" },
        { thread: "T2", lines: ["y = 1", "mfence", "r2 = x"], reg: "r2" },
      ],
      ["x", "y"],
      say,
    );
    r.shot(
      "같은 시험에 쓰기와 읽기 사이 mfence 를 넣었습니다. x, y 는 0 입니다.",
      "The same test with an mfence between the write and the read. x and y start at 0.",
    );
    m.store(0, "x", 1);
    r.shot("T1 의 x = 1 이 CPU 0 의 버퍼에 들어갑니다.", "T1's x = 1 enters CPU 0's buffer.", {
      at: r.step(0),
    });
    m.store(1, "y", 1);
    r.shot("T2 의 y = 1 이 CPU 1 의 버퍼에 들어갑니다.", "T2's y = 1 enters CPU 1's buffer.", {
      at: r.step(1),
    });
    m.fence(0);
    r.shot(
      "T1 의 mfence 는 버퍼의 x = 1 이 메모리에 닿을 때까지 기다립니다.",
      "T1's mfence waits until the x = 1 in its buffer has reached memory.",
      { at: r.step(0), changed: ["x"], drained: [0] },
    );
    m.fence(1);
    r.shot(
      "T2 의 mfence 도 y = 1 을 메모리로 보낸 뒤에야 끝납니다.",
      "T2's mfence likewise finishes only after y = 1 is in memory.",
      { at: r.step(1), changed: ["y"], drained: [1] },
    );
    const a = m.load(0, "y");
    r.progress[0].reg = a.value;
    r.shot(
      "이제 T1 이 y 를 읽으면 메모리의 1 을 봅니다.",
      "Now T1 reads y and sees the 1 in memory.",
      { at: r.step(0), read: { cpu: 0, name: "y" } },
    );
    const b = m.load(1, "x");
    r.progress[1].reg = b.value;
    r.shot("T2 가 x 를 읽어도 1 입니다.", "T2 reads x and gets 1 as well.", {
      at: r.step(1),
      read: { cpu: 1, name: "x" },
    });
    r.shot(
      "이 차례에서는 r1 = 1, r2 = 1. 울타리 뒤라 둘 다 0 은 나올 수 없습니다.",
      "In this order r1 = 1, r2 = 1. Reads after a fence can never both be 0.",
      { result: `r1 = ${a.value}, r2 = ${b.value}` },
    );
    return r.frames;
  };

  // 3. 잠그기와 풀기: 풀기 전의 쓰기가 다음에 잠근 쪽에 보인다
  const locked = (): Frame<MoState>[] => {
    const m = new Machine({ data: 0, m: 0 });
    const r = new Recorder(
      "lock",
      m,
      [
        { thread: "T1", lines: ["lock(m)", "data = 42", "unlock(m)"], reg: null },
        { thread: "T2", lines: ["lock(m)", "r = data"], reg: "r" },
      ],
      ["data", "m"],
      say,
    );
    r.shot(
      "data 는 0, 잠금 m 은 풀려 있습니다. T1 이 쓰고 T2 가 읽습니다.",
      "data is 0 and the lock m is free. T1 writes, T2 reads.",
    );
    if (!m.lockedCas(0, "m", 0, 1)) throw new Error("T1 should get m");
    r.shot(
      "T1 의 lock(m) 은 잠금 명령으로 m 을 잠김으로 바꿉니다.",
      "T1's lock(m) uses a locked instruction to set m to locked.",
      { at: r.step(0), changed: ["m"] },
    );
    if (m.lockedCas(1, "m", 0, 1)) throw new Error("T2 must wait");
    r.progress[1].waiting = true;
    r.shot("T2 의 lock(m) 은 m 이 잠겨 있어 기다립니다.", "T2's lock(m) finds m locked and waits.");
    m.store(0, "data", 42);
    r.shot(
      "T1 이 쓴 data = 42 는 먼저 CPU 0 의 저장 버퍼에 들어갑니다.",
      "T1's data = 42 goes into CPU 0's store buffer first.",
      { at: r.step(0) },
    );
    const at = r.step(0);
    m.drainAll(0);
    r.shot(
      "unlock 의 xchg 는 잠금 명령이라 버퍼부터 비웁니다. data 가 42 가 됩니다.",
      "unlock's xchg is a locked instruction, so the buffer drains first. data becomes 42.",
      { at, changed: ["data"], drained: [0] },
    );
    m.lockedXchg(0, "m", 0);
    r.shot(
      "그다음에 m 을 풀림으로 바꿉니다. 이 차례는 바뀌지 않습니다.",
      "Only then does m become free. This order cannot be swapped.",
      { at, changed: ["m"] },
    );
    if (!m.lockedCas(1, "m", 0, 1)) throw new Error("T2 should get m now");
    r.progress[1].waiting = false;
    r.shot(
      "T2 의 lock(m) 이 m 을 다시 잠그고 들어갑니다.",
      "T2's lock(m) locks m again and enters.",
      { at: r.step(1), changed: ["m"], sync: true },
    );
    const v = m.load(1, "data");
    r.progress[1].reg = v.value;
    r.shot(
      "T2 가 data 를 읽으면 42 입니다. 풀기 전의 쓰기가 보입니다.",
      "T2 reads data and gets 42. The write made before the unlock is visible.",
      { at: r.step(1), read: { cpu: 1, name: "data" }, sync: true },
    );
    r.shot(
      "쓰기, 풀기, 잠그기, 읽기로 이어진 앞뒤 관계가 42 를 보장합니다.",
      "The chain write, unlock, lock, read is what guarantees 42.",
      { sync: true, result: `r = ${v.value}` },
    );
    return r.frames;
  };

  return [
    { label: say("저장 버퍼", "Store buffer"), frames: sb() },
    { label: say("울타리", "Fence"), frames: fence() },
    { label: say("잠금", "Lock"), frames: locked() },
  ];
}
