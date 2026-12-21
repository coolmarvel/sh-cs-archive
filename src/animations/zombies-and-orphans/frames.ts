// 좀비와 고아, 그리고 입양 (OS-019). 세 시나리오:
//   pile       거두지 않는 부모 밑에 좀비가 쌓인다. kill -9 로는 못 없애고, waitpid 로 거두거나 SIGCHLD 를 무시로 둔다
//   orphan     부모가 먼저 끝난 자식은 PID 1 이 입양하고 거둔다
//   subreaper  PR_SET_CHILD_SUBREAPER 를 켠 조상이 있으면 그 조상이 입양한다 (kernel/exit.c 의 순서)
// 자바로 치면 좀비는 결과를 아무도 get() 하지 않은 Future 가 결과를 들고 남아 있는 모습이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface Proc {
  pid: number;
  ppid: number;
  state: "running" | "zombie";
  /** 끝났으면 종료 코드 */
  code: number | null;
}

/** 프로세스 나무. 끝난 프로세스는 부모가 거둘 때까지 좀비, 고아는 가장 가까운 subreaper 조상이나 PID 1 로 간다 */
export class ProcTree {
  private procs = new Map<number, Proc>();
  private subreapers = new Set<number>();
  /** SIGCHLD 를 SIG_IGN 으로 둔 부모: 그 자식은 끝나자마자 치워진다 */
  private ignoring = new Set<number>();

  constructor() {
    this.procs.set(1, { pid: 1, ppid: 0, state: "running", code: null });
  }

  spawn(ppid: number, pid: number) {
    if (!this.alive(ppid)) throw new Error(`no parent ${ppid}`);
    this.procs.set(pid, { pid, ppid, state: "running", code: null });
  }

  setSubreaper(pid: number) {
    this.subreapers.add(pid);
  }

  ignoreSigchld(pid: number) {
    this.ignoring.add(pid);
  }

  alive(pid: number) {
    return this.procs.get(pid)?.state === "running";
  }

  /** 새 부모: 조상을 거슬러 올라가며 살아 있는 subreaper 를 찾고, 없으면 PID 1 */
  private reaperFor(dying: number): number {
    let up = this.procs.get(dying)?.ppid ?? 1;
    while (up > 1) {
      if (this.subreapers.has(up) && this.alive(up)) return up;
      up = this.procs.get(up)?.ppid ?? 1;
    }
    return 1;
  }

  exit(pid: number, code: number) {
    const p = this.procs.get(pid);
    if (!p || p.state !== "running") throw new Error(`not running ${pid}`);
    const heir = this.reaperFor(pid);
    for (const c of this.procs.values()) if (c.ppid === pid) c.ppid = heir;
    if (this.ignoring.has(p.ppid)) this.procs.delete(pid);
    else this.procs.set(pid, { ...p, state: "zombie", code });
  }

  /** 시그널은 좀비에게 아무 일도 하지 않는다 */
  kill9(pid: number) {
    const p = this.procs.get(pid);
    if (p && p.state === "running") this.exit(pid, 128 + 9);
  }

  /** waitpid(-1, ..., WNOHANG): 좀비 자식 하나를 거둔다. 없으면 null, 자식이 아예 없으면 "ECHILD" */
  reap(parent: number): Proc | null | "ECHILD" {
    const kids = [...this.procs.values()].filter((p) => p.ppid === parent);
    if (kids.length === 0) return "ECHILD";
    const z = kids.find((p) => p.state === "zombie");
    if (!z) return null;
    this.procs.delete(z.pid);
    return z;
  }

  get(pid: number): Proc | undefined {
    return this.procs.get(pid);
  }

  /** PID 1 을 뺀 목록 */
  list(): Proc[] {
    return [...this.procs.values()].filter((p) => p.pid !== 1);
  }
}

