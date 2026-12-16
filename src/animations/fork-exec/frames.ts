// fork, exec, wait 장면의 단계 (OS-019). kernel.ts 의 작은 프로세스 표를 실제로 돌리며 단계마다 찍는다.
// 시나리오 넷: 셸이 명령 하나를 실행하는 순서, waitpid 와 상태 값 해석, 이중 fork 와 입양, fork 두 번과 복사된 stdio 버퍼.
// PID 는 읽기 쉬운 값으로 정했고, 호출의 차례와 값은 lab/out 의 strace 와 프로그램 출력에 맞췄다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { Kernel, TTY, type RunState } from "./kernel";

export const SCENARIOS = ["shell", "wait", "daemon", "twice"] as const;
export type ForkScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<ForkScenario, string>> = {
  ko: { shell: "셸의 순서", wait: "wait 와 상태", daemon: "이중 fork", twice: "fork 두 번" },
  en: {
    shell: "shell sequence",
    wait: "wait and status",
    daemon: "double fork",
    twice: "fork twice",
  },
};

export type Event =
  | "idle"
  | "read"
  | "fork"
  | "group"
  | "sleep"
  | "terminal"
  | "redirect"
  | "exec"
  | "write"
  | "buffer"
  | "zombie"
  | "signal"
  | "orphan"
  | "session"
  | "reap"
  | "none"
  | "echild"
  | "prompt";

export type RowKey =
  "ppid" | "pgid" | "sid" | "fd0" | "fd1" | "fd2" | "a" | "b" | "buf" | "st" | "status";

export interface SlotView {
  pid: number;
  phase: "unborn" | "live" | "gone";
  prog: string;
  state: RunState;
  rows: [RowKey, string][];
}

export interface ForkState {
  scenario: ForkScenario;
  /** 지금 실행한 호출. 없으면 빈 문자열 */
  op: string;
  actor: number;
  actorProg: string;
  /** 반환값. "sleep" 은 아직 돌아오지 않음, "never" 는 성공해서 돌아오지 않음, 빈 문자열은 표시하지 않음 */
  ret: string;
  event: Event;
  slots: SlotView[];
  edges: [number, number][];
  foreground: number;
  tty: string[];
  /** out.txt 의 줄. 파일이 아직 없으면 null */
  out: string[] | null;
  /** 마지막 waitpid 가 st 에 적은 값 */
  st: number | null;
  /** [거둔 프로세스, 거둔 쪽] */
  reaped: [number, number][];
  changed: string[];
}

const OUT = "out.txt";
const SLOTS: Record<ForkScenario, number[]> = {
  shell: [100, 200],
  wait: [300, 301, 302],
  daemon: [1, 400, 401, 402],
  twice: [500, 501, 502, 503],
};
/** 장면의 상자마다 보일 줄. 첫 상자(부모)만 다른 시나리오가 있다 */
export const ROWS: Record<ForkScenario, (slot: number) => RowKey[]> = {
  shell: () => ["ppid", "pgid", "fd0", "fd1", "fd2"],
  wait: (slot) => (slot === 0 ? ["ppid", "st"] : ["ppid", "status"]),
  daemon: () => ["ppid", "sid"],
  twice: () => ["ppid", "a", "b", "buf"],
};

export const hex = (n: number) => `0x${n.toString(16).padStart(4, "0")}`;

interface Step {
  op: string;
  actor: number;
  ret?: string | number;
  event: Event;
}

class Recorder {
  readonly frames: Frame<ForkState>[] = [];
  private seen = new Set<number>();
  private progs = new Map<number, string>();
  private prev: ForkState | null = null;
  readonly vars = new Map<number, { a: string; b: string }>();
  st: number | null = null;
  reaped: [number, number][] = [];

  constructor(
    private scenario: ForkScenario,
    private k: Kernel,
    private captions: readonly string[],
  ) {}

  private value(pid: number, key: RowKey): string {
    const p = this.k.get(pid);
    const fd = (i: number) => p.fds[i] ?? "-";
    switch (key) {
      case "ppid":
      case "pgid":
      case "sid":
        return String(p[key]);
      case "fd0":
        return fd(0);
      case "fd1":
        return fd(1);
      case "fd2":
        return fd(2);
      case "a":
      case "b":
        return this.vars.get(pid)?.[key] ?? "-";
      case "buf":
        return p.buf.length ? p.buf.map((l) => `"${l}\\n"`).join(" ") : "-";
      case "st":
        return this.st === null ? "-" : hex(this.st);
      case "status":
        return p.status === null ? "-" : hex(p.status);
    }
  }

