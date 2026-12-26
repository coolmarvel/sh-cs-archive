// timer 와 service 의 짝 (OS-012). 첫 시나리오는 두 유닛의 상태와 다음 때, 둘째는 간격보다 오래 걸리는 일이다.
// 서비스가 끝나면 마지막으로 띄운 때를 기준으로 다음 때를 셈하고, 그때가 이미 지났으면 곧바로 띄운다.
// systemd 262 의 timer.c (timer_enter_running, timer_trigger_notify, timer_enter_waiting) 를 따른다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { at, type Minute } from "../crontab-five-fields/model";
import { nextElapse, parseSpec, stamp } from "../systemd-calendar-events/model";

export const CALENDAR = "*-*-* 02:00";
const SPEC = parseSpec(CALENDAR);

export interface PairState {
  kind: "pair";
  now: Minute;
  /** 이번에 친 명령 */
  command: string | null;
  timer: "dead" | "waiting" | "running";
  service: "dead" | "start";
  /** 다음에 울릴 때 */
  next: Minute | null;
  /** 이번에 눈여겨볼 줄 */
  look: "OnCalendar" | "ExecStart" | "WantedBy" | null;
}

export const EVERY = 5;
export const LENGTH = 7;

export interface Run {
  from: number;
  /** 이 실행이 맡은 때들 */
  due: number[];
}

/** 5분마다 울리는 timer 에 7분짜리 서비스를 걸었을 때의 실행들 */
export function timerRuns(count: number): Run[] {
  const runs: Run[] = [{ from: 0, due: [0] }];
  while (runs.length < count) {
    const last = runs.at(-1)!.from;
    const next = (Math.floor(last / EVERY) + 1) * EVERY;
    const from = Math.max(next, last + LENGTH);
    const due: number[] = [];
    for (let t = next; t <= from; t += EVERY) due.push(t);
    runs.push({ from, due });
  }
  return runs;
}

export interface BusyState {
  kind: "busy";
  now: number;
}

export type TimerState = PairState | BusyState;

export const RUNS = timerRuns(4);

/** 지금 도는 실행의 번호. 언제나 하나다 */
export const runningAt = (now: number) =>
  RUNS.findIndex((r) => now >= r.from && now < r.from + LENGTH);

/** 때가 되었는데 아직 돌지 못한 것들 */
export const pendingAt = (now: number) =>
  RUNS.filter((r) => r.from > now).flatMap((r) => r.due.filter((t) => t <= now));

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: TimerState): string {
  if (s.kind === "busy") {
    const waiting = pendingAt(s.now).map((t) => `${t} min`);
    return `minute ${s.now} | run ${runningAt(s.now) + 1} is running | due but not started: ${waiting.join(", ") || "none"}`;
  }
  return `${stamp(s.now)} | ${s.command ?? "no command"} | timer ${s.timer} | service ${s.service} | next ${s.next === null ? "none" : stamp(s.next)}`;
}

export function scenarios(locale: Locale): Scenario<TimerState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: TimerState, ko: string, en: string): Frame<TimerState> => ({
    state,
    caption: say(ko, en),
  });
  const evening = at(2026, 12, 18, 17, 0);
  const night = nextElapse(SPEC, evening)!;
  const pair = (more: Partial<PairState>): PairState => ({
    kind: "pair",
    now: evening,
    command: null,
    timer: "waiting",
    service: "dead",
    next: null,
    look: null,
    ...more,
  });
  return [
    {
      label: say("두 파일의 짝", "A pair of files"),
      frames: [
        step(
          pair({ timer: "dead" }),
          "파일이 둘입니다. timer 에는 언제를, service 에는 무엇을 적습니다. 이름이 같아 짝입니다.",
          "Two files: the timer says when, the service says what. Having the same name makes them a pair.",
        ),
        step(
          pair({ command: "systemctl enable --now backup.timer", next: night, look: "OnCalendar" }),
          "켜는 것은 timer 입니다. 다음 때를 셈해 두고 기다립니다. 서비스는 아직 멈춰 있습니다.",
          "What we switch on is the timer. It works out the next time and waits. The service is still off.",
        ),
        step(
          pair({ now: night, timer: "running", service: "start", look: "ExecStart" }),
          "2시가 되자 timer 가 서비스를 시작시킵니다. 일은 서비스가 합니다.",
          "At two the timer starts the service. The service does the work.",
        ),
        step(
          pair({ now: night + 12, next: nextElapse(SPEC, night) }),
          "일이 끝나면 서비스는 다시 멈춤이 되고, timer 는 다음 날 2시를 기다립니다.",
          "When the work is done, the service is off again, and the timer waits for two o'clock tomorrow.",
        ),
        step(
          pair({
            now: night + 7 * 60,
            command: "reboot",
            next: nextElapse(SPEC, night + 7 * 60),
            look: "WantedBy",
          }),
          "다시 부팅해도 됩니다. enable 해 둔 timer 를 timers.target 이 부팅 때 켭니다.",
          "A reboot does no harm: timers.target switches on every enabled timer at boot.",
        ),
      ],
    },
    {
      label: say("늦게 끝날 때", "Running late"),
      frames: [
        step(
          { kind: "busy", now: 0 },
          "5분마다 울리는 timer 에 7분 걸리는 일을 걸었습니다. 첫 실행이 시작했습니다.",
          "A timer fires every 5 minutes, but the job takes 7. The first run has just started.",
        ),
        step(
          { kind: "busy", now: 5 },
          "5분이 되었지만 서비스가 아직 돌고 있습니다. 하나를 더 띄우지 않습니다.",
          "Five minutes are up, but the service is still running. No second one is started.",
        ),
        step(
          { kind: "busy", now: 7 },
          "첫 실행이 끝나자마자 두 번째가 시작합니다. 5분의 때가 이미 지났기 때문입니다.",
          "As soon as the first run ends, the second starts, because the time at minute 5 has passed.",
        ),
        step(
          { kind: "busy", now: 14 },
          "세 번째도 앞이 끝나자마자 시작합니다. 언제나 하나만 돕니다.",
          "The third also starts the moment the one before it ends. Only one runs at any time.",
        ),
        step(
          { kind: "busy", now: 21 },
          "15분과 20분을 둘 다 넘겼지만 한 번만 돕니다. 지나간 때는 하나로 합쳐집니다.",
          "Both 15 and 20 have passed, yet there is one run. The times that went by are merged.",
        ),
      ],
    },
  ];
}
