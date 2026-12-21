// 더하기 한 줄도 세 걸음 (OS-011). count = count + 1 은 x86 에서 읽기(mov), 더하기(add), 쓰기(mov) 세 명령이다.
//   seq     CPU 하나, 끼어들기 없음: 50 -> 52
//   switch  CPU 하나, T1 이 더한 뒤 쓰기 전에 타이머 인터럽트 (OSTEP 26장 그림 26.7 의 차례와 값): 50 -> 51, 하나 잃음
//   multi   CPU 둘이 메모리에 더하는 한 명령(addl)을 동시에: 하나 잃음. lock 을 붙이면 52
// 작은 기계(Machine)가 명령을 실제로 하나씩 실행하며 단계마다 모습을 찍는다. 레지스터는 스레드마다 따로다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2";
export const WHO: readonly Who[] = ["T1", "T2"];
export type Listing = "three" | "add" | "lockadd";
export type Op = "load" | "add" | "store" | "save" | "restore" | "read" | "write" | "hold" | "wait";

/** 장면에 보이는 명령 목록. count 는 그 변수가 있는 메모리 주소 자리다 */
export const LISTING: Record<Listing, readonly string[]> = {
  three: ["mov count, %eax", "add $1, %eax", "mov %eax, count"],
  add: ["addl $1, count"],
  lockadd: ["lock addl $1, count"],
};

export interface Th {
  /** 레지스터 eax 의 값. 한 명령 시나리오에서는 그 명령이 안에서 읽어 둔 값. 비었으면 null */
  reg: number | null;
  /** 다음에 실행할 명령의 차례. 목록 길이와 같으면 끝 */
  at: number;
  /** 실행 중, 레지스터를 저장하고 멈춤, 기다림, 끝, 아직 */
  state: "run" | "saved" | "wait" | "done" | "ready";
}

export interface RmwState {
  listing: Listing;
  cpus: 1 | 2;
  count: number;
  /** 이 시나리오가 시작한 count (잃은 증가를 셀 때) */
  base: number;
  t: Record<Who, Th>;
  /** CPU 마다 붙어 있는 스레드 (CPU 번호 차례). 끝난 뒤에도 마지막에 돈 스레드 곁에 남는다 */
  cpu: Who[];
  /** 이번 단계에 한 일 */
  act: { who: Who; op: Op }[];
  /** 끝낸 더하기 수 */
  done: number;
  summary: boolean;
}

export const lost = (s: RmwState) => s.done - (s.count - s.base);
/** 지금 CPU 위에 있는 스레드 */
export const onCpu = (s: RmwState) => WHO.filter((w) => s.t[w].state === "run");