  push(step: Step): void {
    const pids = SLOTS[this.scenario];
    const slots = pids.map((pid, i): SlotView => {
      const p = this.k.procs.get(pid);
      if (p) {
        this.seen.add(pid);
        this.progs.set(pid, p.prog);
      }
      return {
        pid,
        phase: p ? "live" : this.seen.has(pid) ? "gone" : "unborn",
        prog: this.progs.get(pid) ?? "",
        state: p?.state ?? "R",
        rows: p ? ROWS[this.scenario](i).map((key) => [key, this.value(pid, key)]) : [],
      };
    });
    const edges = slots
      .filter((s) => s.phase === "live" && pids.includes(this.k.get(s.pid).ppid))
      .filter((s) => this.k.procs.has(this.k.get(s.pid).ppid))
      .map((s): [number, number] => [this.k.get(s.pid).ppid, s.pid]);
    const state: ForkState = {
      scenario: this.scenario,
      op: step.op,
      actor: step.actor,
      actorProg: this.progs.get(step.actor) ?? "",
      ret: step.ret === undefined ? "" : String(step.ret),
      event: step.event,
      slots,
      edges,
      foreground: this.k.foreground,
      tty: [...(this.k.files.get(TTY) ?? [])],
      out: this.k.files.has(OUT) ? [...this.k.files.get(OUT)!] : null,
      st: this.st,
      reaped: [...this.reaped],
      changed: [],
    };
    if (this.prev) state.changed = diff(this.prev, state);
    this.prev = state;
    this.frames.push({ state, caption: this.captions[this.frames.length] });
  }

  /** waitpid 를 부르고, 거두었으면 st 와 기록을 고친다. 장면에 적을 반환값을 돌려준다 */
  wait(pid: number, target = -1, nohang = false): string {
    const r = this.k.waitpid(pid, target, nohang);
    if (r.kind === "none") return "0";
    if (r.kind === "sleep") return "sleep";
    if (r.kind === "ECHILD") return "-1 ECHILD";
    this.st = r.status;
    this.reaped.push([r.pid, pid]);
    return String(r.pid);
  }
}

/** 앞 단계와 달라진 것의 열쇠. 상자는 "200", 줄은 "200.ppid", 선은 "edge.402", 그 밖은 "tty", "out", "fg", "st", "reaped" */
function diff(a: ForkState, b: ForkState): string[] {
  const keys: string[] = [];
  b.slots.forEach((s, i) => {
    const o = a.slots[i];
    if (o.phase !== s.phase) {
      keys.push(`${s.pid}`);
      return;
    }
    if (o.prog !== s.prog) keys.push(`${s.pid}.prog`);
    if (o.state !== s.state) keys.push(`${s.pid}.state`);
    s.rows.forEach(([key, v], j) => {
      if (o.rows[j][1] !== v) keys.push(`${s.pid}.${key}`);
    });
  });
  for (const [from, to] of b.edges)
    if (!a.edges.some((e) => e[0] === from && e[1] === to)) keys.push(`edge.${to}`);
  if (a.foreground !== b.foreground) keys.push("fg");
  if (a.tty.length !== b.tty.length) keys.push("tty");
  if ((a.out?.length ?? -1) !== (b.out?.length ?? -1)) keys.push("out");
  if (a.reaped.length !== b.reaped.length) keys.push("st", "reaped");
  return keys;
}

