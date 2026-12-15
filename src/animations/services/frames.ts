// 윈도우 서비스 장면 (OS-009). 작은 SCM 을 흉내 내 서비스 표가 단계마다 어떻게 바뀌는지 기록한다.
// 시작하기(서비스 잠금, Services 키 읽기, 로그온과 프로세스, StartService 의 기본값, 서비스의 보고),
// 의존 서비스와 멈춤(1051 거절, 의존 서비스부터 멈추기, 1062), 실패와 복구(실패 횟수와 동작 표).
// 서비스 이름과 복구 설정은 윈도우의 실제 값, 검사점과 대기 힌트와 PID 는 문서 규칙대로 만든 예시 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type SvcScenario = "start" | "dependents" | "recovery";
export type SvcStatus = "STOPPED" | "START_PENDING" | "STOP_PENDING" | "RUNNING";
/** 이름 다음의 칸들. 마지막 칸(extra)은 시나리오에 따라 프로세스이거나 의존 대상 */
export const COLS = ["state", "accepts", "checkpoint", "waitHint", "extra"] as const;
export type SvcCol = (typeof COLS)[number];
/** 명령이 아닌 단계의 사건 */
export type SvcEvent = "logon" | "returned" | "report" | "unlock" | "exit" | "restart";

export interface SvcRow {
  name: string;
  state: SvcStatus;
  /** 서비스가 밝힌 받는 제어 코드. 없으면 null */
  accepts: "STOP" | null;
  checkpoint: number;
  /** 밀리초 */
  waitHint: number;
  extra: string | null;
}

export interface SvcResult {
  /** 0 은 성공 */
  code: number;
  name: string;
}

export interface SvcState {
  scenario: SvcScenario;
  command: string | null;
  event: SvcEvent | null;
  rows: SvcRow[];
  /** 앞 단계와 값이 달라진 칸 `행:칸` */
  changed: string[];
  /** 오류의 까닭인 칸 `행:칸` */
  reason: string[];
  /** 가장 최근에 SCM 이 돌려준 결과 */
  result: SvcResult | null;
  /** 시작하기: 서비스 잠금 */
  lock: "held" | "released" | null;
  /** 시작하기: Services 키 값이 보이나, 이번 단계에 읽었나 */
  keyRead: boolean;
  keyFresh: boolean;
  /** 실패와 복구: 실패 횟수와 이번에 쓰는 동작 칸(0부터) */
  failures: number;
  action: number | null;
}

export const SUCCESS: SvcResult = { code: 0, name: "ERROR_SUCCESS" };
export const DEPENDENTS_RUNNING: SvcResult = {
  code: 1051,
  name: "ERROR_DEPENDENT_SERVICES_RUNNING",
};
export const NOT_ACTIVE: SvcResult = { code: 1062, name: "ERROR_SERVICE_NOT_ACTIVE" };

/** 시작하기에서 SCM 이 읽는 Services\W32Time 키 값 (ImagePath 는 앞 경로를 줄여 씀) */
export const W32TIME_KEY: readonly (readonly [string, string | { ko: string; en: string }])[] = [
  ["Start", { ko: "3 (수동)", en: "3 (manual)" }],
  ["ImagePath", "...\\svchost.exe -k LocalService"],
  ["ObjectName", "NT AUTHORITY\\LocalService"],
  ["DependOnService", "-"],
];

/** 인쇄 스풀러의 실제 기본 복구 설정: 재설정 3600초, 동작 셋 */
export const RESET_SECONDS = 3600;
export const ACTIONS = [
  { kind: "restart", delay: 5000 },
  { kind: "restart", delay: 5000 },
  { kind: "none", delay: 0 },
] as const;

/** 실패 횟수 n(1부터)일 때 쓰는 동작 칸: 동작 수보다 크면 마지막 칸을 되풀이한다 */
export const actionIndex = (n: number) => Math.min(n, ACTIONS.length) - 1;