class Machine {
  s: RmwState;
  out: RmwState[] = [];
  constructor(listing: Listing, cpus: 1 | 2, count: number, running: readonly Who[]) {
    const th = (w: Who): Th => ({ reg: null, at: 0, state: running.includes(w) ? "run" : "ready" });
    this.s = {
      listing,
      cpus,
      count,
      base: count,
      t: { T1: th("T1"), T2: th("T2") },
      cpu: [...running],
      act: [],
      done: 0,
      summary: false,
    };
  }
  snap(act: RmwState["act"]) {
    this.s.act = act;
    this.out.push(structuredClone(this.s));
  }
  private need(w: Who, at: number) {
    const t = this.s.t[w];
    if (t.state !== "run" || t.at !== at) throw new Error(`${w} cannot run step ${at}`);
    return t;
  }
  /** mov count, %eax */
  load(w: Who) {
    const t = this.need(w, 0);
    t.reg = this.s.count;
    t.at = 1;
    this.snap([{ who: w, op: "load" }]);
  }
  /** add $1, %eax */
  add(w: Who) {
    const t = this.need(w, 1);
    t.reg = t.reg! + 1;
    t.at = 2;
    this.snap([{ who: w, op: "add" }]);
  }
  /** mov %eax, count */
  store(w: Who) {
    const t = this.need(w, 2);
    this.s.count = t.reg!;
    t.at = 3;
    t.state = "done";
    this.s.done++;
    this.snap([{ who: w, op: "store" }]);
  }
  /** 타이머 인터럽트: from 의 레지스터를 저장하고 to 를 올린다 (CPU 하나) */
  switchTo(from: Who, to: Who) {
    const act: RmwState["act"] = [];
    if (this.s.t[from].state === "run") {
      this.s.t[from].state = "saved";
      act.push({ who: from, op: "save" });
    }
    this.s.t[to].state = "run";
    this.s.cpu = [to];
    act.push({ who: to, op: "restore" });
    this.snap(act);
  }
  /** 끝난 스레드 다음에 다른 스레드가 CPU 를 받고 바로 읽는다 */
  nextLoads(to: Who) {
    this.s.t[to].state = "run";
    this.s.cpu = [to];
    this.load(to);
  }
  /** 한 명령(addl) 안의 읽기: 여럿이 같은 순간에 */
  rmwRead(ws: readonly Who[]) {
    for (const w of ws) this.need(w, 0).reg = this.s.count;
    this.snap(ws.map((w) => ({ who: w, op: "read" as const })));
  }
  /** 한 명령 안의 쓰기: 저마다 읽어 둔 값에 1 을 더해 쓴다 */
  rmwWrite(ws: readonly Who[]) {
    for (const w of ws) {
      const t = this.need(w, 0);
      this.s.count = t.reg! + 1;
      t.at = 1;
      t.state = "done";
      this.s.done++;
    }
    this.snap(ws.map((w) => ({ who: w, op: "write" as const })));
  }
  /** lock 이 붙은 한 명령: who 가 메모리를 쥐고 읽고 더하고 쓰기를 한 번에, waiter 는 기다린다 */
  lockedStart(who: Who, waiter: Who) {
    this.s.t[waiter].state = "wait";
    this.snap([
      { who, op: "hold" },
      { who: waiter, op: "wait" },
    ]);
  }
  locked(who: Who, next: Who | null) {
    const t = this.s.t[who];
    t.reg = this.s.count;
    this.s.count = t.reg + 1;
    t.at = 1;
    t.state = "done";
    this.s.done++;
    if (next) this.s.t[next].state = "run";
    this.snap([{ who, op: "write" }]);
  }
  /** 목록을 바꿔 처음부터 (같은 count 에서) */
  restart(listing: Listing, count: number) {
    this.s.listing = listing;
    this.s.count = count;
    this.s.base = count;
    this.s.done = 0;
    for (const w of WHO) this.s.t[w] = { reg: null, at: 0, state: "run" };
  }
  finish() {
    this.s.summary = true;
    this.snap([]);
  }
}

