// 유닛의 상태 두 층 (OS-010). SUB 상태를 ACTIVE 상태로 옮기는 표는 systemd 262 의 service.c 에서
// 이 레슨에 나오는 것만 옮겼다. 같은 파일의 service_enter_signal() 은 기다릴 프로세스가 남아 있을
// 때만 멈추는 상태로 옮기므로, 혼자 돌던 주 프로세스가 스스로 끝나면 deactivating 을 거치지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Active = "inactive" | "activating" | "active" | "deactivating" | "failed";

export const SUB_TO_ACTIVE = {
  dead: "inactive",
  start: "activating",
  running: "active",
  exited: "active",
  "stop-sigterm": "deactivating",
  failed: "failed",
} as const satisfies Record<string, Active>;
export type Sub = keyof typeof SUB_TO_ACTIVE;

/** 장면에 그리는 길. 이 레슨의 세 시나리오가 지나는 것만 있다 */
export const PATHS = [
  ["inactive", "activating"],
  ["activating", "active"],
  ["activating", "inactive"],
  ["active", "deactivating"],
  ["deactivating", "inactive"],
  ["active", "failed"],
  ["failed", "inactive"],
] as const satisfies readonly (readonly [Active, Active])[];

export interface UnitState {
  sub: Sub;
  active: Active;
  /** 이 단계에 지나온 길. 그대로 머물렀으면 null */
  move: { from: Active; to: Active } | null;
  /** 실패한 까닭. status 줄의 Result */
  result: string | null;
  /** 이번 단계에 status 줄을 짚는다 */
  look: boolean;
}

/** systemctl status 의 Active: 줄. SUB 가 ACTIVE 와 같으면 괄호를 쓰지 않고, 실패하면 Result 를 붙인다 */
export function statusLine(s: UnitState): string {
  const sub = s.sub === s.active ? "" : ` (${s.sub})`;
  return `Active: ${s.active}${sub}${s.result ? ` (Result: ${s.result})` : ""}`;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: UnitState): string {
  const move = s.move ? ` | moved ${s.move.from} to ${s.move.to}` : "";
  return `${statusLine(s)}${move}${s.look ? " | look at the status line" : ""}`;
}

type Step = [sub: Sub, ko: string, en: string, more?: Partial<Pick<UnitState, "result" | "look">>];

const RUN: Step[] = [
  [
    "dead",
    "멈춰 있습니다. 큰 상태는 inactive, 괄호 안의 자세한 상태는 dead 입니다.",
    "Stopped. The broad state is inactive, and the detail in parentheses is dead.",
  ],
  [
    "start",
    "start 를 받으면 activating 입니다. 시작하는 중이고 아직 끝나지 않았습니다.",
    "On start it becomes activating: starting has begun but is not finished.",
  ],
  [
    "running",
    "시작을 마치면 active 입니다. running 은 프로세스가 돌고 있다는 뜻입니다.",
    "Once started it is active. The detail running means its process is alive.",
  ],
  [
    "stop-sigterm",
    "stop 을 받으면 deactivating 입니다. SIGTERM 을 보내고 끝나기를 기다립니다.",
    "On stop it is deactivating: SIGTERM has been sent and systemd waits for the end.",
  ],
  [
    "dead",
    "깨끗이 끝나면 처음의 inactive (dead) 로 돌아옵니다.",
    "After a clean end it is back to inactive (dead).",
  ],
  [
    "dead",
    "systemctl status 의 Active: 줄입니다. 앞이 ACTIVE, 괄호 안이 SUB 입니다.",
    "This is the Active: line of systemctl status: ACTIVE first, SUB in parentheses.",
    { look: true },
  ],
];

const FAIL: Step[] = [
  ["running", "app 이 잘 돌고 있습니다.", "The app is running fine."],
  [
    "failed",
    "시키지 않았는데 종료 값 1 로 끝났습니다. 기다릴 것이 없어 바로 failed 입니다.",
    "Nobody stopped it, yet it exited with 1. There is nothing to wait for, so it is failed at once.",
    { result: "exit-code" },
  ],
  [
    "failed",
    "inactive 처럼 멈춘 상태지만 까닭이 남습니다. exit-code 는 종료 값 탓입니다.",
    "It is stopped like inactive, but the cause stays: exit-code means the exit value.",
    { result: "exit-code", look: true },
  ],
  [
    "dead",
    "reset-failed 를 하면 실패 표시가 지워집니다. 다시 시작해도 지워집니다.",
    "reset-failed clears the mark. Starting the unit again clears it too.",
  ],
];

const ONCE: Step[] = [
  [
    "dead",
    "백업처럼 한 번 하고 끝나는 서비스입니다. Type=oneshot 이라고 적습니다.",
    "A service that does one job and ends, like a backup. It says Type=oneshot.",
  ],
  [
    "start",
    "일하는 동안 내내 activating 입니다. 일이 끝나야 시작을 마친 것으로 칩니다.",
    "It is activating the whole time. It counts as started only when the job is done.",
  ],
  [
    "dead",
    "끝나면 active 를 거치지 않고 inactive 로 갑니다. 실패한 것이 아닙니다.",
    "Then it goes to inactive without passing active. That is not a failure.",
  ],
  [
    "start",
    "이번에는 RemainAfterExit=yes 를 적고 다시 시작합니다.",
    "Now add RemainAfterExit=yes and start it again.",
  ],
  [
    "exited",
    "일이 끝나도 active (exited) 로 남습니다. 프로세스는 없고 해 둔 일이 살아 있습니다.",
    "The job ends, yet it stays active (exited). No process is left, but its work still holds.",
  ],
];

export function scenarios(locale: Locale): Scenario<UnitState>[] {
  const ko = locale === "ko";
  const play = (steps: Step[]): Frame<UnitState>[] => {
    let from: Active = SUB_TO_ACTIVE[steps[0][0]];
    return steps.map(([sub, inKo, inEn, more]) => {
      const active = SUB_TO_ACTIVE[sub];
      const move = from === active ? null : { from, to: active };
      from = active;
      return {
        state: { sub, active, move, result: null, look: false, ...more },
        caption: ko ? inKo : inEn,
      };
    });
  };
  return [
    { label: ko ? "돌고 멈추기" : "Run and stop", frames: play(RUN) },
    { label: ko ? "실패" : "Failure", frames: play(FAIL) },
    { label: ko ? "한 번 하는 일" : "One-time job", frames: play(ONCE) },
  ];
}
