// 이중 fork 와 프로세스 나무 (OS-019). 두 시나리오:
//   double  fork, setsid, fork 로 터미널과 끊긴 데몬을 만든다. 중간 자식은 바로 끝나고 손자는 PID 1 이 입양한다
//   eperm   그룹 리더가 setsid 를 부르면 EPERM. 그래서 먼저 fork 해 리더가 아닌 자식을 얻는다
// 실험(gcc:14 컨테이너, script 가 만든 가상 터미널)의 PID 14, 15, 16 과 세션 13 을 400, 401, 402 와 300 으로 바꿔 그린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface SProc {
  pid: number;
  ppid: number;
  pgid: number;
  sid: number;
  /** 제어 터미널. 없으면 null */
  tty: string | null;
  state: "running" | "zombie";
}

/** 그룹과 세션 규칙만 담은 작은 커널 (setsid(2), credentials(7)) */
export class Sessions {
  private procs = new Map<number, SProc>();

  constructor() {
    this.procs.set(1, { pid: 1, ppid: 0, pgid: 1, sid: 1, tty: null, state: "running" });
    // 로그인 셸: 세션 300 의 리더이고 터미널 pts/0 을 쥐고 있다
    this.procs.set(300, { pid: 300, ppid: 1, pgid: 300, sid: 300, tty: "pts/0", state: "running" });
  }

  fork(parent: number, pid: number) {
    const p = this.must(parent);
    this.procs.set(pid, { ...p, pid, ppid: parent, state: "running" });
  }

  /** 잡 제어 셸이 작업마다 하는 일: 자기 PID 를 번호로 새 그룹을 만든다 */
  setpgidSelf(pid: number) {
    const p = this.must(pid);
    this.procs.set(pid, { ...p, pgid: pid });
  }

  /** 그룹 번호가 자기 PID 인 프로세스가 있으면(곧 그룹 리더면) EPERM */
  setsid(pid: number): "ok" | "EPERM" {
    const p = this.must(pid);
    if ([...this.procs.values()].some((q) => q.pgid === pid)) return "EPERM";
    this.procs.set(pid, { ...p, sid: pid, pgid: pid, tty: null });
    return "ok";
  }

  exit(pid: number) {
    const p = this.must(pid);
    for (const c of this.procs.values()) if (c.ppid === pid) c.ppid = 1;
    this.procs.set(pid, { ...p, state: "zombie" });
  }

  reap(parent: number, pid: number) {
    const p = this.procs.get(pid);
    if (!p || p.ppid !== parent || p.state !== "zombie") throw new Error(`cannot reap ${pid}`);
    this.procs.delete(pid);
  }

  get(pid: number) {
    return this.procs.get(pid);
  }

  /** 그릴 프로세스들 (셸과 PID 1 은 뺀다) */
  list(): SProc[] {
    return [...this.procs.values()].filter((p) => p.pid >= 400);
  }

  private must(pid: number): SProc {
    const p = this.procs.get(pid);
    if (!p || p.state !== "running") throw new Error(`no running ${pid}`);
    return p;
  }
}

export interface TreeState {
  mode: "double" | "eperm";
  procs: readonly SProc[];
  focus: number | null;
  /** 방금 부른 함수의 결과 */
  result: { pid: number; text: string; ok: boolean } | null;
  done: boolean;
}

export function describe(s: TreeState): string {
  const rows = s.procs.map(
    (p) =>
      `${p.pid}(pp ${p.ppid} pg ${p.pgid} s ${p.sid} ${p.tty ?? "?"}${p.state === "zombie" ? " Z" : ""})`,
  );
  return `${s.mode} ${rows.join(" ")} | ${s.result ? `${s.result.pid} ${s.result.text}` : "-"}`;
}