export const SVC_TEXT = {
  ko: {
    cols: ["서비스", "상태", "받는 코드", "검사점", "대기 힌트"],
    extra: { start: "프로세스", dependents: "의존 대상", recovery: "프로세스" },
    initial: "처음 상태",
    eventTag: "사건",
    event: {
      logon: "SCM 이 계정으로 로그온해 프로세스를 만듦",
      returned: "StartService 가 돌아옴",
      report: "서비스가 상태를 보고 (SetServiceStatus)",
      unlock: "SCM 이 서비스 잠금을 풂",
      exit: "프로세스가 끝남 (STOPPED 보고 없이)",
      restart: "SCM 의 복구 동작: 다시 시작",
    } satisfies Record<SvcEvent, string>,
    result: "SCM 결과",
    success: "성공",
    lock: { held: "서비스 잠금 잡음", released: "서비스 잠금 풂" },
    key: (name: string) => `Services\\${name} 키`,
    recovery: "복구 동작",
    failures: (n: number) => `실패 횟수 ${n}`,
    actionRows: [
      ["첫째 실패", "다시 시작 (5000밀리초 뒤)"],
      ["둘째 실패", "다시 시작 (5000밀리초 뒤)"],
      ["셋째 실패부터", "아무것도 하지 않음"],
    ],
    reset: "3600초 동안 실패가 없으면 횟수를 0 으로",
    dependsOn: (name: string) => `${name} 에 의존`,
    sub: (cp: number, wait: number) => `검사점 ${cp}  대기 힌트 ${wait}`,
    captions: {
      start: [
        "W32Time 은 멈춰 있다. 시작 유형이 수동이라 누가 시작해 달라고 해야 뜬다. 프로세스도 아직 없다",
        "sc.exe start W32Time: SCM 이 서비스 잠금을 잡고 Services\\W32Time 키에서 실행 파일, 계정, 의존 목록을 읽는다. 의존 대상이 없어 먼저 띄울 서비스도 없다. 상태는 아직 STOPPED",
        "SCM 이 LocalService 계정으로 로그온해 프로필을 올리고, 프로세스를 멈춘 채 만들어 그 계정의 토큰을 붙인 뒤 실행한다. 세션 0 의 svchost.exe 이고 PID 는 예시 값",
        "디스패처가 SCM 에 연결해 ServiceMain 스레드를 만들면 StartService 가 성공으로 돌아온다. 서비스의 첫 보고를 기다리지 않으므로 상태는 SCM 이 넣은 기본값: START_PENDING, 받는 코드 없음, 검사점 0, 대기 힌트 2초",
        "초기화가 길어 서비스가 검사점을 1 로 늘려 보고한다. 대기 힌트가 지나기 전에 다시 보고해야 한다(예시 값)",
        "서비스가 RUNNING 을 보고하며 받는 코드에 STOP 을 밝힌다. 검사점과 대기 힌트는 0 으로",
        "RUNNING 을 알게 된 SCM 이 서비스 잠금을 푼다. 이제 다른 서비스를 시작할 수 있다. W32Time 은 svchost.exe 안에서 LocalService 계정으로 돈다",
      ],
      dependents: [
        "LanmanWorkstation 이 돌고 있다. 이 서비스에 의존하는 SessionEnv 는 돌고, Netlogon 은 멈춰 있다. Netlogon 의 종료 코드 1077 은 부팅 뒤 시작한 적이 없다는 뜻이다",
        "sc.exe stop LanmanWorkstation: 이 서비스에 의존하는 SessionEnv 가 돌고 있어 SCM 은 멈춤을 전하지 않고 1051 로 거절한다. 멈춰 있는 Netlogon 은 세지 않는다. 세 서비스의 상태는 그대로",
        "sc.exe stop SessionEnv: 의존 서비스부터 멈춘다. SCM 이 제어 코드 STOP 을 핸들러에 전하고, SessionEnv 는 STOP_PENDING 과 검사점 1, 대기 힌트 3000밀리초를 보고한다(예시 값)",
        "SessionEnv 가 정리를 마치고 STOPPED 를 보고한다. 종료 코드는 0",
        "sc.exe stop LanmanWorkstation 다시: 이제 돌고 있는 의존 서비스가 없어 SCM 이 STOP 을 전한다. STOP_PENDING 인 서비스에는 SCM 이 더 제어를 보내지 않는다",
        "LanmanWorkstation 이 STOPPED 를 보고한다. 이제 세 서비스가 모두 멈췄다",
        "멈춘 서비스에 다시 sc.exe stop LanmanWorkstation: 1062. 돌고 있지 않은 서비스에는 어떤 제어 요청도 1062 로 돌아온다",
      ],
      recovery: [
        "인쇄 스풀러 서비스 Spooler 가 spoolsv.exe 에서 돈다. 복구 동작은 이 서비스의 실제 기본값: 첫째와 둘째 실패에 5000밀리초 뒤 다시 시작, 셋째부터 아무것도 하지 않음, 재설정 3600초",
        "spoolsv.exe 가 STOPPED 를 보고하지 않고 끝났다. SCM 은 이것을 실패로 세어 횟수가 1 이 되고, 첫째 칸인 5000밀리초 뒤 다시 시작을 고른다. 줄 선 다시 시작은 취소할 수 없다",
        "5초 뒤 SCM 이 서비스를 다시 시작한다. 새 프로세스라 PID 가 바뀐다(예시 값). 상태는 START_PENDING",
        "서비스가 RUNNING 을 보고한다. 실패 횟수는 1 그대로다. 3600초 동안 실패가 없어야 0 으로 돌아간다",
        "한 시간이 지나기 전에 또 끝났다. 실패 횟수 2, 둘째 칸인 5000밀리초 뒤 다시 시작",
        "5초 뒤 다시 시작. START_PENDING, 또 새 PID",
        "RUNNING 으로 돌아왔다. 실패 횟수 2",
        "세 번째로 끝났다. 실패 횟수 3, 셋째 칸은 아무것도 하지 않음이라 STOPPED 로 남는다. 넷째 실패부터도 마지막 칸을 되풀이하고, 3600초 동안 실패가 없으면 횟수가 0 이 된다",
      ],
    } satisfies Record<SvcScenario, string[]>,
  },
  en: {
    cols: ["service", "state", "accepts", "checkpoint", "wait hint"],
    extra: { start: "process", dependents: "depends on", recovery: "process" },
    initial: "initial state",
    eventTag: "event",
    event: {
      logon: "the SCM logs on and creates the process",
      returned: "StartService returns",
      report: "the service reports (SetServiceStatus)",
      unlock: "the SCM releases the service lock",
      exit: "the process exits (without reporting STOPPED)",
      restart: "SCM recovery action: restart",
    } satisfies Record<SvcEvent, string>,
    result: "SCM result",
    success: "success",
    lock: { held: "service lock held", released: "service lock released" },
    key: (name: string) => `Services\\${name} key`,
    recovery: "recovery actions",
    failures: (n: number) => `failure count ${n}`,
    actionRows: [
      ["1st failure", "restart (after 5000 ms)"],
      ["2nd failure", "restart (after 5000 ms)"],
      ["3rd and later", "take no action"],
    ],
    reset: "after 3600 s without a failure the count goes back to 0",
    dependsOn: (name: string) => `needs ${name}`,
    sub: (cp: number, wait: number) => `checkpoint ${cp}  wait hint ${wait}`,
    captions: {
      start: [
        "W32Time is stopped. Its start type is manual, so it starts only when someone asks. There is no process yet",
        "sc.exe start W32Time: the SCM takes the service lock and reads the executable, the account and the dependency list from the Services\\W32Time key. With no dependencies there is nothing to start first. The state is still STOPPED",
        "The SCM logs on the LocalService account, loads its profile, creates the process suspended, assigns the account's token and lets it run. It is svchost.exe in session 0; the PID is an example value",
        "Once the dispatcher connects to the SCM and creates the ServiceMain thread, StartService returns with success. It does not wait for the service's first report, so the status holds the SCM's defaults: START_PENDING, no controls accepted, checkpoint 0, a 2-second wait hint",
        "Initialization takes a while, so the service reports again with checkpoint 1. It has to report again before the wait hint runs out (example values)",
        "The service reports RUNNING and declares that it accepts STOP. Checkpoint and wait hint go back to 0",
        "Having learned the service is running, the SCM releases the service lock, so other services can start. W32Time runs inside svchost.exe under the LocalService account",
      ],
      dependents: [
        "LanmanWorkstation is running. SessionEnv, which depends on it, is running too, and Netlogon is stopped. Netlogon's exit code 1077 means it has not been started since boot",
        "sc.exe stop LanmanWorkstation: SessionEnv, which depends on it, is running, so the SCM does not pass the stop on and refuses with 1051. The stopped Netlogon does not count. All three states stay as they were",
        "sc.exe stop SessionEnv: stop the dependent first. The SCM passes the STOP control to its handler, and SessionEnv reports STOP_PENDING with checkpoint 1 and a 3000 ms wait hint (example values)",
        "SessionEnv finishes cleaning up and reports STOPPED with exit code 0",
        "sc.exe stop LanmanWorkstation again: no running service depends on it now, so the SCM passes STOP on. The SCM sends no further controls to a service in STOP_PENDING",
        "LanmanWorkstation reports STOPPED. All three services are stopped now",
        "sc.exe stop LanmanWorkstation on a stopped service: 1062. Any control request to a service that is not running comes back with 1062",
      ],
      recovery: [
        "The print spooler service Spooler runs in spoolsv.exe. Its recovery actions are this service's real defaults: restart after 5000 ms on the first and second failure, take no action from the third on, reset after 3600 seconds",
        "spoolsv.exe ended without reporting STOPPED. The SCM counts this as a failure, so the count becomes 1, and picks the first action, restart after 5000 ms. A queued restart cannot be cancelled",
        "Five seconds later the SCM starts the service again. It is a new process, so the PID changes (example value). The state is START_PENDING",
        "The service reports RUNNING. The failure count stays at 1; it goes back to 0 only after 3600 seconds without a failure",
        "It ends again within the hour. Failure count 2, so the second action: restart after 5000 ms",
        "Restarted after five seconds. START_PENDING with another new PID",
        "Back to RUNNING. Failure count 2",
        "A third exit. Failure count 3; the third action is to take no action, so the service stays STOPPED. From the fourth failure on the last action repeats, and after 3600 seconds without a failure the count returns to 0",
      ],
    } satisfies Record<SvcScenario, string[]>,
  },
} as const;