const CAPTIONS: Record<Locale, Record<ForkScenario, readonly string[]>> = {
  ko: {
    shell: [
      "PID 100 의 bash 가 프롬프트를 찍고 한 줄이 들어오기를 기다립니다(S). 서술자 0, 1, 2 는 모두 터미널이고, 터미널의 앞쪽 그룹도 100 입니다.",
      '"uname > out.txt" 한 줄을 읽었습니다. uname 은 셸 내장 명령이 아니므로 bash 는 자식을 하나 만들어 그 안에서 실행합니다.',
      "fork 가 bash 를 복사해 PID 200 을 만들었습니다. 부모 쪽 fork 는 자식의 PID 200 을 돌려줍니다. 자식은 PID 와 PPID 만 새로 정해지고 프로그램, 그룹, 서술자는 bash 의 것 그대로입니다.",
      "같은 fork 호출이 자식에서도 돌아오고, 자식이 받는 값은 0 입니다. 두 프로세스는 같은 코드의 같은 자리에서 이 값만 보고 자기가 누구인지 압니다.",
      "자식이 자기만의 프로세스 그룹 200 을 만듭니다. bash 도 똑같은 호출을 합니다. 둘 중 누가 먼저 실행될지 모르므로, 어느 쪽이 먼저여도 그룹이 준비되게 하려는 것입니다.",
      "bash 는 waitpid 안에서 잡니다(S). 자식이 끝나야 돌아오고, WUNTRACED 를 주었으므로 Ctrl+Z 로 멈춰도 돌아옵니다.",
      "자식이 터미널의 앞쪽 그룹을 200 으로 바꿉니다. 이제 Ctrl+C 를 누르면 SIGINT 는 그룹 200 에만 가고 bash 는 받지 않습니다.",
      "자식이 exec 하기 전에 자기 서술자 1 을 out.txt 로 바꿉니다. 표는 프로세스마다 따로라서 bash 의 1 은 여전히 터미널입니다.",
      "execve 로 프로그램이 uname 이 됩니다. PID 200, PPID, 그룹, 서술자 표는 그대로입니다. 성공한 execve 는 돌아오지 않으므로 반환값이 없습니다.",
      "uname 은 서술자 1 에 씁니다. 그것이 터미널인지 out.txt 인지 uname 은 모릅니다. 셸이 표를 미리 고쳐 두었을 뿐입니다.",
      "uname 이 끝났습니다. 메모리와 서술자는 사라지고 PID 와 상태 값만 남은 좀비(Z)입니다. 부모 bash 에게 SIGCHLD 가 가고, 자던 waitpid 가 깨어납니다.",
      "waitpid 가 200 을 돌려주고 PID 200 은 표에서 사라집니다. 상태 값이 0x0000, 곧 종료 코드 0 이므로 bash 는 $? 에 0 을 둡니다.",
      "bash 가 터미널의 앞쪽 그룹을 다시 100 으로 돌리고 프롬프트를 찍은 뒤 다음 줄을 기다립니다. 화면에는 uname 의 출력이 없고 out.txt 에 Linux 가 있습니다.",
    ],
    wait: [
      "PID 300 의 jobs 는 자식 둘에게 일을 맡기고, 자기 일을 하는 사이사이 누가 끝났는지 확인하려 합니다.",
      "첫째 자식 301 을 만듭니다. 조금 일한 뒤 exit(3) 으로 끝날 프로세스입니다.",
      "둘째 자식 302 를 만듭니다. 이쪽은 시그널을 받을 때까지 끝나지 않습니다.",
      "WNOHANG 을 주면 끝난 자식이 없을 때 자지 않고 곧바로 0 을 돌려줍니다. jobs 는 R 상태 그대로 다른 일을 할 수 있습니다.",
      "301 이 exit(3) 으로 끝나 좀비가 됩니다. 커널이 남겨 둔 상태 값은 0x0300 입니다. 종료 코드 3 이 상위 8비트에 들어 있습니다.",
      "같은 호출이 이번에는 301 을 돌려줍니다. st 의 하위 7비트가 0 이므로 WIFEXITED 가 참이고, WEXITSTATUS 로 꺼낸 값은 3 입니다. 301 은 표에서 사라집니다.",
      "302 가 아직 살아 있으므로 다시 0 입니다. 0 은 오류가 아니라 기다릴 자식은 있지만 끝난 자식은 없다는 뜻입니다.",
      "jobs 가 302 에게 SIGTERM 을 보냅니다. 302 는 이 시그널을 처리하지 않아 시그널로 끝나고, 상태 값은 0x000f 입니다. 이번에는 시그널 번호 15 가 하위 7비트에 있습니다.",
      "하위 7비트가 0 도 0x7f 도 아니므로 WIFSIGNALED 가 참이고 WTERMSIG 는 15 입니다. 셸이라면 $? 에 128 + 15 = 143 을 둡니다. 확인 없이 WEXITSTATUS 부터 읽으면 0 이 나와 성공으로 잘못 봅니다.",
      "남은 자식이 하나도 없으면 -1 과 ECHILD 입니다. 0 과 -1 을 구별해야 반복문을 계속 돌지 멈출지 정할 수 있습니다.",
    ],
    daemon: [
      "PID 400 의 server 는 오래 걸리는 작업을 하나 띄우고 싶지만, 그것이 끝날 때까지 챙기고 싶지는 않습니다.",
      "먼저 자식 401 을 만듭니다. 401 은 곧 사라질 중간 다리입니다.",
      "401 이 새 세션을 만들어 SID 가 자기 PID 401 이 되고, 제어 터미널에서 떨어집니다. server 처럼 그룹의 리더인 프로세스는 setsid 를 부를 수 없어서 자식이 부릅니다.",
      "401 이 한 번 더 fork 해 402 를 만듭니다. 402 는 세션 401 에 속하지만 세션 리더가 아니므로 나중에 터미널을 제어 터미널로 얻지 못합니다.",
      "401 이 곧바로 끝납니다. 부모를 잃은 402 의 PPID 가 1 로 바뀝니다. 401 은 server 가 거둘 때까지 좀비입니다.",
      "server 는 바로 끝난 401 만 거두므로 거의 기다리지 않습니다. 402 는 이제 server 의 자식이 아니라서 기다릴 필요도, 기다릴 수도 없습니다.",
      "402 가 맡은 프로그램 backup 을 exec 합니다. 프로그램이 바뀌어도 부모는 그대로 PID 1 입니다.",
      "backup 이 끝나 좀비가 됩니다. SIGCHLD 는 처음 만든 server 쪽이 아니라 지금 부모인 PID 1 에게 갑니다.",
      "PID 1 이 입양한 402 를 거둡니다. server 가 wait 를 더 부르지 않아도 좀비가 하나도 남지 않았습니다.",
    ],
    twice: [
      "PID 500 의 twice 는 printf 를 한 번, fork 를 두 번 부르고 끝나는 프로그램입니다. 표준 출력은 파일 out.txt 로 돌려 두었습니다.",
      "표준 출력이 터미널이 아니면 stdio 는 출력을 모아 두었다가 한꺼번에 씁니다. x 는 아직 500 의 메모리 안 버퍼에 있고 out.txt 는 비어 있습니다.",
      "첫 fork 로 501 이 생깁니다. 메모리가 복사되므로 버퍼 속 x 도 함께 복사됩니다. 변수 a 는 부모에서 501, 자식에서 0 입니다.",
      "500 이 둘째 fork 를 부릅니다. 502 는 지금의 500 을 복사했으므로 a 는 501, 막 받은 b 는 0 이고 버퍼에도 x 가 있습니다.",
      "501 도 둘째 fork 를 부릅니다. 자식 503 은 a 와 b 가 모두 0 입니다. fork 를 두 번 썼는데 프로세스는 넷이고, 서로 다른 a, b 로 구별됩니다.",
      "503 이 main 에서 돌아와 끝날 때 exit 가 stdio 버퍼를 비웁니다. 복사해 온 x 가 out.txt 에 처음으로 적힙니다.",
      "501 의 wait 가 503 을 거둡니다. 503 은 500 의 자식이 아니라 손자라서 500 은 거둘 수 없습니다.",
      "501 이 끝나며 자기 버퍼의 x 를 씁니다. out.txt 는 두 줄입니다.",
      "502 가 끝나며 또 한 줄을 씁니다. 자식이 없으니 wait 는 바로 -1 로 끝났습니다.",
      "500 의 반복문이 501 과 502 를 거두고, 더 기다릴 자식이 없어 -1 을 받고 멈춥니다.",
      "500 의 버퍼까지 비워져 out.txt 는 네 줄입니다. printf 는 한 번 불렀습니다. fork 앞에서 fflush(stdout) 를 불렀다면 한 줄이었습니다. 끝난 500 은 셸이 거둡니다.",
    ],
  },
  en: {
    shell: [
      "bash, PID 100, has printed its prompt and waits for a line (S). Descriptors 0, 1 and 2 are all the terminal, and the terminal's foreground group is 100 too.",
      'It has read the line "uname > out.txt". uname is not a shell builtin, so bash makes a child and runs it in there.',
      "fork has copied bash into PID 200. In the parent, fork returns the child's PID, 200. Only the child's PID and PPID are new; its program, group and descriptors are still those of bash.",
      "The same fork call returns in the child as well, and the value there is 0. Both processes stand at the same place in the same code, and this value alone tells each of them which one it is.",
      "The child makes a process group of its own, 200. bash makes the very same call. Nobody knows which of the two runs first, so both do it and the group is ready either way.",
      "bash sleeps inside waitpid (S). It returns when the child ends, and because of WUNTRACED also when Ctrl+Z stops the child.",
      "The child makes 200 the terminal's foreground group. From now on Ctrl+C sends SIGINT to group 200 only, and bash does not get it.",
      "Before it calls exec, the child points its own descriptor 1 at out.txt. Each process has its own table, so descriptor 1 of bash is still the terminal.",
      "execve turns the program into uname. PID 200, the PPID, the group and the descriptor table stay as they are. A successful execve does not return, so there is no return value.",
      "uname writes to descriptor 1. Whether that is the terminal or out.txt, uname does not know. The shell simply fixed the table beforehand.",
      "uname has ended. Its memory and descriptors are gone, and it is a zombie (Z) with nothing left but a PID and a status value. SIGCHLD goes to its parent bash, and the sleeping waitpid wakes up.",
      "waitpid returns 200, and PID 200 disappears from the table. The status value is 0x0000, which means exit code 0, so bash puts 0 in $?.",
      "bash makes 100 the foreground group again, prints its prompt and waits for the next line. The screen shows no output of uname; out.txt holds Linux.",
    ],
    wait: [
      "jobs, PID 300, will hand work to two children and wants to check who has finished in between doing its own work.",
      "It makes the first child, 301. This one will work for a while and end with exit(3).",
      "It makes the second child, 302. This one does not end until a signal arrives.",
      "With WNOHANG, waitpid does not sleep when no child has ended: it returns 0 at once. jobs stays in state R and can do other work.",
      "301 ends with exit(3) and becomes a zombie. The status value the kernel keeps is 0x0300: the exit code 3 sits in the upper 8 bits.",
      "The same call returns 301 this time. The lower 7 bits of st are 0, so WIFEXITED is true and WEXITSTATUS gives 3. 301 disappears from the table.",
      "302 is still alive, so the answer is 0 again. 0 is not an error: it means there are children to wait for, but none has ended.",
      "jobs sends SIGTERM to 302. 302 does not handle this signal, so the signal ends it, and the status value is 0x000f. This time the signal number 15 sits in the lower 7 bits.",
      "The lower 7 bits are neither 0 nor 0x7f, so WIFSIGNALED is true and WTERMSIG is 15. A shell would put 128 + 15 = 143 in $?. Reading WEXITSTATUS without checking first would give 0 and look like success.",
      "With no children left, the result is -1 and ECHILD. Telling 0 from -1 is how a loop knows whether to go on or stop.",
    ],
    daemon: [
      "server, PID 400, wants to start a long job but does not want to look after it until it ends.",
      "First it makes a child, 401. 401 is a stepping stone that will be gone soon.",
      "401 makes a new session: its SID becomes its own PID, 401, and it has no controlling terminal. A process that leads its group, like server, cannot call setsid, so the child does it.",
      "401 forks once more and makes 402. 402 belongs to session 401 but is not the session leader, so it cannot acquire a controlling terminal later on.",
      "401 ends right away. 402 has lost its parent, and its PPID changes to 1. 401 itself is a zombie until server reaps it.",
      "server only reaps 401, which has already ended, so it hardly waits at all. 402 is no longer a child of server: server does not have to wait for it, and could not.",
      "402 execs the program it was made for, backup. The program changes, but its parent is still PID 1.",
      "backup ends and becomes a zombie. SIGCHLD goes to PID 1, its parent now, and not to server, where it all began.",
      "PID 1 reaps the 402 it adopted. server made no further wait call, and still not one zombie is left.",
    ],
    twice: [
      "twice, PID 500, calls printf once and fork twice and then ends. Its standard output has been redirected to the file out.txt.",
      "When standard output is not a terminal, stdio collects the output and writes it in one go later. x is still in a buffer in the memory of 500, and out.txt is empty.",
      "The first fork makes 501. Memory is copied, and the x in the buffer is copied with it. The variable a is 501 in the parent and 0 in the child.",
      "500 calls the second fork. 502 is a copy of 500 as it is now, so its a is 501, the b it has just received is 0, and its buffer holds x too.",
      "501 calls the second fork as well. Its child 503 has 0 in both a and b. Two fork lines have made four processes, and their a and b tell them apart.",
      "503 returns from main, and on the way out exit empties the stdio buffer. The x it got by copying is the first to be written to out.txt.",
      "The wait of 501 reaps 503. 503 is a grandchild of 500, not a child, so 500 could not reap it.",
      "501 ends and writes the x in its own buffer. out.txt has two lines.",
      "502 ends and writes one more line. It has no children, so its wait returned -1 at once.",
      "The loop in 500 reaps 501 and 502, then gets -1 because no children are left, and stops.",
      "The buffer of 500 is emptied too, and out.txt has four lines. printf was called once. With fflush(stdout) before the fork there would have been one line. The shell reaps 500.",
    ],
  },
};