export const describe = (s: RmwState) =>
  `${s.listing} | cpus ${s.cpus} | count ${s.count} | ${WHO.map(
    (w) => `${w} ${s.t[w].state} at ${s.t[w].at} eax ${s.t[w].reg ?? "-"}`,
  ).join(" | ")} | done ${s.done} lost ${lost(s)}${
    s.act.length ? ` | ${s.act.map((a) => `${a.who} ${a.op}`).join(", ")}` : ""
  }${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<RmwState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames = (out: RmwState[], lines: [string, string][]): Frame<RmwState>[] => {
    if (out.length !== lines.length)
      throw new Error(`frames ${out.length} vs captions ${lines.length}`);
    return out.map((state, k) => ({ state, caption: say(...lines[k]) }));
  };

  // 1. 끼어들기 없이 차례대로
  const a = new Machine("three", 1, 50, ["T1"]);
  a.snap([]);
  a.load("T1");
  a.add("T1");
  a.store("T1");
  a.nextLoads("T2");
  a.add("T2");
  a.store("T2");
  a.finish();
  const seq = frames(a.out, [
    [
      "count 는 50. T1 과 T2 가 같은 세 명령으로 1 씩 더합니다.",
      "count is 50. T1 and T2 each add 1 with the same three instructions.",
    ],
    [
      "T1 이 count 를 읽어 제 레지스터 eax 에 둡니다. eax = 50.",
      "T1 loads count into its own register eax. eax = 50.",
    ],
    [
      "T1 이 eax 에 1 을 더합니다. 메모리의 count 는 아직 50.",
      "T1 adds 1 to eax. count in memory is still 50.",
    ],
    ["T1 이 eax 를 count 에 씁니다. count = 51.", "T1 stores eax into count. count = 51."],
    [
      "T1 이 끝나고 T2 가 CPU 를 받습니다. T2 는 51 을 읽습니다.",
      "T1 is done and T2 gets the CPU. T2 loads 51.",
    ],
    ["T2 가 eax 에 1 을 더해 52.", "T2 adds 1 to its eax: 52."],
    ["T2 가 52 를 씁니다.", "T2 stores 52."],
    [
      "두 번 더해 52. 세 걸음 사이에 아무도 끼지 않았습니다.",
      "Two increments, 52. Nobody got between the three steps.",
    ],
  ]);

  // 2. OSTEP 그림 26.7: 더한 뒤 쓰기 전에 타이머 인터럽트
  const b = new Machine("three", 1, 50, ["T1"]);
  b.snap([]);
  b.load("T1");
  b.add("T1");
  b.switchTo("T1", "T2");
  b.load("T2");
  b.add("T2");
  b.store("T2");
  b.switchTo("T2", "T1");
  b.store("T1");
  b.finish();
  const sw = frames(b.out, [
    [
      "다시 50 에서. 이번에는 세 걸음 사이에 타이머 인터럽트가 옵니다.",
      "Back to 50. This time a timer interrupt arrives between the three steps.",
    ],
    ["T1 이 50 을 읽습니다.", "T1 loads 50."],
    [
      "T1 이 더해 eax 는 51. 아직 쓰지 않았습니다.",
      "T1 adds, so its eax is 51. It has not stored yet.",
    ],
    [
      "타이머 인터럽트. 운영체제가 T1 의 레지스터를 저장하고 T2 를 올립니다.",
      "Timer interrupt. The OS saves T1's registers and puts T2 on the CPU.",
    ],
    ["T2 가 읽은 count 는 아직 50 입니다.", "The count T2 loads is still 50."],
    ["T2 가 더해 51.", "T2 adds: 51."],
    ["T2 가 51 을 씁니다. count = 51.", "T2 stores 51. count = 51."],
    [
      "다시 T1. 저장해 둔 eax 51 이 그대로 돌아옵니다.",
      "Back to T1. Its saved eax of 51 comes back unchanged.",
    ],
    [
      "T1 이 51 을 씁니다. T2 가 쓴 51 을 덮었습니다.",
      "T1 stores 51, overwriting the 51 that T2 stored.",
    ],
    [
      "두 번 더했는데 51. 증가 하나를 잃었습니다.",
      "Two increments, yet count is 51. One update was lost.",
    ],
  ]);

  // 3. CPU 둘: lock 없는 한 명령과 lock 이 붙은 한 명령
  const c = new Machine("add", 2, 50, ["T1", "T2"]);
  c.snap([]);
  c.rmwRead(["T1", "T2"]);
  c.rmwWrite(["T1", "T2"]);
  c.restart("lockadd", 50);
  c.lockedStart("T1", "T2");
  c.locked("T1", "T2");
  c.locked("T2", null);
  c.finish();
  const multi = frames(c.out, [
    [
      "이번에는 CPU 둘. 메모리에 1 을 더하는 한 명령을 동시에 실행합니다.",
      "Now two CPUs run one instruction that adds 1 to memory, at the same time.",
    ],
    [
      "명령 하나여도 안에서는 읽고 더하고 씁니다. 둘 다 50 을 읽습니다.",
      "Even one instruction reads, adds and writes inside. Both read 50.",
    ],
    [
      "둘 다 51 을 씁니다. 한 명령인데도 증가 하나를 잃었습니다.",
      "Both write 51. One update is lost even with a single instruction.",
    ],
    [
      "lock 을 붙여 다시 50 에서. CPU 0 이 count 를 쥐자 CPU 1 은 기다립니다.",
      "Again from 50 with lock. CPU 0 holds count, so CPU 1 waits.",
    ],
    [
      "CPU 0 이 읽고 더하고 쓰기를 한 번에 마쳐 51. 이제 CPU 1 차례입니다.",
      "CPU 0 reads, adds and writes in one go: 51. Now it is CPU 1's turn.",
    ],
    ["CPU 1 은 51 을 읽어 52 를 씁니다.", "CPU 1 reads 51 and writes 52."],
    [
      "lock 이 붙은 명령은 CPU 여럿 사이에서도 전부 아니면 전혀입니다.",
      "An instruction with lock is all or nothing, even across CPUs.",
    ],
  ]);

  return [
    { label: say("차례대로", "In turn"), frames: seq },
    { label: say("끼어들기", "Interrupted"), frames: sw },
    { label: say("CPU 둘", "Two CPUs"), frames: multi },
  ];
}
