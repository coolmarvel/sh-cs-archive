// vfork, posix_spawn, clone (OS-019). 세 시나리오:
//   copy    fork 는 메모리 대신 페이지 표를 복사하고 칸을 쓰기 금지로 바꾼다. 메모리가 클수록 오래 걸린다
//   borrow  glibc 의 posix_spawn 은 clone(CLONE_VM | CLONE_VFORK): 부모 표를 빌리고 부모는 exec 까지 멈춘다
//   flags   fork, vfork, posix_spawn, pthread_create 는 플래그만 다를 뿐 모두 커널의 kernel_clone 으로 들어간다
// 플래그 값은 리눅스 include/uapi/linux/sched.h 와 같다. 시간은 이 글을 쓸 때 잰 값이다 (cost.c, 세 번 돌린 가운데 값).
// 자바로 치면 fork 는 객체 그래프의 참조 표를 통째로 복제하는 일, vfork 는 같은 객체를 빌려 쓰는 일에 가깝다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 장면에 나오는 clone 플래그. 값은 include/uapi/linux/sched.h 와 같다 (CLONE_CLEAR_SIGHAND 는 32비트를 넘어 clone3 에서만) */
export const FLAG_VALUES = {
  CLONE_VM: 0x100n,
  CLONE_FS: 0x200n,
  CLONE_FILES: 0x400n,
  CLONE_SIGHAND: 0x800n,
  CLONE_VFORK: 0x4000n,
  CLONE_THREAD: 0x10000n,
  CLONE_CLEAR_SIGHAND: 0x100000000n,
} as const;
export type FlagName = keyof typeof FLAG_VALUES;
export const flagWord = (flags: readonly FlagName[]) =>
  flags.reduce((a, f) => a | FLAG_VALUES[f], 0n);

export const PAGE = 4096;
export const MIB = 1 << 20;
export const pagesOf = (mib: number) => (mib * MIB) / PAGE;

/** fork 와 posix_spawn 이 부모에게서 돌아오기까지 걸린 시간 (ms, 200번 평균을 세 번 잰 가운데 값) */
export const MEASURED: Readonly<Record<number, { fork: number; spawn: number }>> = {
  0: { fork: 0.1, spawn: 0.2 },
  32: { fork: 0.3, spawn: 0.2 },
  128: { fork: 1.2, spawn: 0.2 },
  512: { fork: 4.3, spawn: 0.2 },
};

export interface Mm {
  id: string;
  /** 페이지 표 칸 수 */
  entries: number;
  /** 칸이 모두 쓰기 금지인가 (copy-on-write 표시) */
  readOnly: boolean;
  /** 어떤 프로그램의 주소 공간인가 */
  program: string;
}

export interface Task {
  pid: number;
  /** 스레드 그룹 id. CLONE_THREAD 면 부모와 같다 */
  tgid: number;
  mm: Mm;
  state: "run" | "stopped";
  /** CLONE_VFORK 로 이 태스크를 기다리는 부모 */
  vforkParent: number | null;
}

/** 커널의 kernel_clone 을 줄인 모형. 플래그가 무엇을 함께 쓰고 무엇을 복사할지 정한다 */
export class Kernel {
  tasks = new Map<number, Task>();
  next = 200;
  /** 마지막 kernel_clone 이 복사한 페이지 표 칸 수 */
  copied = 0;

  constructor(mib: number) {
    this.tasks.set(100, {
      pid: 100,
      tgid: 100,
      mm: { id: "mm100", entries: pagesOf(mib), readOnly: false, program: "server" },
      state: "run",
      vforkParent: null,
    });
  }

  get(pid: number): Task {
    const t = this.tasks.get(pid);
    if (!t) throw new Error(`no task ${pid}`);
    return t;
  }

  kernelClone(parent: number, flags: readonly FlagName[]): number {
    const p = this.get(parent);
    const pid = this.next++;
    const has = (f: FlagName) => flags.includes(f);
    let mm: Mm;
    if (has("CLONE_VM")) {
      mm = p.mm;
      this.copied = 0;
    } else {
      // copy-on-write: 칸을 복사하고 두 쪽을 모두 쓰기 금지로
      p.mm = { ...p.mm, readOnly: true };
      mm = { ...p.mm, id: `mm${pid}` };
      this.copied = p.mm.entries;
    }
    this.tasks.set(pid, {
      pid,
      tgid: has("CLONE_THREAD") ? p.tgid : pid,
      mm,
      state: "run",
      vforkParent: has("CLONE_VFORK") ? parent : null,
    });
    if (has("CLONE_VFORK")) p.state = "stopped";
    return pid;
  }