/** 결과 칩 글자 */
export const resultText = (r: SvcResult, locale: Locale) =>
  r.code === 0 ? SVC_TEXT[locale].success : `${r.code} ${r.name}`;

const row = (
  name: string,
  state: SvcStatus,
  extra: string | null,
  accepts: "STOP" | null = state === "RUNNING" ? "STOP" : null,
): SvcRow => ({ name, state, accepts, checkpoint: 0, waitHint: 0, extra });

/** 단계를 쌓는 작은 기록기: 앞 단계와 다른 칸을 스스로 찾는다 */
class Recorder {
  frames: Frame<SvcState>[] = [];
  private prev: SvcRow[] | null = null;
  result: SvcResult | null = null;
  lock: SvcState["lock"] = null;
  keyRead = false;
  failures = 0;

  constructor(
    private scenario: SvcScenario,
    private captions: readonly string[],
    public rows: SvcRow[],
  ) {}

  set(i: number, patch: Partial<SvcRow>) {
    this.rows = this.rows.map((r, k) => (k === i ? { ...r, ...patch } : r));
  }

  push(
    o: {
      command?: string;
      event?: SvcEvent;
      reason?: string[];
      keyFresh?: boolean;
      action?: number | null;
    } = {},
  ) {
    const changed: string[] = [];
    if (this.prev)
      this.rows.forEach((r, i) => {
        for (const c of COLS) if (r[c] !== this.prev![i][c]) changed.push(`${i}:${c}`);
      });
    this.frames.push({
      state: {
        scenario: this.scenario,
        command: o.command ?? null,
        event: o.event ?? null,
        rows: this.rows,
        changed,
        reason: o.reason ?? [],
        result: this.result,
        lock: this.lock,
        keyRead: this.keyRead,
        keyFresh: o.keyFresh ?? false,
        failures: this.failures,
        action: o.action ?? null,
      },
      caption: this.captions[this.frames.length],
    });
    this.prev = this.rows;
  }
}