function shell(r: Recorder, k: Kernel): void {
  k.boot({ pid: 100, ppid: 1, prog: "bash", state: "S" });
  k.foreground = 100;
  r.push({ op: "", actor: 100, event: "idle" });
  k.get(100).state = "R";
  k.write(100, 1, "$ uname > out.txt");
  r.push({ op: "read(0, ...)", actor: 100, event: "read" });
  const child = k.fork(100);
  r.push({ op: "fork()", actor: 100, ret: child, event: "fork" });
  r.push({ op: "fork()", actor: child, ret: 0, event: "fork" });
  k.setpgid(child, child);
  r.push({ op: `setpgid(${child}, ${child})`, actor: child, ret: 0, event: "group" });
  r.push({
    op: "waitpid(-1, &st, WUNTRACED | WCONTINUED)",
    actor: 100,
    ret: r.wait(100),
    event: "sleep",
  });
  k.foreground = k.get(child).pgid;
  r.push({ op: `tcsetpgrp(2, ${child})`, actor: child, ret: 0, event: "terminal" });
  k.redirect(child, 1, OUT);
  r.push({
    op: 'open("out.txt", ...) = 3; dup2(3, 1); close(3)',
    actor: child,
    event: "redirect",
  });
  k.exec(child, "uname");
  r.push({
    op: 'execve("/usr/bin/uname", ["uname"], envp)',
    actor: child,
    ret: "never",
    event: "exec",
  });
  k.write(child, 1, "Linux");
  r.push({ op: 'write(1, "Linux\\n", 6)', actor: child, ret: 6, event: "write" });
  k.exit(child, 0);
  r.push({ op: "exit(0)", actor: child, event: "zombie" });
  r.push({
    op: "waitpid(-1, &st, WUNTRACED | WCONTINUED)",
    actor: 100,
    ret: r.wait(100),
    event: "reap",
  });
  k.foreground = k.get(100).pgid;
  k.write(100, 1, "$");
  k.get(100).state = "S";
  r.push({ op: "tcsetpgrp(2, 100)", actor: 100, ret: 0, event: "prompt" });
}