  /** 새 프로그램은 새 주소 공간을 받는다. vfork 로 기다리던 부모는 이때 깨어난다 */
  exec(pid: number, program: string, entries: number) {
    const t = this.get(pid);
    t.mm = { id: `mm${pid}x`, entries, readOnly: false, program };
    if (t.vforkParent !== null) {
      this.get(t.vforkParent).state = "run";
      t.vforkParent = null;
    }
  }
}

export interface Side {
  state: "run" | "fork" | "stopped" | "resumed";
  table: { entries: number; readOnly: boolean; program: string };
}

export interface ChildSide {
  program: string;
  /** 자기 표가 있나, 부모 것을 빌리나 */
  table: { kind: "copy" | "borrow" | "own"; entries: number; readOnly: boolean; program: string };
}

export interface FlagRow {
  call: "fork" | "vfork" | "posix_spawn" | "pthread_create";
  flags: readonly FlagName[];
}

export type SpawnState =
  | {
      mode: "copy" | "borrow";
      mib: number;
      parent: Side;
      child: ChildSide | null;
      /** 잰 시간 표시 */
      timing: { call: "fork" | "posix_spawn"; ms: number } | null;
      /** 지금 보는 곳 */
      focus: "parent" | "child" | "memory" | "time" | null;
      done: boolean;
    }
  | { mode: "flags"; rows: readonly FlagRow[]; kernel: boolean };

type RunState = Extract<SpawnState, { mode: "copy" | "borrow" }>;

export function describe(s: SpawnState): string {
  if (s.mode === "flags")
    return `flags ${s.rows.map((r) => `${r.call}:${flagWord(r.flags).toString(16)}`).join(" ")} kernel ${s.kernel}`;
  // exec 뒤의 새 표는 크기를 재지 않았으므로 칸 수를 말하지 않는다
  const c = s.child
    ? `${s.child.program} ${s.child.table.kind}${s.child.table.kind === "own" ? "" : `:${s.child.table.entries}`}${s.child.table.readOnly ? "ro" : ""}`
    : "none";
  const t = s.timing ? `${s.timing.call} ${s.timing.ms}ms` : "-";
  return `${s.mode} ${s.mib}MiB parent ${s.parent.state} ${s.parent.table.entries}${s.parent.table.readOnly ? "ro" : ""} child ${c} time ${t}`;
}

/** exec 한 true 의 새 표. 장면과 설명에는 숫자로 나오지 않는다 */
const TRUE_ENTRIES = 40;

