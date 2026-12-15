// systemd 장면 (OS-010). 세 시나리오를 작은 엔진으로 실제로 돌린다.
// - 시작 순서: 부팅 트랜잭션의 start 작업을 After= 순서대로 푼다. 작업은 After= 로 건 유닛에 아직 작업이 남아 있으면
//   기다리고(waiting), target 은 할 일이 없어 풀리는 순간 도달한다. 서비스는 시작이 끝나는 사건(exec 성공, READY=1)을
//   받아야 active 가 된다.
// - 죽으면 다시: Restart=on-failure 와 시작 횟수 제한(StartLimitIntervalSec=, StartLimitBurst=)을 센다.
// - 멈추기: SIGTERM, TimeoutStopSec= 기다림, SIGKILL, 그리고 SuccessExitStatus= 로 종료 값을 판정한다.
// 시각과 PID 는 예시 값(레슨 실험 값을 반올림)이고, 저널 문구는 레슨을 쓸 때 systemd 259 에서 본 문구다.
// 자바로 치면 systemd 의 작업 큐와 서비스 상태 머신을 작게 흉내 낸 클래스를 사건 하나마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type SystemdScenario = "boot" | "restart" | "stop";
export type StopSetting = "exit143" | "none" | "timeout";
export const SCENARIOS: readonly SystemdScenario[] = ["boot", "restart", "stop"];
export const STOP_SETTINGS: readonly StopSetting[] = ["exit143", "none", "timeout"];

export const SCENARIO_LABELS: Record<Locale, Record<SystemdScenario, string>> = {
  ko: { boot: "시작 순서", restart: "죽으면 다시", stop: "멈추기" },
  en: { boot: "Boot order", restart: "Restart on failure", stop: "Stopping" },
};
export const SETTING_LABELS: Record<Locale, Record<StopSetting, string>> = {
  ko: { exit143: "SuccessExitStatus=143", none: "없음", timeout: "TimeoutStopSec=3s" },
  en: {
    exit143: "SuccessExitStatus=143",
    none: "None",
    timeout: "TimeoutStopSec=3s",
  },
};
export const SETTING_GROUP_LABEL: Record<Locale, string> = { ko: "설정", en: "Setting" };

/** systemctl(1) 의 ACTIVE 상태 (reloading 등은 장면에 나오지 않는다) */
export type ActiveState = "inactive" | "activating" | "active" | "deactivating" | "failed";
export interface Job {
  type: "start" | "stop";
  state: "waiting" | "running";
}
/** failed 일 때 칩 옆에 붙이는 Result= */
export type UnitResult = "exit-code" | "timeout";

export interface UnitRow {
  name: string;
  /** Description= (저널 줄에 쓴다) */
  description: string;
  active: ActiveState;
  /** SUB 상태. 서비스는 dead, start, running, auto-restart, ..., target 은 dead, active */
  sub: string;
  job: Job | null;
  result: UnitResult | null;
  /** Main PID. 주 프로세스가 없으면 null */
  pid: number | null;
  /** 다시 시작 횟수(NRestarts). 이 칸이 없는 시나리오거나 숨길 때 null */
  restarts: number | null;
}

export interface JournalLine {
  /** 시나리오 처음부터 지난 초 */
  time: number;
  /** 줄을 남긴 프로그램 이름: systemd, java */
  ident: string;
  pid: number;
  text: string;
}

/** 시작 횟수 띠의 틱. queued 는 시작 요청을 받고 제한을 확인하기 전, refused 는 거절 */
export type TickKind = "ok" | "queued" | "refused";
export interface StartTick {
  time: number;
  kind: TickKind;
}
export interface StartBand {
  /** 시간 창이 열린 시각. 창이 없으면 null */
  begin: number | null;
  /** StartLimitIntervalSec= (초) */
  interval: number;
  /** StartLimitBurst= */
  burst: number;
  ticks: readonly StartTick[];
}

export type HookState = "idle" | "running" | "done" | "killed";
export interface StopView {
  /** TimeoutStopSec= (초) */
  timeoutSec: number;
  /** stop 을 보낸 뒤 지난 초. 멈추기 전에는 null */
  elapsed: number | null;
  cgroup: string;
  /** cgroup 안의 프로세스 */
  procs: readonly { pid: number; comm: string }[];
  /** 이번 단계에 cgroup 으로 보낸 시그널 */
  signals: readonly string[];
  /** JVM 종료 훅 */
  hook: HookState;
}

export interface SystemdState {
  scenario: SystemdScenario;
  /** "멈추기" 의 설정. 다른 시나리오는 null */
  setting: StopSetting | null;
  /** 시나리오 처음부터 지난 초. 처음 상태(사건 전)는 null */
  time: number | null;
  /** 이번 단계에 실행한 명령 ("$ systemctl ..."). 두 언어에 같다 */
  command: string | null;
  /** 명령 없이 일어난 사건 (locale 문구). command 가 있으면 null */
  event: string | null;
  /** 명령이 터미널에 찍은 줄 (있을 때) */
  output: string | null;
  units: readonly UnitRow[];
  /** 이번 단계에 저널에 새로 찍힌 줄 (최대 JOURNAL_MAX 줄, 두 언어에 같다) */
  journal: readonly JournalLine[];
  /** "죽으면 다시" 의 시작 횟수 띠 */
  band: StartBand | null;
  /** "멈추기" 의 멈춤 시간 막대와 cgroup */
  stop: StopView | null;
  /** 이번 단계에 바뀐 칸 (cells 의 열쇠) */
  changed: readonly string[];
}