export function scenarios(locale: Locale): Scenario<TreeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const double = (): Frame<TreeState>[] => {
    const k = new Sessions();
    k.fork(300, 400);
    k.setpgidSelf(400);
    const frames: Frame<TreeState>[] = [];
    let result: TreeState["result"] = null;
    const push = (focus: number | null, ko: string, en: string, done = false) =>
      frames.push({
        state: { mode: "double", procs: k.list(), focus, result, done },
        caption: say(ko, en),
      });

    push(
      400,
      "셸이 띄운 400 은 그룹 400 의 리더이고, 세션 300 의 터미널 pts/0 에 묶였습니다.",
      "400, started by the shell, leads group 400 and is tied to session 300's terminal, pts/0.",
    );
    k.fork(400, 401);
    push(
      401,
      "fork 한 401 은 그룹, 세션, 터미널을 그대로 물려받습니다. 그룹 리더는 아닙니다.",
      "401, made by fork, inherits the group, session and terminal. It is not a group leader.",
    );
    result = { pid: 401, text: "setsid() = 401", ok: k.setsid(401) === "ok" };
    push(
      401,
      "401 이 setsid 로 세션 401, 그룹 401 의 리더가 됩니다. 터미널은 없습니다.",
      "With setsid, 401 becomes leader of session 401 and group 401. It has no terminal.",
    );
    result = null;
    k.fork(401, 402);
    push(
      402,
      "402 는 세션 401 에 들지만 리더가 아닙니다. 터미널을 다시 얻을 수 없습니다.",
      "402 is in session 401 but is not its leader, so it can never get a terminal again.",
    );
    k.exit(401);
    push(
      402,
      "401 은 바로 끝납니다. 고아가 된 402 는 PID 1 이 입양합니다.",
      "401 ends right away. 402, now an orphan, is adopted by PID 1.",
    );
    k.reap(400, 401);
    push(
      400,
      "400 이 waitpid 로 401 을 거둡니다. 좀비는 남지 않습니다.",
      "400 reaps 401 with waitpid, so no zombie is left.",
    );
    push(
      402,
      "402 는 셸의 세션에도 터미널에도 묶이지 않은 데몬으로 남습니다.",
      "402 remains as a daemon, tied to neither the shell's session nor any terminal.",
      true,
    );
    return frames;
  };

  const eperm = (): Frame<TreeState>[] => {
    const k = new Sessions();
    k.fork(300, 400);
    k.setpgidSelf(400);
    const frames: Frame<TreeState>[] = [];
    let result: TreeState["result"] = null;
    const push = (focus: number | null, ko: string, en: string, done = false) =>
      frames.push({
        state: { mode: "eperm", procs: k.list(), focus, result, done },
        caption: say(ko, en),
      });

    push(
      400,
      "400 은 그룹 400 의 리더입니다. 잡 제어를 하는 셸이 작업마다 그룹을 만듭니다.",
      "400 leads group 400: a job-control shell gives every job its own group.",
    );
    const r = k.setsid(400);
    result = {
      pid: 400,
      text: r === "EPERM" ? "setsid() = -1, EPERM" : "setsid() = 400",
      ok: r === "ok",
    };
    push(
      400,
      "400 이 setsid 를 부르면 -1 이 오고 errno 는 EPERM 입니다. 그룹 리더라서입니다.",
      "If 400 calls setsid it gets -1 with errno EPERM, because it is a group leader.",
    );
    result = null;
    k.fork(400, 401);
    push(
      401,
      "fork 한 401 은 그룹 400 에 든 평범한 구성원입니다.",
      "401, made by fork, is an ordinary member of group 400.",
    );
    result = { pid: 401, text: "setsid() = 401", ok: k.setsid(401) === "ok" };
    push(
      401,
      "401 의 setsid 는 성공합니다. 첫 fork 는 리더가 아닌 프로세스를 얻는 단계입니다.",
      "setsid in 401 succeeds. The first fork exists to get a process that is not a leader.",
      true,
    );
    return frames;
  };

  return [
    { label: say("이중 fork", "Double fork"), frames: double() },
    { label: say("setsid 가 실패할 때", "When setsid fails"), frames: eperm() },
  ];
}
