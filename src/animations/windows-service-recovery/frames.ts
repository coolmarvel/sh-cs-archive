// 서비스의 실패와 복구 (OS-009). SCM 은 STOPPED 보고 없이 끝난 서비스를 실패로 치고, 횟수에 맞는 칸의 동작을 한다.
// 첫 시나리오는 인쇄 서비스(Spooler)가 거듭 죽을 때, 둘째는 무엇을 실패로 치나다.
// 세 칸의 동작과 시간은 윈도우 10 의 Spooler 에서 본 실제 값이고, PID 는 지어낸 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Action = "restart" | "none";
export const ACTIONS: readonly Action[] = ["restart", "restart", "none"];
/** 다시 시작하기 전에 기다리는 초 */
export const DELAY = 5;
/** 이 초 동안 실패가 없으면 횟수가 0 으로 돌아간다 */
export const RESET = 3600;

/** n 번째 실패에 보는 칸 (0 부터). 칸이 모자라면 마지막 칸을 되풀이한다 */
export const slotOf = (fails: number): number => Math.min(fails, ACTIONS.length) - 1;

export interface CrashState {
  kind: "crash";
  /** 도는 프로세스. 없으면 null */
  pid: number | null;
  fails: number;
  /** 이번에 보는 칸 */
  slot: number | null;
}

/** 서비스가 끝나거나 멎는 모습 */
export const ENDINGS = ["asked", "vanished", "error", "frozen"] as const;
export type Ending = (typeof ENDINGS)[number];

/** STOPPED 를 보고했나, 종료 코드는 얼마인가. 멎은 것은 아직 끝나지 않았다 */
export const REPORT: Record<Ending, { ended: boolean; stopped: boolean; code: number | null }> = {
  asked: { ended: true, stopped: true, code: 0 },
  vanished: { ended: true, stopped: false, code: null },
  error: { ended: true, stopped: true, code: 5 },
  frozen: { ended: false, stopped: false, code: null },
};

/** 실패로 치나. strict 는 "오류로 중지된 경우 작업 사용" 을 켠 것 */
export function isFailure(e: Ending, strict: boolean): boolean {
  const r = REPORT[e];
  if (!r.ended) return false;
  return !r.stopped || (strict && r.code !== 0);
}

export interface JudgeState {
  kind: "judge";
  /** 지금까지 본 줄 */
  seen: readonly Ending[];
  now: Ending | null;
  strict: boolean;
}

export type RecoveryState = CrashState | JudgeState;

export function scenarios(locale: Locale): Scenario<RecoveryState>[] {
  const ko = locale === "ko";
  const crash = (pid: number | null, fails: number, caption: string): Frame<RecoveryState> => ({
    state: { kind: "crash", pid, fails, slot: pid === null ? slotOf(fails) : null },
    caption,
  });
  const judge = (n: number, strict: boolean, caption: string): Frame<RecoveryState> => ({
    state: { kind: "judge", seen: ENDINGS.slice(0, n), now: ENDINGS[n - 1] ?? null, strict },
    caption,
  });
  return [
    {
      label: ko ? "거듭 죽으면" : "Crash after crash",
      frames: [
        crash(
          2484,
          0,
          ko
            ? "인쇄 서비스가 돌고 있습니다. 실패하면 할 일이 세 칸에 적혀 있습니다."
            : "The print service is running. Three boxes say what to do when it fails.",
        ),
        crash(
          null,
          1,
          ko
            ? "프로세스가 갑자기 사라졌습니다. 첫째 실패라 첫째 칸을 봅니다."
            : "The process has suddenly vanished. This is the first failure, so the first box counts.",
        ),
        crash(
          5120,
          1,
          ko
            ? "5초 뒤 SCM 이 다시 띄웠습니다. 새 프로세스라 PID 가 다릅니다."
            : "After 5 seconds the SCM has started it again. It is a new process with a new PID.",
        ),
        crash(
          null,
          2,
          ko
            ? "또 사라졌습니다. 둘째 칸도 다시 시작입니다."
            : "It has vanished again. The second box says restart as well.",
        ),
        crash(
          6032,
          2,
          ko
            ? "5초 뒤 다시 돕니다. 횟수는 2 그대로입니다."
            : "After 5 seconds it runs again. The count stays at 2.",
        ),
        crash(
          null,
          3,
          ko
            ? "세 번째입니다. 셋째 칸은 동작하지 않음이라 멈춘 채로 남습니다."
            : "This is the third time. The third box says no action, so it stays stopped.",
        ),
        crash(
          7204,
          0,
          ko
            ? "손으로 띄운 뒤 한 시간 넘게 탈이 없었습니다. 횟수가 0 으로 돌아갔습니다."
            : "I started it by hand, and an hour went by without a failure. The count is back at 0.",
        ),
      ],
    },
    {
      label: ko ? "실패인가" : "A failure or not",
      frames: [
        judge(
          0,
          false,
          ko
            ? "복구 동작은 실패일 때만 돕니다. SCM 은 무엇을 실패로 칠까요?"
            : "Recovery works only after a failure. What does the SCM count as one?",
        ),
        judge(
          1,
          false,
          ko
            ? "멈추라는 말에 정리하고 STOPPED 를 보고했습니다. 실패가 아닙니다."
            : "It was asked to stop, cleaned up and reported STOPPED. That is not a failure.",
        ),
        judge(
          2,
          false,
          ko
            ? "멈췄다는 보고 없이 프로세스가 사라졌습니다. 이것이 실패입니다."
            : "The process vanished without reporting a stop. This is a failure.",
        ),
        judge(
          3,
          false,
          ko
            ? "오류 5 를 적어 STOPPED 를 보고했습니다. 보고했으니 실패로 치지 않습니다."
            : "It reported STOPPED with error 5. As there was a report, this does not count.",
        ),
        judge(
          3,
          true,
          ko
            ? "'오류로 중지된 경우 작업 사용' 을 켜 두면 이것도 실패로 칩니다."
            : "With 'Enable actions for stops with errors' switched on, this counts as well.",
        ),
        judge(
          4,
          true,
          ko
            ? "RUNNING 인 채 멎은 서비스는 끝나지 않았습니다. 아무도 다시 띄우지 않습니다."
            : "A service that hangs in RUNNING has not ended. Nobody starts it again.",
        ),
      ],
    },
  ];
}

export function describe(s: RecoveryState): string {
  if (s.kind === "crash") {
    const run = s.pid === null ? "STOPPED" : `RUNNING, PID ${s.pid}`;
    const action = s.slot === null ? "" : `; action ${s.slot + 1}: ${ACTIONS[s.slot]}`;
    return `Spooler ${run}; failures ${s.fails}${action}`;
  }
  const rows = s.seen.map((e) => `${e}: ${isFailure(e, s.strict) ? "failure" : "no failure"}`);
  return `${rows.join(", ") || "nothing seen yet"}${s.strict ? " (stops with errors count)" : ""}`;
}