export const JOURNAL_MAX = 4;

const r3 = (x: number) => Math.round(x * 1000) / 1000;

// ---------------------------------------------------------------- 문구

const TEXT = {
  ko: {
    ev: {
      initial: "처음 상태",
      boot: "부팅: default.target = multi-user.target",
      dispatch: (units: string[]) => `작업 실행: ${units.join(", ")}`,
      exec: (unit: string) => `${unit}: exec 성공`,
      notify: (unit: string) => `${unit}: READY=1`,
      network: "네트워크 설정 끝",
      exited: (who: "main" | "jvm", code: number) =>
        `${who === "main" ? "주 프로세스" : "JVM"} 끝남 (종료 값 ${code})`,
      restartSec: (sec: number) => `RestartSec=${sec}s 지남`,
      limitHit: "시작 제한에 걸림",
      hookStart: "JVM 이 SIGTERM 을 받아 종료 훅 시작",
      hookDone: "종료 훅 끝",
      timeout: (sec: number) => `TimeoutStopSec=${sec}s 지남`,
      killed: "SIGKILL 로 끝남",
    },
    boot: {
      start:
        "부팅: 기본 목표 multi-user.target 까지 가는 트랜잭션에 start 작업 5개가 들어갑니다. 다섯 유닛 모두 inactive (dead) 상태이고 작업은 waiting 입니다.",
      "dispatch:postgresql.service+redis.service":
        "After= 로 기다릴 것이 없는 postgresql.service 와 redis.service 가 함께 시작합니다. 둘 다 activating (start) 상태, 작업은 running 입니다. app.service 는 After= 로 건 둘이 아직 끝나지 않아 waiting 입니다.",
      "ready:redis.service":
        "redis.service 의 exec 가 성공해 active (running) 상태가 됩니다. app.service 는 redis.service 와 순서를 걸지 않았으므로 여전히 postgresql.service 와 network-online.target 을 기다립니다.",
      network:
        "네트워크 설정이 끝나 network-online.target 에 도달합니다. target 은 할 일이 없어 바로 active (active) 상태가 됩니다. app.service 는 postgresql.service 하나를 더 기다립니다.",
      "ready:postgresql.service":
        "postgresql.service 가 READY=1 을 보냅니다. Type=notify 라서 이때 시작이 끝나 active (running) 상태가 됩니다.",
      "dispatch:app.service":
        "app.service 의 After= 가 모두 풀려 작업이 running 이 되고, activating (start) 상태로 시작합니다.",
      "ready:app.service":
        "app.service 의 exec 가 성공해 active (running) 상태가 됩니다. multi-user.target 은 Wants= 로 끌어온 app.service 와 redis.service 를 기다렸다가(target 은 Wants= 에 After= 를 더한다) 이제 도달합니다.",
    } as Record<string, string>,
    restart: {
      initial: (interval: number, burst: number, runFor: number) =>
        `crash.service 에는 Restart=on-failure 와 RestartSec=1s 가 있고, 시작 제한은 기본값인 ${interval}초에 ${burst}번입니다. 시작하면 ${runFor}초 뒤 종료 값 1 로 끝납니다. 지금은 inactive (dead) 상태입니다.`,
      started: (interval: number, k: number, pid: number) =>
        `손으로 시작합니다. ${interval}초 창이 여기서 열리고 띠에 ${k}번째 시작이 찍힙니다. 주 프로세스는 PID ${pid} 입니다.`,
      exited: () =>
        "주 프로세스가 종료 값 1 로 끝납니다. 깨끗하지 않은 종료 값이라 Restart=on-failure 가 다시 띄우기로 하고, activating (auto-restart) 상태로 RestartSec=1s 를 쉽니다.",
      restarted: (n: number, pid: number, k: number, interval: number) =>
        `RestartSec=1s 가 지나 다시 시작 작업이 잡힙니다(다시 시작 횟수 ${n}). activating (start) 상태를 거쳐, PID ${pid} 인 새 프로세스로 active (running) 상태가 됩니다. ${interval}초 창 안에서 ${k}번째 시작입니다.`,
      queued: (n: number, k: number) =>
        `RestartSec=1s 가 지나 ${k}번째 시작 작업이 잡힙니다(다시 시작 횟수 ${n}). activating (auto-restart-queued) 상태에서 시작 제한을 확인합니다.`,
      refused: (begin: number, interval: number, burst: number, k: number) =>
        `시작 제한에 걸립니다. ${begin}초에 연 창이 아직 ${interval}초를 넘기지 않았는데 이미 ${burst}번 시작했으므로, ${k}번째 시작은 거절되고 failed (failed) 상태로 남습니다.`,
      manualRefused: (begin: number, interval: number) =>
        `손으로 시작해도 ${begin}초에 연 ${interval}초 창이 아직 열려 있어 거절됩니다. systemctl 은 종료 값 1 로 끝나고 유닛은 failed 상태 그대로입니다.`,
      reset: () =>
        "systemctl reset-failed 가 failed 상태와 시작 횟수를 지웁니다. 유닛은 inactive (dead) 상태가 되고 띠가 비워집니다.",
      startedAgain: (interval: number, pid: number) =>
        `다시 손으로 시작하면 새 ${interval}초 창이 열리고 이번에는 시작됩니다. 주 프로세스는 PID ${pid} 입니다.`,
    },
    stop: {
      initial: (timeout: number, success: boolean, hook: number) =>
        `app.service 는 Main PID 4321 인 자바 서비스입니다. 설정: KillMode=control-group, TimeoutStopSec=${timeout}s, ${success ? "SuccessExitStatus=143" : "SuccessExitStatus= 없음"}. 종료 훅은 ${hook}초 걸립니다.`,
      stopping: (timeout: number) =>
        `systemctl stop: ExecStop= 이 없으므로 바로 cgroup 의 모든 프로세스에 SIGTERM 과 SIGCONT 를 보내고, deactivating (stop-sigterm) 상태로 TimeoutStopSec=${timeout}s 를 기다리기 시작합니다.`,
      hookStart: () =>
        "JVM 이 SIGTERM 을 받아 종료 훅을 돌리기 시작합니다. systemd 는 계속 기다립니다.",
      hookDone: () =>
        "종료 훅이 끝났습니다. JVM 은 곧 128 + 15 = 143 을 종료 값으로 삼아 스스로 끝납니다.",
      clean: () =>
        "JVM 이 종료 값 143 으로 끝납니다. SuccessExitStatus=143 이 있어 깨끗한 종료로 보고, 유닛은 inactive (dead) 상태가 됩니다. cgroup 도 비었습니다.",
      unclean: () =>
        "JVM 이 종료 값 143 으로 끝납니다. code=exited 이고 0 이 아니므로 깨끗하지 않은 종료라서 failed (Result: exit-code) 상태로 남습니다. systemctl stop 자체는 0 을 돌려주었습니다.",
      timedOut: (timeout: number) =>
        `${timeout}초가 지나도 종료 훅이 끝나지 않아 stop-sigterm 의 시간이 다 됩니다. deactivating (stop-sigkill) 상태로 넘어가 cgroup 에 남은 java 에 SIGKILL 을 보냅니다.`,
      killed: () =>
        "JVM 이 SIGKILL 로 죽어 종료 훅은 끝나지 못했습니다. 결과가 timeout 이라 failed (Result: timeout) 상태가 됩니다.",
    },
  },
  en: {
    ev: {
      initial: "Initial state",
      boot: "Boot: default.target = multi-user.target",
      dispatch: (units: string[]) => `Run jobs: ${units.join(", ")}`,
      exec: (unit: string) => `${unit}: exec succeeded`,
      notify: (unit: string) => `${unit}: READY=1`,
      network: "Network configured",
      exited: (who: "main" | "jvm", code: number) =>
        `${who === "main" ? "Main process" : "JVM"} exited with code ${code}`,
      restartSec: (sec: number) => `RestartSec=${sec}s elapsed`,
      limitHit: "Start limit hit",
      hookStart: "JVM got SIGTERM, shutdown hook starts",
      hookDone: "Shutdown hook finished",
      timeout: (sec: number) => `TimeoutStopSec=${sec}s elapsed`,
      killed: "Killed by SIGKILL",
    },
    boot: {
      start:
        "Boot: a transaction toward the default target multi-user.target queues 5 start jobs. All five units are inactive (dead) and every job is waiting.",
      "dispatch:postgresql.service+redis.service":
        "postgresql.service and redis.service have nothing to wait for in After=, so they start together: activating (start), job running. app.service stays waiting because the two units in its After= have not finished.",
      "ready:redis.service":
        "redis.service execs successfully and becomes active (running). app.service has no ordering with redis.service, so it is still waiting for postgresql.service and network-online.target.",
      network:
        "Network setup finishes and network-online.target is reached. A target has nothing to run, so it goes straight to active (active). app.service still waits for postgresql.service.",
      "ready:postgresql.service":
        "postgresql.service sends READY=1. With Type=notify that is when startup ends, so it becomes active (running).",
      "dispatch:app.service":
        "Every unit in the After= of app.service is done, so its job runs and it starts in activating (start).",
      "ready:app.service":
        "app.service execs successfully and becomes active (running). multi-user.target waited for app.service and redis.service, which it pulls in with Wants= (a target adds After= to its Wants=), and is now reached.",
    } as Record<string, string>,
    restart: {
      initial: (interval: number, burst: number, runFor: number) =>
        `crash.service has Restart=on-failure and RestartSec=1s, and the default start limit of ${burst} starts in ${interval} seconds. Each time it starts, it exits with code 1 after ${runFor} seconds. It is inactive (dead) now.`,
      started: (interval: number, k: number, pid: number) =>
        `A manual start. The ${interval}-second window opens here and start ${k} is marked on the strip. The main process is PID ${pid}.`,
      exited: () =>
        "The main process exits with code 1. That is an unclean exit code, so Restart=on-failure decides to restart and the unit waits RestartSec=1s in activating (auto-restart).",
      restarted: (n: number, pid: number, k: number, interval: number) =>
        `RestartSec=1s has passed and a restart job is queued (restart counter ${n}). Through activating (start) the unit becomes active (running) with a new process, PID ${pid}. That is start ${k} inside the ${interval}-second window.`,
      queued: (n: number, k: number) =>
        `RestartSec=1s has passed and start ${k} is queued (restart counter ${n}). In activating (auto-restart-queued) the start limit is checked.`,
      refused: (begin: number, interval: number, burst: number, k: number) =>
        `The start limit is hit: the window opened at ${begin} s is not ${interval} seconds old yet and already holds ${burst} starts, so start ${k} is refused and the unit stays failed (failed).`,
      manualRefused: (begin: number, interval: number) =>
        `A manual start is refused too, because the ${interval}-second window opened at ${begin} s is still open. systemctl exits with 1 and the unit stays failed.`,
      reset: () =>
        "systemctl reset-failed clears the failed state and the start count. The unit becomes inactive (dead) and the strip empties.",
      startedAgain: (interval: number, pid: number) =>
        `Another manual start opens a new ${interval}-second window, and this time it starts. The main process is PID ${pid}.`,
    },
    stop: {
      initial: (timeout: number, success: boolean, hook: number) =>
        `app.service is a Java service with main PID 4321. Settings: KillMode=control-group, TimeoutStopSec=${timeout}s, ${success ? "SuccessExitStatus=143" : "no SuccessExitStatus="}. The shutdown hook takes ${hook} s.`,
      stopping: (timeout: number) =>
        `systemctl stop: there is no ExecStop=, so SIGTERM and SIGCONT go straight to every process in the cgroup, and the unit starts waiting TimeoutStopSec=${timeout}s in deactivating (stop-sigterm).`,
      hookStart: () =>
        "The JVM receives SIGTERM and starts its shutdown hook. systemd keeps waiting.",
      hookDone: () =>
        "The shutdown hook has finished. The JVM is about to exit on its own with 128 + 15 = 143 as its exit code.",
      clean: () =>
        "The JVM exits with code 143. SuccessExitStatus=143 makes that a clean exit, so the unit becomes inactive (dead). The cgroup is empty too.",
      unclean: () =>
        "The JVM exits with code 143. It is code=exited and not 0, so it is an unclean exit and the unit stays failed (Result: exit-code). systemctl stop itself still returned 0.",
      timedOut: (timeout: number) =>
        `${timeout} seconds pass and the shutdown hook is still running, so stop-sigterm times out. The unit moves to deactivating (stop-sigkill) and sends SIGKILL to the java process left in the cgroup.`,
      killed: () =>
        "The JVM dies from SIGKILL before its hook finishes. The result is timeout, so the unit becomes failed (Result: timeout).",
    },
  },
} satisfies Record<Locale, unknown>;

