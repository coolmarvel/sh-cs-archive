// 서비스의 상태 (OS-009). 상태는 서비스가 SCM 에 스스로 보고한 값이다.
// 첫 시나리오는 시작에서 멈춤까지 보고가 오갈 때 SCM 의 표가 어떻게 바뀌나, 둘째는 보고가 끊기면 무엇이 남나를 보인다.
// 검사점과 대기 힌트의 수는 규칙대로 만든 예시 값이다. 시작 직후의 값(0, 2초)만 SCM 이 넣는 실제 기본값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type ServiceState = "STOPPED" | "START_PENDING" | "RUNNING" | "STOP_PENDING";

/** SCM 이 서비스마다 적어 두는 줄 */
export interface RecordRow {
  state: ServiceState;
  checkpoint: number;
  /** 초 */
  waitHint: number;
  /** 받겠다고 밝힌 요청 */
  accepts: "STOP" | null;
}

/** 프로그램이 지금 하는 일. none 은 프로세스가 없다, frozen 은 멎었다 */
export type Work = "none" | "preparing" | "working" | "cleaning" | "frozen";

/** SCM 과 프로그램 사이를 지난 것 */
export type Message = "start" | "report" | "stop" | null;

export interface StatesState {
  record: RecordRow;
  work: Work;
  message: Message;
  /** 이번 단계에 표에서 바뀐 칸 */
  changed: readonly (keyof RecordRow)[];
  /** SCM 이 답을 기다린 시간(초). 기다리지 않으면 null */
  waited: number | null;
  /** 기다린 끝에 남는 번호: 요청한 쪽에 돌려준 오류 1053, 이벤트 로그의 7022 */
  code: 1053 | 7022 | null;
}

const EMPTY = { checkpoint: 0, waitHint: 0, accepts: null } as const;
export const STOPPED: RecordRow = { state: "STOPPED", ...EMPTY };
/** StartService 가 돌아올 때 SCM 이 넣어 두는 값 */
export const DEFAULTS: RecordRow = { state: "START_PENDING", ...EMPTY, waitHint: 2 };
export const RUNNING: RecordRow = { state: "RUNNING", ...EMPTY, accepts: "STOP" };

/** 핸들러의 답을 기다리는 시간 */
export const HANDLER_LIMIT = 30;
/** 시작하는 중에 새 보고가 없을 때 기다리는 시간: 80초와 마지막 대기 힌트 */
export const startLimit = (r: RecordRow) => 80 + r.waitHint;

const KEYS = ["state", "checkpoint", "waitHint", "accepts"] as const;