function waiting(r: Recorder, k: Kernel): void {
  k.boot({ pid: 300, ppid: 100, prog: "jobs" });
  const poll = (nohang: boolean, event: Event) =>
    r.push({
      op: `waitpid(-1, &st, ${nohang ? "WNOHANG" : "0"})`,
      actor: 300,
      ret: r.wait(300, -1, nohang),
      event,
    });
  r.push({ op: "", actor: 300, event: "idle" });
  const a = k.fork(300);
  r.push({ op: "fork()", actor: 300, ret: a, event: "fork" });
  const b = k.fork(300);
  k.get(b).state = "S"; // pause()
  r.push({ op: "fork()", actor: 300, ret: b, event: "fork" });
  poll(true, "none");
  k.exit(a, 3);
  r.push({ op: "exit(3)", actor: a, event: "zombie" });
  poll(true, "reap");
  poll(true, "none");
  k.kill(b, 15);
  r.push({ op: `kill(${b}, SIGTERM)`, actor: 300, ret: 0, event: "signal" });
  poll(false, "reap");
  poll(true, "echild");
}

function daemon(r: Recorder, k: Kernel): void {
  k.boot({ pid: 1, ppid: 0, prog: "init", state: "S" });
  k.boot({ pid: 400, ppid: 1, prog: "server" });
  r.push({ op: "", actor: 400, event: "idle" });
  const mid = k.fork(400);
  r.push({ op: "fork()", actor: 400, ret: mid, event: "fork" });
  r.push({ op: "setsid()", actor: mid, ret: k.setsid(mid), event: "session" });
  const job = k.fork(mid);
  r.push({ op: "fork()", actor: mid, ret: job, event: "fork" });
  k.exit(mid, 0, false);
  r.push({ op: "_exit(0)", actor: mid, event: "orphan" });
  r.push({
    op: `waitpid(${mid}, &st, 0)`,
    actor: 400,
    ret: r.wait(400, mid),
    event: "reap",
  });
  k.exec(job, "backup");
  r.push({
    op: 'execve("/usr/local/bin/backup", ...)',
    actor: job,
    ret: "never",
    event: "exec",
  });
  k.exit(job, 0);
  r.push({ op: "exit(0)", actor: job, event: "zombie" });
  const got = r.wait(1);
  k.get(1).state = "S";
  r.push({ op: "waitpid(-1, &st, WNOHANG)", actor: 1, ret: got, event: "reap" });
}