export const SYSTEMD_TEXT = TEXT;

// ---------------------------------------------------------------- 기록기

interface Scene {
  units: UnitRow[];
  band: StartBand | null;
  stop: StopView | null;
}
interface Top {
  command?: string;
  event?: string;
  output?: string;
}

/** 상태 칸의 열쇠 (changed 에 쓴다). 시각, 맨 위 줄, 저널은 단계마다 바뀌므로 넣지 않는다 */
function cells(s: Scene): Map<string, string> {
  const m = new Map<string, string>();
  for (const u of s.units) {
    m.set(`active:${u.name}`, u.active);
    m.set(`sub:${u.name}`, u.sub);
    m.set(`job:${u.name}`, u.job ? `${u.job.type} ${u.job.state}` : "");
    m.set(`result:${u.name}`, u.result ?? "");
    m.set(`pid:${u.name}`, u.pid === null ? "" : String(u.pid));
    m.set(`restarts:${u.name}`, u.restarts === null ? "" : String(u.restarts));
  }
  if (s.band)
    m.set("band", `${s.band.begin} ${s.band.ticks.map((k) => `${k.time}${k.kind}`).join(",")}`);
  if (s.stop) {
    m.set("cgroup", s.stop.procs.map((p) => `${p.pid} ${p.comm}`).join(","));
    m.set("hook", s.stop.hook);
  }
  return m;
}