/** 시작하기 (CASE-078): 7단계 */
function startFrames(r: Recorder) {
  r.push();
  r.lock = "held";
  r.keyRead = true;
  r.push({ command: "sc.exe start W32Time", keyFresh: true });
  r.set(0, { extra: "svchost.exe 4188" });
  r.push({ event: "logon" });
  r.set(0, { state: "START_PENDING", accepts: null, checkpoint: 0, waitHint: 2000 });
  r.result = SUCCESS;
  r.push({ event: "returned" });
  r.set(0, { checkpoint: 1 });
  r.push({ event: "report" });
  r.set(0, { state: "RUNNING", accepts: "STOP", checkpoint: 0, waitHint: 0 });
  r.push({ event: "report" });
  r.lock = "released";
  r.push({ event: "unlock" });
}

/** 의존 서비스와 멈춤 (CASE-079): 7단계. 행 0 LanmanWorkstation, 1 SessionEnv, 2 Netlogon */
function dependentsFrames(r: Recorder) {
  const stop = (name: string) => `sc.exe stop ${name}`;
  r.push();
  // 멈출 서비스에 의존하는 서비스 가운데 돌고 있는 것이 있으면 거절
  const running = (i: number) =>
    r.rows.filter((x) => x.extra === r.rows[i].name && x.state !== "STOPPED");
  if (running(0).length > 0) r.result = DEPENDENTS_RUNNING;
  r.push({
    command: stop("LanmanWorkstation"),
    reason: running(0).map((x) => `${r.rows.indexOf(x)}:state`),
  });
  r.set(1, { state: "STOP_PENDING", accepts: null, checkpoint: 1, waitHint: 3000 });
  r.result = SUCCESS;
  r.push({ command: stop("SessionEnv") });
  r.set(1, { state: "STOPPED", checkpoint: 0, waitHint: 0 });
  r.push({ event: "report" });
  if (running(0).length === 0) {
    r.set(0, { state: "STOP_PENDING", accepts: null, checkpoint: 1, waitHint: 3000 });
    r.result = SUCCESS;
  }
  r.push({ command: stop("LanmanWorkstation") });
  r.set(0, { state: "STOPPED", checkpoint: 0, waitHint: 0 });
  r.push({ event: "report" });
  if (r.rows[0].state === "STOPPED") r.result = NOT_ACTIVE;
  r.push({ command: stop("LanmanWorkstation"), reason: ["0:state"] });
}