export function scenarios(locale: Locale): Scenario<SpawnState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const mib = 512;

  const run = (mode: "copy" | "borrow"): Frame<SpawnState>[] => {
    const k = new Kernel(mib);
    const frames: Frame<SpawnState>[] = [];
    let child: number | null = null;
    let parentState: Side["state"] = "run";
    let timing: RunState["timing"] = null;
    const push = (focus: RunState["focus"], ko: string, en: string, done = false) => {
      const p = k.get(100);
      const c = child === null ? null : k.get(child);
      frames.push({
        state: {
          mode,
          mib,
          parent: {
            state: p.state === "stopped" ? "stopped" : parentState,
            table: { entries: p.mm.entries, readOnly: p.mm.readOnly, program: p.mm.program },
          },
          child: c
            ? {
                program: c.mm.program,
                table: {
                  kind: c.mm === p.mm ? "borrow" : c.mm.program === "server" ? "copy" : "own",
                  entries: c.mm.entries,
                  readOnly: c.mm.readOnly,
                  program: c.mm.program,
                },
              }
            : null,
          timing,
          focus,
          done,
        },
        caption: say(ko, en),
      });
    };

    if (mode === "copy") {
      push(
        "parent",
        "부모가 512 MiB 를 씁니다. 4 KiB 페이지 131,072 개라 페이지 표 칸도 그만큼입니다.",
        "The parent uses 512 MiB: 131,072 pages of 4 KiB, so its page table has that many entries.",
      );
      parentState = "fork";
      child = k.kernelClone(100, []);
      // 칸 복사와 쓰기 금지는 한 호출 안에서 일어나지만, 장면은 둘을 나눠 보인다
      const p = k.get(100);
      const c = k.get(child);
      p.mm = { ...p.mm, readOnly: false };
      c.mm = { ...c.mm, readOnly: false };
      push(
        "child",
        "fork 는 메모리 대신 페이지 표를 복사합니다. 두 표가 같은 실제 메모리를 가리킵니다.",
        "fork copies the page table, not the memory. Both tables point to the same physical memory.",
      );
      p.mm = { ...p.mm, readOnly: true };
      c.mm = { ...c.mm, readOnly: true };
      push(
        "memory",
        "복사하며 두 표의 칸을 모두 쓰기 금지로 바꿉니다. 먼저 쓰는 쪽이 그 페이지만 복사합니다.",
        "While copying, it marks every entry in both tables read-only. Whoever writes first copies just that page.",
      );
      parentState = "run";
      timing = { call: "fork", ms: MEASURED[mib].fork };
      push(
        "time",
        "칸이 많을수록 오래 걸립니다. 512 MiB 부모에서 fork 는 4.3 ms 걸렸습니다.",
        "More entries take longer. With a 512 MiB parent, fork took 4.3 ms.",
      );
      k.exec(child, "true", TRUE_ENTRIES);
      push(
        "child",
        "자식이 곧바로 exec 하면, 애써 복사한 표는 한 번도 쓰이지 않고 버려집니다.",
        "If the child execs right away, the table it copied so carefully is thrown away unused.",
        true,
      );
      return frames;
    }

    push(
      "parent",
      "같은 512 MiB 부모입니다. 이번에는 posix_spawn 으로 자식을 만듭니다.",
      "The same 512 MiB parent. This time it makes the child with posix_spawn.",
    );
    child = k.kernelClone(100, ["CLONE_VM", "CLONE_VFORK"]);
    push(
      "child",
      "glibc 는 CLONE_VM 과 CLONE_VFORK 로 clone 합니다. 표를 빌리고 부모는 멈춥니다.",
      "glibc calls clone with CLONE_VM and CLONE_VFORK. The child borrows the table and the parent stops.",
    );
    push(
      "memory",
      "자식이 쓰는 메모리가 곧 부모의 메모리입니다. exec 나 _exit 말고는 하면 안 됩니다.",
      "The memory the child uses is the parent's own. It must do nothing but exec or _exit.",
    );
    k.exec(child, "true", TRUE_ENTRIES);
    parentState = "resumed";
    timing = { call: "posix_spawn", ms: MEASURED[mib].spawn };
    push(
      "time",
      "exec 하면 자식은 제 표를 얻고 부모가 깨어납니다. 512 MiB 에서도 0.2 ms 였습니다.",
      "On exec the child gets its own table and the parent wakes up. Even at 512 MiB it took 0.2 ms.",
    );
    push(
      null,
      "vfork 는 이 규칙을 내가 지켜야 하고, posix_spawn 은 glibc 가 안에서 지켜 줍니다.",
      "With vfork you must keep these rules yourself; posix_spawn has glibc keep them inside.",
      true,
    );
    return frames;
  };

  const flags = (): Frame<SpawnState>[] => {
    const all: FlagRow[] = [
      { call: "fork", flags: [] },
      { call: "vfork", flags: ["CLONE_VM", "CLONE_VFORK"] },
      { call: "posix_spawn", flags: ["CLONE_VM", "CLONE_VFORK", "CLONE_CLEAR_SIGHAND"] },
      {
        call: "pthread_create",
        flags: ["CLONE_VM", "CLONE_FS", "CLONE_FILES", "CLONE_SIGHAND", "CLONE_THREAD"],
      },
    ];
    const captions: [string, string][] = [
      [
        "fork 는 CLONE_VM 없이 clone 합니다. 메모리는 복사, 부모는 계속 돕니다.",
        "fork calls clone without CLONE_VM. Memory is copied and the parent keeps running.",
      ],
      [
        "vfork 는 CLONE_VM 과 CLONE_VFORK 입니다. 함께 쓰고, 부모는 멈춥니다.",
        "vfork is CLONE_VM plus CLONE_VFORK: shared memory, and the parent stops.",
      ],
      [
        "glibc 의 posix_spawn 도 같은 두 플래그입니다. 시그널 처리기를 비우는 플래그가 더 붙습니다.",
        "glibc's posix_spawn uses the same two flags, plus one that clears signal handlers.",
      ],
      [
        "pthread_create 는 CLONE_THREAD 도 줍니다. 결과는 같은 프로세스의 스레드입니다.",
        "pthread_create adds CLONE_THREAD. The result is a thread in the same process.",
      ],
    ];
    const frames: Frame<SpawnState>[] = all.map((_, i) => ({
      state: { mode: "flags", rows: all.slice(0, i + 1), kernel: false },
      caption: say(...captions[i]),
    }));
    frames.push({
      state: { mode: "flags", rows: all, kernel: true },
      caption: say(
        "넷 모두 커널 안에서는 kernel_clone 하나로 들어갑니다. 다른 것은 플래그뿐입니다.",
        "All four enter the kernel through one function, kernel_clone. Only the flags differ.",
      ),
    });
    return frames;
  };

  return [
    { label: say("fork 는 표를 복사", "fork copies tables"), frames: run("copy") },
    { label: say("posix_spawn 은 빌림", "posix_spawn borrows"), frames: run("borrow") },
    { label: say("clone 플래그", "clone flags"), frames: flags() },
  ];
}