/** 단계마다 장면을 복사해 프레임으로 쌓는다. 저널 줄은 push 사이에 모은 것만 그 프레임에 들어간다 */
class Recorder {
  readonly frames: Frame<SystemdState>[] = [];
  private prev = new Map<string, string>();
  private lines: JournalLine[] = [];

  constructor(
    private readonly scenario: SystemdScenario,
    private readonly setting: StopSetting | null,
    readonly scene: Scene,
  ) {}

  log(time: number, ident: string, pid: number, text: string) {
    this.lines.push({ time, ident, pid, text });
  }
  sys(time: number, text: string) {
    this.log(time, "systemd", 1, text);
  }

  push(time: number | null, top: Top, caption: string) {
    if (this.lines.length > JOURNAL_MAX) throw new Error(`저널 줄이 ${this.lines.length}개`);
    const sc = this.scene;
    const snap: Scene = {
      units: sc.units.map((u) => ({ ...u, job: u.job && { ...u.job } })),
      band: sc.band && { ...sc.band, ticks: sc.band.ticks.map((k) => ({ ...k })) },
      stop: sc.stop && {
        ...sc.stop,
        procs: sc.stop.procs.map((p) => ({ ...p })),
        signals: [...sc.stop.signals],
      },
    };
    const now = cells(snap);
    const changed =
      this.frames.length === 0
        ? []
        : [...now].filter(([k, v]) => this.prev.get(k) !== v).map(([k]) => k);
    this.frames.push({
      state: {
        scenario: this.scenario,
        setting: this.setting,
        time,
        command: top.command ?? null,
        event: top.command ? null : (top.event ?? null),
        output: top.output ?? null,
        ...snap,
        journal: this.lines,
        changed,
      },
      caption,
    });
    this.prev = now;
    this.lines = [];
  }
}

const row = (name: string, description: string, init: Partial<UnitRow> = {}): UnitRow => ({
  name,
  description,
  active: "inactive",
  sub: "dead",
  job: null,
  result: null,
  pid: null,
  restarts: null,
  ...init,
});
/** 칸 바꾸기. Partial 로 받아 칸 이름과 값을 타입으로 검사한다 */
const set = (r: UnitRow, patch: Partial<UnitRow>) => Object.assign(r, patch);