/** 실패와 복구 (CASE-080): 8단계 */
function recoveryFrames(r: Recorder) {
  const pids = [5120, 6032];
  r.push();
  for (let n = 1; n <= 3; n++) {
    r.failures = n;
    const a = actionIndex(n);
    r.set(0, { state: "STOPPED", accepts: null, extra: null });
    r.push({ event: "exit", action: a });
    if (ACTIONS[a].kind !== "restart") break;
    r.set(0, {
      state: "START_PENDING",
      accepts: null,
      checkpoint: 0,
      waitHint: 2000,
      extra: `spoolsv.exe ${pids[n - 1]}`,
    });
    r.push({ event: "restart", action: a });
    r.set(0, { state: "RUNNING", accepts: "STOP", checkpoint: 0, waitHint: 0 });
    r.push({ event: "report" });
  }
}

export function servicesFrames(scenario: SvcScenario, locale: Locale): Frame<SvcState>[] {
  const captions = SVC_TEXT[locale].captions[scenario];
  if (scenario === "start") {
    const r = new Recorder(scenario, captions, [row("W32Time", "STOPPED", null)]);
    startFrames(r);
    return r.frames;
  }
  if (scenario === "dependents") {
    const r = new Recorder(scenario, captions, [
      row("LanmanWorkstation", "RUNNING", null),
      row("SessionEnv", "RUNNING", "LanmanWorkstation"),
      row("Netlogon", "STOPPED", "LanmanWorkstation"),
    ]);
    dependentsFrames(r);
    return r.frames;
  }
  const r = new Recorder(scenario, captions, [row("Spooler", "RUNNING", "spoolsv.exe 2484")]);
  recoveryFrames(r);
  return r.frames;
}