function twice(r: Recorder, k: Kernel): void {
  k.boot({ pid: 500, ppid: 100, prog: "twice" });
  k.redirect(500, 1, OUT);
  r.push({ op: "", actor: 500, event: "idle" });
  k.printf(500, "x");
  r.push({ op: 'printf("x\\n")', actor: 500, event: "buffer" });
  const a = k.fork(500);
  r.vars.set(500, { a: `${a}`, b: "-" });
  r.vars.set(a, { a: "0", b: "-" });
  r.push({ op: "a = fork()", actor: 500, ret: a, event: "fork" });
  const second = (pid: number) => {
    const child = k.fork(pid);
    const v = r.vars.get(pid)!;
    r.vars.set(pid, { ...v, b: `${child}` });
    r.vars.set(child, { ...v, b: "0" });
    r.push({ op: "b = fork()", actor: pid, ret: child, event: "fork" });
    return child;
  };
  const b = second(500);
  const c = second(a);
  const leave = (pid: number) => {
    k.exit(pid, 0);
    r.push({ op: "exit(0)", actor: pid, event: "write" });
  };
  leave(c);
  r.push({ op: "wait(NULL)", actor: a, ret: r.wait(a), event: "reap" });
  leave(a);
  leave(b);
  const got = [r.wait(500), r.wait(500), r.wait(500)].map((x) => x.replace(" ECHILD", ""));
  r.push({ op: "while (wait(NULL) > 0) ;", actor: 500, ret: got.join(", "), event: "reap" });
  leave(500);
}