// ---------------------------------------------------------------- 시나리오 1: 시작 순서

export interface BootUnit {
  name: string;
  description: string;
  kind: "target" | "service";
  /** 서비스가 언제 "시작됐다" 고 보나 (systemd.service(5) 의 Type=) */
  type?: "exec" | "notify";
  /** 이 유닛의 작업이 기다리는 유닛 (After=) */
  after: string[];
  /** 장면 밖의 조건: network-online.target 은 네트워크 설정이 끝나야 풀린다 */
  gate?: "network";
}

// 표의 위에서 아래 순서. multi-user.target 의 after 는 유닛 파일에 적지 않은 기본 의존이다:
// target 은 Wants=, Requires= 로 끌어온 유닛에 After= 를 더한다 (systemd.target(5) 의 Default Dependencies).
// network-online.target 은 실제로는 NetworkManager-wait-online.service 같은 서비스가 끝나야 도달한다.
// 장면은 그 서비스를 그리지 않고 "네트워크 설정 끝" 사건 하나로 줄인다.
export const BOOT_UNITS: readonly BootUnit[] = [
  {
    name: "multi-user.target",
    description: "Multi-User System",
    kind: "target",
    after: ["app.service", "redis.service"],
  },
  {
    name: "network-online.target",
    description: "Network is Online",
    kind: "target",
    after: [],
    gate: "network",
  },
  {
    name: "postgresql.service",
    description: "PostgreSQL demo",
    kind: "service",
    type: "notify",
    after: [],
  },
  { name: "redis.service", description: "Redis demo", kind: "service", type: "exec", after: [] },
  {
    name: "app.service",
    description: "Example Spring Boot app",
    kind: "service",
    type: "exec",
    after: ["postgresql.service", "network-online.target"],
  },
];

/** 장면에 그리는 관계: app.service 의 After= 화살표, multi-user.target 의 Wants= 점선 */
export const BOOT_DEPS = {
  after: [
    ["app.service", "postgresql.service"],
    ["app.service", "network-online.target"],
  ],
  wants: [
    ["multi-user.target", "app.service"],
    ["multi-user.target", "redis.service"],
  ],
} as const satisfies Record<"after" | "wants", readonly (readonly [string, string])[]>;

export type BootEvent =
  | { time: number; kind: "dispatch" }
  | { time: number; kind: "ready"; unit: string }
  | { time: number; kind: "network" };

/** 부팅의 사건. dispatch 는 관리자가 기다릴 것이 없는 작업을 실행하는 때, ready 는 서비스의 시작이 끝나는 때 */
export const BOOT_EVENTS: readonly BootEvent[] = [
  { time: 0.01, kind: "dispatch" },
  { time: 0.03, kind: "ready", unit: "redis.service" },
  { time: 1.2, kind: "network" },
  { time: 2.0, kind: "ready", unit: "postgresql.service" },
  { time: 2.001, kind: "dispatch" },
  { time: 2.02, kind: "ready", unit: "app.service" },
];

/** After= 화살표 가운데 아직 기다리게 하는 것: 화살표 끝 유닛에 작업이 남아 있다 */
export function pendingAfter(s: SystemdState): [string, string][] {
  const jobOf = new Map(s.units.map((u) => [u.name, u.job]));
  return BOOT_DEPS.after
    .filter(([, to]) => jobOf.get(to))
    .map(([from, to]): [string, string] => [from, to]);
}

/** 사건 목록으로 부팅을 돌린다. 사건이 순서 규칙과 맞지 않으면(풀린 작업이 없는 dispatch 등) 던진다 */
export function simulateBoot(events: readonly BootEvent[], locale: Locale): Frame<SystemdState>[] {
  const t = TEXT[locale];
  const rec = new Recorder("boot", null, {
    units: BOOT_UNITS.map((u) =>
      row(u.name, u.description, { job: { type: "start", state: "waiting" } }),
    ),
    band: null,
    stop: null,
  });
  const rows = new Map(rec.scene.units.map((r) => [r.name, r]));
  const spec = new Map(BOOT_UNITS.map((u) => [u.name, u]));
  const gates = new Set<string>();
  const get = (name: string) => {
    const r = rows.get(name);
    if (!r) throw new Error(`모르는 유닛 ${name}`);
    return r;
  };
  /** After= 로 건 유닛에 작업이 남아 있지 않고 장면 밖 조건도 풀렸는가 */
  const runnable = (u: BootUnit) =>
    get(u.name).job?.state === "waiting" &&
    u.after.every((a) => get(a).job === null) &&
    (!u.gate || gates.has(u.gate));
  /** target 은 풀리는 순간 도달한다. 하나가 도달하면 다른 target 이 풀릴 수 있어 되풀이한다 */
  const settle = (time: number) => {
    for (let moved = true; moved;) {
      moved = false;
      for (const u of BOOT_UNITS) {
        if (u.kind !== "target" || !runnable(u)) continue;
        set(get(u.name), { active: "active", sub: "active", job: null });
        rec.sys(time, `Reached target ${u.name} - ${u.description}.`);
        moved = true;
      }
    }
  };

  settle(0);
  rec.push(0, { event: t.ev.boot }, t.boot.start);
  const caption = (key: string) => {
    const c = t.boot[key];
    if (!c) throw new Error(`단계 설명 없음: ${key}`);
    return c;
  };

  for (const e of events) {
    if (e.kind === "dispatch") {
      const started = BOOT_UNITS.filter((u) => u.kind === "service" && runnable(u));
      if (started.length === 0) throw new Error(`${e.time}: 풀린 작업이 없다`);
      for (const u of started) {
        set(get(u.name), {
          active: "activating",
          sub: "start",
          job: { type: "start", state: "running" },
        });
        rec.sys(e.time, `Starting ${u.name} - ${u.description}...`);
      }
      settle(e.time);
      const names = started.map((u) => u.name);
      rec.push(e.time, { event: t.ev.dispatch(names) }, caption(`dispatch:${names.join("+")}`));
    } else if (e.kind === "ready") {
      const u = spec.get(e.unit);
      const r = get(e.unit);
      if (!u || u.kind !== "service" || r.job?.state !== "running")
        throw new Error(`${e.time}: ${e.unit} 는 시작 중이 아니다`);
      set(r, { active: "active", sub: "running", job: null });
      rec.sys(e.time, `Started ${u.name} - ${u.description}.`);
      settle(e.time);
      const ev = u.type === "notify" ? t.ev.notify(u.name) : t.ev.exec(u.name);
      rec.push(e.time, { event: ev }, caption(`ready:${u.name}`));
    } else {
      gates.add("network");
      settle(e.time);
      rec.push(e.time, { event: t.ev.network }, caption("network"));
    }
  }
  return rec.frames;
}