export type ZombieState =
  | {
      mode: "pile";
      kids: readonly Proc[];
      sigchld: "default" | "reap" | "ignore";
      /** kill -9 를 보낸 PID */
      killed: number | null;
      done: boolean;
    }
  | {
      mode: "orphan";
      subreaper: boolean;
      procs: readonly Proc[];
      /** 이 단계에서 일이 생긴 PID */
      focus: number | null;
      /** 거둔 결과를 보여 줄 글 */
      reaped: { by: number; pid: number; code: number } | null;
      /** 500 이 waitpid 로 얻은 것 */
      echild: boolean;
      done: boolean;
    };

export function describe(s: ZombieState): string {
  const rows = (ps: readonly Proc[]) =>
    ps.map((p) => `${p.pid}(${p.ppid})${p.state === "zombie" ? "Z" : ""}`).join(" ") || "none";
  if (s.mode === "pile") return `${rows(s.kids)} | SIGCHLD ${s.sigchld} | kill ${s.killed ?? "-"}`;
  return `${rows(s.procs)} | subreaper ${s.subreaper} | reaped ${s.reaped ? `${s.reaped.pid} by ${s.reaped.by}` : "-"} ${s.echild ? "ECHILD" : ""}`;
}

export function scenarios(locale: Locale): Scenario<ZombieState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const pile = (): Frame<ZombieState>[] => {
    const t = new ProcTree();
    t.spawn(1, 400);
    const frames: Frame<ZombieState>[] = [];
    let sigchld: "default" | "reap" | "ignore" = "default";
    const kids = () => t.list().filter((p) => p.pid !== 400);
    const push = (killed: number | null, ko: string, en: string, done = false) =>
      frames.push({
        state: { mode: "pile", kids: kids(), sigchld, killed, done },
        caption: say(ko, en),
      });

    for (const pid of [401, 402, 403]) t.spawn(400, pid);
    push(
      null,
      "부모 400 이 일을 맡길 자식 401, 402, 403 을 띄웠습니다. 거두는 코드는 없습니다.",
      "Parent 400 has started children 401, 402 and 403 for some work. It has no code to reap them.",
    );
    for (const pid of [401, 402, 403]) t.exit(pid, 0);
    push(
      null,
      "셋 다 일을 마치고 끝났습니다. 메모리는 풀렸지만 PID 와 상태 값이 남아 좀비(Z)입니다.",
      "All three finished. Their memory is freed, but each keeps a PID and a status: zombies (Z).",
    );
    t.kill9(401);
    push(
      401,
      "kill -9 401 을 보내도 그대로입니다. 이미 끝난 프로세스라 시그널이 할 일이 없습니다.",
      "Sending kill -9 to 401 changes nothing. It has already ended, so a signal has nothing to do.",
    );
    sigchld = "reap";
    // WNOHANG 로 거둘 좀비가 없을 때까지 되풀이한다
    for (let r = t.reap(400); r !== null && r !== "ECHILD"; r = t.reap(400)) {
      /* 하나씩 거둔다 */
    }
    push(
      null,
      "부모가 waitpid(-1, &st, WNOHANG) 를 되풀이해 좀비 셋을 모두 거두었습니다.",
      "The parent loops on waitpid(-1, &st, WNOHANG) and reaps all three zombies.",
    );
    sigchld = "ignore";
    t.ignoreSigchld(400);
    for (const pid of [404, 405]) t.spawn(400, pid);
    push(
      null,
      "이번에는 SIGCHLD 를 SIG_IGN 으로 두고 자식 404, 405 를 띄웁니다.",
      "This time SIGCHLD is set to SIG_IGN before starting children 404 and 405.",
    );
    for (const pid of [404, 405]) t.exit(pid, 0);
    push(
      null,
      "둘이 끝나자 좀비를 거치지 않고 바로 사라집니다. 커널이 치워 줍니다.",
      "When they end they vanish at once, skipping the zombie stage: the kernel cleans up.",
    );
    push(
      null,
      "좀비는 작지만 PID 를 하나씩 쥡니다. 거두기는 부모가 할 일입니다.",
      "A zombie is small, but each one holds a PID. Reaping is the parent's job.",
      true,
    );
    return frames;
  };

  const orphan = (subreaper: boolean): Frame<ZombieState>[] => {
    const t = new ProcTree();
    t.spawn(1, 500);
    if (subreaper) t.setSubreaper(500);
    t.spawn(500, 501);
    t.spawn(501, 502);
    const frames: Frame<ZombieState>[] = [];
    let reaped: { by: number; pid: number; code: number } | null = null;
    let echild = false;
    const push = (focus: number | null, ko: string, en: string, done = false) =>
      frames.push({
        state: { mode: "orphan", subreaper, procs: t.list(), focus, reaped, echild, done },
        caption: say(ko, en),
      });
    const heir = subreaper ? 500 : 1;

    push(
      subreaper ? 500 : null,
      subreaper
        ? "500 이 prctl(PR_SET_CHILD_SUBREAPER, 1) 로 subreaper 가 됐습니다."
        : "500 이 501 을, 501 이 502 를 띄웠습니다. 502 의 부모(PPID)는 501 입니다.",
      subreaper
        ? "500 has made itself a subreaper with prctl(PR_SET_CHILD_SUBREAPER, 1)."
        : "500 started 501, and 501 started 502. The parent (PPID) of 502 is 501.",
    );
    t.exit(501, 0);
    const r = t.reap(500);
    if (r === null || r === "ECHILD") throw new Error("500 must reap 501");
    push(
      501,
      "501 이 먼저 끝나 500 이 거둡니다. 502 는 부모를 잃은 고아가 됩니다.",
      "501 ends first and 500 reaps it. 502 has lost its parent: it is an orphan.",
    );
    push(
      502,
      subreaper
        ? "커널은 가장 가까운 subreaper 조상인 500 에게 502 를 맡깁니다. PPID 500."
        : "커널이 502 를 PID 1 에게 맡깁니다. 이제 502 의 getppid() 는 1 입니다.",
      subreaper
        ? "The kernel hands 502 to its nearest subreaper ancestor, 500. PPID 500."
        : "The kernel hands 502 to PID 1. Now getppid() in 502 returns 1.",
    );
    t.exit(502, 5);
    push(
      502,
      "502 가 exit(5) 로 끝나 잠깐 좀비가 됩니다. 거둘 쪽은 새 부모입니다.",
      "502 ends with exit(5) and is briefly a zombie. Its new parent is the one to reap it.",
    );
    const got = t.reap(heir);
    if (got === null || got === "ECHILD") throw new Error("heir must reap 502");
    reaped = { by: heir, pid: got.pid, code: got.code ?? 0 };
    if (!subreaper) echild = t.reap(500) === "ECHILD";
    push(
      null,
      subreaper
        ? "500 이 waitpid 로 502 를 거두고 종료 코드 5 를 읽습니다."
        : "PID 1 이 502 를 거둡니다. 500 이 waitpid 하면 ECHILD, 자식이 아닙니다.",
      subreaper
        ? "500 reaps 502 with waitpid and reads exit code 5."
        : "PID 1 reaps 502. waitpid in 500 gets ECHILD: 502 is not 500's child.",
    );
    push(
      null,
      subreaper
        ? "subreaper 는 자손 고아를 자기가 맡아 끝까지 거두고 싶은 관리자가 켭니다."
        : "고아는 PID 1 이 입양해 거둡니다. 그래서 PID 1 은 반드시 wait 를 해야 합니다.",
      subreaper
        ? "A supervisor turns on subreaper when it wants to adopt and reap its own orphaned descendants."
        : "PID 1 adopts and reaps orphans, which is why PID 1 must always call wait.",
      true,
    );
    return frames;
  };

  return [
    { label: say("좀비가 쌓인다", "Zombies pile up"), frames: pile() },
    { label: say("고아는 PID 1 로", "Orphans go to PID 1"), frames: orphan(false) },
    { label: "subreaper", frames: orphan(true) },
  ];
}