export function scenarios(locale: Locale): Scenario<StatesState>[] {
  const ko = locale === "ko";
  const run = (
    steps: readonly [
      Work,
      Message,
      RecordRow,
      string,
      { waited?: number; code?: 1053 | 7022; fresh?: boolean }?,
    ][],
  ): Frame<StatesState>[] =>
    steps.map(([work, message, record, caption, more], i) => {
      const before = i > 0 && !more?.fresh ? steps[i - 1][2] : record;
      return {
        state: {
          record,
          work,
          message,
          changed: KEYS.filter((k) => record[k] !== before[k]),
          waited: more?.waited ?? null,
          code: more?.code ?? null,
        },
        caption,
      };
    });
  const early: RecordRow = { state: "START_PENDING", ...EMPTY, checkpoint: 1, waitHint: 5 };
  return [
    {
      label: ko ? "시작에서 멈춤까지" : "From start to stop",
      frames: run([
        [
          "none",
          null,
          STOPPED,
          ko
            ? "멈춰 있는 서비스입니다. 프로세스가 없고 SCM 의 표에는 STOPPED 가 적혀 있습니다."
            : "The service is stopped. There is no process, and the table of the SCM says STOPPED.",
        ],
        [
          "preparing",
          "start",
          DEFAULTS,
          ko
            ? "시작하라고 했습니다. SCM 이 프로그램을 띄우고 START_PENDING 을 적어 둡니다."
            : "A start is requested. The SCM starts the program and writes START_PENDING.",
        ],
        [
          "preparing",
          "report",
          early,
          ko
            ? "준비가 길어지자 서비스가 검사점을 1 로 올리고 5초를 더 달라고 보고합니다."
            : "Preparing takes long, so the service raises the checkpoint to 1 and asks for 5 seconds.",
        ],
        [
          "working",
          "report",
          RUNNING,
          ko
            ? "준비를 마치고 RUNNING 을 보고합니다. 멈추라는 요청을 받겠다고도 밝힙니다."
            : "It is ready and reports RUNNING. It also says that it accepts a request to stop.",
        ],
        [
          "working",
          "stop",
          RUNNING,
          ko
            ? "멈추라는 요청을 SCM 이 전합니다. 표는 아직 RUNNING 그대로입니다."
            : "The SCM passes on a request to stop. The table still says RUNNING.",
        ],
        [
          "cleaning",
          "report",
          { state: "STOP_PENDING", ...EMPTY, checkpoint: 1, waitHint: 3 },
          ko
            ? "서비스가 하던 일을 정리하면서 STOP_PENDING 을 보고합니다."
            : "The service cleans up its work and reports STOP_PENDING.",
        ],
        [
          "none",
          "report",
          STOPPED,
          ko
            ? "정리를 마치고 STOPPED 를 보고한 뒤 프로세스가 끝납니다."
            : "When the cleanup is done it reports STOPPED, and the process ends.",
        ],
      ]),
    },
    {
      label: ko ? "보고가 끊기면" : "When reports stop",
      frames: run([
        [
          "working",
          "report",
          RUNNING,
          ko
            ? "서비스가 RUNNING 을 보고하고 일하고 있습니다."
            : "The service has reported RUNNING and is at work.",
        ],
        [
          "frozen",
          null,
          RUNNING,
          ko
            ? "프로그램이 멎었습니다. 보고가 없으니 SCM 의 표는 그대로 RUNNING 입니다."
            : "The program freezes. No report comes, so the table of the SCM still says RUNNING.",
        ],
        [
          "frozen",
          "stop",
          RUNNING,
          ko
            ? "멈추라고 전했지만 답이 없습니다. SCM 은 30초를 기다린 뒤 1053 을 돌려줍니다."
            : "A request to stop gets no answer. The SCM waits 30 seconds and then returns 1053.",
          { waited: HANDLER_LIMIT, code: 1053 },
        ],
        [
          "preparing",
          "report",
          early,
          ko
            ? "이번에는 시작하는 중인 서비스입니다. 검사점 1 과 대기 힌트 5초를 보고했습니다."
            : "Now a service that is still starting. It has reported checkpoint 1 and 5 seconds.",
          { fresh: true },
        ],
        [
          "frozen",
          null,
          early,
          ko
            ? "그러고는 멎었습니다. 새 보고가 없어 검사점이 오르지 않습니다."
            : "Then it freezes. No new report comes, and the checkpoint does not rise.",
        ],
        [
          "frozen",
          null,
          early,
          ko
            ? "80초에 대기 힌트 5초를 더한 시간이 지나자 SCM 이 이벤트 로그에 7022 를 남깁니다."
            : "After 80 seconds plus the wait hint of 5, the SCM writes number 7022 to the event log.",
          { waited: startLimit(early), code: 7022 },
        ],
      ]),
    },
  ];
}

export function describe(s: StatesState): string {
  const { state, checkpoint, waitHint, accepts } = s.record;
  const wait = s.waited === null ? "" : `, waited ${s.waited} s`;
  return `${state}, checkpoint ${checkpoint}, wait hint ${waitHint} s, accepts ${accepts ?? "nothing"}; program ${s.work}; ${s.message ?? "no message"}${wait}${s.code ? `, number ${s.code}` : ""}`;
}