// ---------------------------------------------------------------- 시나리오 2: 죽으면 다시

/**
 * 시작 횟수 제한. systemd.unit(5): interval 동안 burst 번보다 많이 시작하려 하면 더는 시작하지 않는다.
 * 창은 첫 시작 때 열고 interval 이 지나면 다음 시작 때 새로 연다. 거절된 시작도 횟수에 든다.
 * reset() 은 systemctl reset-failed 가 횟수를 지우는 것.
 */
export class StartLimit {
  begin: number | null = null;
  count = 0;
  constructor(
    readonly interval: number,
    readonly burst: number,
  ) {}
  allow(time: number): boolean {
    if (this.begin === null || time - this.begin > this.interval) {
      this.begin = time;
      this.count = 1;
      return true;
    }
    this.count++;
    return this.count <= this.burst;
  }
  reset() {
    this.begin = null;
    this.count = 0;
  }
}

/** crash.service. 시각은 실험 값(0, 1.43, 2.90, 4.41, 5.90, 거절 7.37)을 반올림한 예시 값 */
export const CRASH = {
  name: "crash.service",
  description: "Demo crashing service",
  /** 시작부터 종료 값 1 로 끝날 때까지 */
  runFor: 0.3,
  /** 끝나고 다음 시작까지. RestartSec=1s 에 실험에서 본 늦음을 더해 반올림 */
  gap: 1.2,
  restartSec: 1,
  interval: 10,
  burst: 5,
  firstPid: 4321,
  /** 거절 뒤 손으로 하는 일의 시각 */
  retryAt: 8.0,
  resetAt: 9.0,
  startAgainAt: 9.5,
} as const;

const JOB_FAILED =
  "Job for crash.service failed because the control process exited with error code.";