const RUN: Record<ForkScenario, { next: number; run: (r: Recorder, k: Kernel) => void }> = {
  shell: { next: 200, run: shell },
  wait: { next: 301, run: waiting },
  daemon: { next: 401, run: daemon },
  twice: { next: 501, run: twice },
};

export function forkFrames(scenario: ForkScenario, locale: Locale): Frame<ForkState>[] {
  const k = new Kernel(RUN[scenario].next);
  const r = new Recorder(scenario, k, CAPTIONS[locale][scenario]);
  RUN[scenario].run(r, k);
  return r.frames;
}

/** SVG aria-label 과 e2e 가 쓰는 한 줄 상태 */
export function stateLine(s: ForkState): string {
  const op = s.op ? `${s.actor}: ${s.op}${s.ret ? ` = ${s.ret}` : ""}` : "none";
  const slots = s.slots
    .map((p) =>
      p.phase === "live"
        ? `${p.pid} ${p.prog} ${p.state} [${p.rows.map(([k, v]) => `${k} ${v}`).join(", ")}]`
        : `${p.pid} ${p.phase}`,
    )
    .join("; ");
  const tail =
    s.scenario === "shell"
      ? `; foreground ${s.foreground}; out ${s.out === null ? "none" : s.out.join(" ") || "empty"}`
      : s.scenario === "twice"
        ? `; out ${s.out?.length ?? 0} lines`
        : `; reaped ${s.reaped.map((x) => `${x[0]} by ${x[1]}`).join(", ") || "none"}`;
  return `${s.scenario} ${s.event}; ${op}; ${slots}${tail}`;
}