function restartFrames(locale: Locale): Frame<SystemdState>[] {
  const t = TEXT[locale];
  const tr = t.restart;
  const c = CRASH;
  const limit = new StartLimit(c.interval, c.burst);
  const unit = row(c.name, c.description, { restarts: 0 });
  const band: StartBand = { begin: null, interval: c.interval, burst: c.burst, ticks: [] };
  const rec = new Recorder("restart", null, { units: [unit], band, stop: null });
  const cmdStart = `$ systemctl start ${c.name}`;
  let pid = c.firstPid;
  let starts = 0;
  const tick = (time: number, kind: TickKind) => {
    band.begin = limit.begin;
    band.ticks = [...band.ticks, { time, kind }];
  };
  const run = (time: number) => {
    starts++;
    set(unit, { active: "active", sub: "running", pid: pid++, result: null });
    tick(time, "ok");
    rec.sys(time, `Started ${c.name} - ${c.description}.`);
  };

  rec.push(null, { event: t.ev.initial }, tr.initial(c.interval, c.burst, c.runFor));

  let time = 0;
  if (!limit.allow(time)) throw new Error("첫 시작이 거절됨");
  run(time);
  rec.push(time, { command: cmdStart }, tr.started(c.interval, starts, unit.pid!));

  for (let guard = 0; ; guard++) {
    if (guard > 20) throw new Error("다시 시작이 끝나지 않는다");
    // 주 프로세스가 종료 값 1 로 끝남: 깨끗하지 않은 종료 값이라 on-failure 가 다시 띄운다
    time = r3(time + c.runFor);
    set(unit, { active: "activating", sub: "auto-restart", pid: null });
    rec.sys(time, `${c.name}: Main process exited, code=exited, status=1/FAILURE`);
    rec.sys(time, `${c.name}: Failed with result 'exit-code'.`);
    rec.push(time, { event: t.ev.exited("main", 1) }, tr.exited());

    // RestartSec= 가 지나 다시 시작 작업을 잡는다. 시작이 허락되면 같은 단계에 보이고,
    // 거절되면 작업을 잡은 단계(auto-restart-queued)와 거절한 단계를 나눠 보인다
    time = r3(time + c.gap);
    unit.restarts = (unit.restarts ?? 0) + 1;
    rec.sys(time, `${c.name}: Scheduled restart job, restart counter is at ${unit.restarts}.`);
    const ev = t.ev.restartSec(c.restartSec);
    if (limit.allow(time)) {
      run(time);
      rec.push(time, { event: ev }, tr.restarted(unit.restarts, unit.pid!, starts, c.interval));
      continue;
    }
    set(unit, { sub: "auto-restart-queued" });
    tick(time, "queued");
    rec.push(time, { event: ev }, tr.queued(unit.restarts, starts + 1));

    set(unit, { active: "failed", sub: "failed", result: "exit-code" });
    band.ticks = band.ticks.map((k) => (k.kind === "queued" ? { ...k, kind: "refused" } : k));
    rec.sys(time, `${c.name}: Start request repeated too quickly.`);
    rec.sys(time, `${c.name}: Failed with result 'exit-code'.`);
    rec.sys(time, `Failed to start ${c.name} - ${c.description}.`);
    rec.push(
      time,
      { event: t.ev.limitHit },
      tr.refused(limit.begin!, c.interval, c.burst, starts + 1),
    );
    break;
  }

  // 창이 지나기 전에 손으로 시작해도 같은 제한에 걸린다
  time = c.retryAt;
  if (limit.allow(time)) throw new Error("창 안의 손 시작이 허락됨");
  tick(time, "refused");
  rec.sys(time, `${c.name}: Start request repeated too quickly.`);
  rec.push(
    time,
    { command: cmdStart, output: JOB_FAILED },
    tr.manualRefused(limit.begin!, c.interval),
  );

  // reset-failed: failed 상태와 시작 횟수를 지운다. 이 뒤의 NRestarts 값은 확인하지 않았으므로 칸을 숨긴다
  time = c.resetAt;
  limit.reset();
  set(unit, { active: "inactive", sub: "dead", result: null, restarts: null });
  band.begin = null;
  band.ticks = [];
  rec.push(time, { command: `$ systemctl reset-failed ${c.name}` }, tr.reset());

  time = c.startAgainAt;
  if (!limit.allow(time)) throw new Error("reset-failed 뒤 시작이 거절됨");
  run(time);
  rec.push(time, { command: cmdStart }, tr.startedAgain(c.interval, unit.pid!));
  return rec.frames;
}

// ---------------------------------------------------------------- 시나리오 3: 멈추기

export interface StopData {
  /** SuccessExitStatus= 에 적은 종료 값 */
  successExit: readonly number[];
  /** TimeoutStopSec= (초) */
  timeoutSec: number;
  /** 종료 훅이 일하는 시간 (초) */
  hookSec: number;
}
export const STOP_DATA: Record<StopSetting, StopData> = {
  exit143: { successExit: [143], timeoutSec: 90, hookSec: 0.5 },
  none: { successExit: [], timeoutSec: 90, hookSec: 0.5 },
  timeout: { successExit: [143], timeoutSec: 3, hookSec: 10 },
};

/**
 * 멈추기의 시각 (stop 을 보낸 때가 0). hookStart, killLag, killedLag 는 실험 값(41.888 을 0 으로),
 * hookPrintLag, exitLag 는 예시 값이다.
 */
export const STOP_TIMES = {
  /** JVM 이 SIGTERM 을 받아 훅을 시작한 때 */
  hookStart: 0.009,
  /** 훅이 일을 마치고 "done" 을 찍기까지 더 걸린 시간 */
  hookPrintLag: 0.001,
  /** "done" 뒤 JVM 이 끝나기까지 */
  exitLag: 0.002,
  /** TimeoutStopSec= 가 지난 뒤 systemd 가 알아채기까지 */
  killLag: 0.085,
  /** SIGKILL 뒤 프로세스가 끝나기까지 */
  killedLag: 0.005,
} as const;

const APP = { name: "app.service", description: "Example Spring Boot app", pid: 4321 } as const;
/** JVM 이 SIGTERM 으로 끝날 때 쓰는 종료 값: 128 + 15 */
const JVM_SIGTERM_EXIT = 128 + 15;

function stopFrames(setting: StopSetting, locale: Locale): Frame<SystemdState>[] {
  const t = TEXT[locale];
  const ts = t.stop;
  const d = STOP_DATA[setting];
  const T = STOP_TIMES;
  const unit = row(APP.name, APP.description, { active: "active", sub: "running", pid: APP.pid });
  const stop: StopView = {
    timeoutSec: d.timeoutSec,
    elapsed: null,
    cgroup: `/system.slice/${APP.name}`,
    procs: [{ pid: APP.pid, comm: "java" }],
    signals: [],
    hook: "idle",
  };
  const rec = new Recorder("stop", setting, { units: [unit], band: null, stop });
  const at = (time: number) => {
    stop.elapsed = time;
    return time;
  };
  const exited = () => {
    set(unit, { pid: null, job: null });
    stop.procs = [];
    stop.signals = [];
  };

  rec.push(
    null,
    { event: t.ev.initial },
    ts.initial(d.timeoutSec, d.successExit.length > 0, d.hookSec),
  );

  // ExecStop= 이 없으므로 바로 KillSignal=(SIGTERM) 과 SIGCONT 를 cgroup 의 모든 프로세스에 (KillMode=control-group)
  let time = at(0);
  set(unit, {
    active: "deactivating",
    sub: "stop-sigterm",
    job: { type: "stop", state: "running" },
  });
  stop.signals = ["SIGTERM", "SIGCONT"];
  rec.sys(time, `Stopping ${APP.name} - ${APP.description}...`);
  rec.push(time, { command: `$ systemctl stop ${APP.name}` }, ts.stopping(d.timeoutSec));

  time = at(T.hookStart);
  stop.signals = [];
  stop.hook = "running";
  rec.log(time, "java", APP.pid, "shutdown hook: start");
  rec.push(time, { event: t.ev.hookStart }, ts.hookStart());

  const hookDone = r3(T.hookStart + d.hookSec + T.hookPrintLag);
  if (hookDone < d.timeoutSec) {
    time = at(hookDone);
    stop.hook = "done";
    rec.log(time, "java", APP.pid, "shutdown hook: done");
    rec.push(time, { event: t.ev.hookDone }, ts.hookDone());

    // JVM 이 스스로 끝난다(code=exited). 0 이나 SuccessExitStatus= 의 값이면 깨끗한 종료
    time = at(r3(time + T.exitLag));
    const code = JVM_SIGTERM_EXIT;
    exited();
    const ev = t.ev.exited("jvm", code);
    if (code === 0 || d.successExit.includes(code)) {
      set(unit, { active: "inactive", sub: "dead" });
      rec.sys(time, `${APP.name}: Deactivated successfully.`);
      rec.push(time, { event: ev }, ts.clean());
    } else {
      set(unit, { active: "failed", sub: "failed", result: "exit-code" });
      rec.sys(time, `${APP.name}: Main process exited, code=exited, status=${code}/n/a`);
      rec.sys(time, `${APP.name}: Failed with result 'exit-code'.`);
      rec.push(time, { event: ev }, ts.unclean());
    }
    return rec.frames;
  }

  // 훅이 끝나기 전에 TimeoutStopSec= 가 지난다: stop-sigkill 로 넘어가 cgroup 에 남은 프로세스에 SIGKILL
  time = at(r3(d.timeoutSec + T.killLag));
  unit.sub = "stop-sigkill";
  stop.signals = ["SIGKILL"];
  rec.sys(time, `${APP.name}: State 'stop-sigterm' timed out. Killing.`);
  rec.sys(time, `${APP.name}: Killing process ${APP.pid} (java) with signal SIGKILL.`);
  rec.push(time, { event: t.ev.timeout(d.timeoutSec) }, ts.timedOut(d.timeoutSec));

  time = at(r3(time + T.killedLag));
  exited();
  stop.hook = "killed";
  set(unit, { active: "failed", sub: "failed", result: "timeout" });
  rec.sys(time, `${APP.name}: Main process exited, code=killed, status=9/KILL`);
  rec.sys(time, `${APP.name}: Failed with result 'timeout'.`);
  rec.sys(time, `Stopped ${APP.name} - ${APP.description}.`);
  rec.push(time, { event: t.ev.killed }, ts.killed());
  return rec.frames;
}

// ---------------------------------------------------------------- 공개 함수

/** setting 은 "멈추기" 에서만 쓴다 */
export function systemdFrames(
  scenario: SystemdScenario,
  setting: StopSetting,
  locale: Locale,
): Frame<SystemdState>[] {
  if (scenario === "boot") return simulateBoot(BOOT_EVENTS, locale);
  if (scenario === "restart") return restartFrames(locale);
  return stopFrames(setting, locale);
}

/** 맨 위 줄의 시각. 시작 순서와 멈추기는 셋째 자리, 죽으면 다시는 한 자리. 사건 전이면 "-" */
export function timeText(s: SystemdState): string {
  if (s.time === null) return "-";
  return s.time.toFixed(s.scenario === "restart" ? 1 : 3);
}

/** 맨 위 줄: 시각 + 명령 또는 사건 */
export function topLine(s: SystemdState): string {
  const text = s.command ?? s.event ?? "";
  return s.time === null ? text : `${timeText(s)}s ${text}`;
}

/** 저널 한 줄: "00.010 systemd[1]: Starting ..." */
export function journalText(l: JournalLine): string {
  return `${l.time.toFixed(3).padStart(6, "0")} ${l.ident}[${l.pid}]: ${l.text}`;
}

/** 띠 칸의 "허락된 시작 / burst" 의 앞 수 */
export const bandCount = (b: StartBand) => b.ticks.filter((k) => k.kind === "ok").length;

const TICK_MARK: Record<TickKind, string> = { ok: "o", queued: "?", refused: "x" };

/** 접근성 이름과 e2e 에 쓰는 언어 없는 한 줄 요약 */
export function stateLine(s: SystemdState): string {
  const parts = [`t=${timeText(s)}`];
  for (const u of s.units) {
    let p = `${u.name} ${u.active} (${u.sub})`;
    if (u.result) p += ` result=${u.result}`;
    if (u.job) p += ` job=${u.job.type}/${u.job.state}`;
    if (u.pid !== null) p += ` pid=${u.pid}`;
    if (u.restarts !== null) p += ` n=${u.restarts}`;
    parts.push(p);
  }
  if (s.band) parts.push(`band ${s.band.ticks.map((k) => TICK_MARK[k.kind]).join("") || "-"}`);
  if (s.stop) {
    const e = s.stop.elapsed === null ? "-" : s.stop.elapsed.toFixed(3);
    parts.push(`timer ${e}/${s.stop.timeoutSec}s procs ${s.stop.procs.length} hook ${s.stop.hook}`);
  }
  return parts.join("; ");
}
