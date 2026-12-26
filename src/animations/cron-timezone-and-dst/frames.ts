// 시간대와 서머타임 (OS-012). cron 은 서버의 벽시계 하나만 보고 센다. 시계가 3시간 안쪽으로 뛰거나 돌아가면
// 하루 한 번 같은 정해진 때의 작업은 건너뛰지도 두 번 돌지도 않게 하고, 별이 든 작업은 새 시각을 그냥 따른다.
// 규칙은 데비안 cron 3.0pl1 의 cron.c 본 고리(virtualTime, wakeupKind)를 옮긴 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  at,
  parseLine,
  read,
  runsAt,
  type CronLine,
  type Minute,
} from "../crontab-five-fields/model";

/** 이보다 크게 바뀌면 시계를 바로잡은 것으로 본다 (분) */
export const LIMIT = 3 * 60;

/** 분이나 시 칸이 `*` 로 시작하면 정해진 때가 없는 작업이다 */
const wild = (line: CronLine) => line.text.minute.startsWith("*") || line.text.hour.startsWith("*");

export interface Started {
  /** 몇 번째 줄인가 */
  line: number;
  /** 이 줄이 맞은 분. 늦게 대신 돌린 것이면 지금보다 앞이다 */
  due: Minute;
}

/** 1분마다 깨어 벽시계가 wall[i] 일 때 띄우는 것들 */
export function wakeUps(lines: readonly string[], wall: readonly Minute[]): Started[][] {
  const table = lines.map(parseLine);
  let counted = wall[0] - 1;
  return wall.map((now) => {
    const started: Started[] = [];
    const find = (due: Minute, which: (l: CronLine) => boolean) =>
      table.forEach((l, line) => {
        if (which(l) && runsAt(l, due)) started.push({ line, due });
      });
    const all = () => true;
    const fixed = (l: CronLine) => !wild(l);
    const gap = now - counted;
    if (gap > LIMIT || gap <= -LIMIT) {
      counted = now;
      find(now, all);
    } else if (gap > 5) {
      find(now, wild);
      while (counted < now) find(++counted, fixed);
    } else if (gap > 0) {
      while (counted < now) find(++counted, all);
    } else {
      find(now, wild);
    }
    return started;
  });
}

export type Night = "forward" | "back";

/** 뉴욕의 벽시계. 한 시간 뒤에 02:00 이 되는 순간 앞이나 뒤로 한 시간 옮겨 간다 */
export function wallClock(night: Night): Minute[] {
  const start = night === "forward" ? at(2027, 3, 14, 1) : at(2027, 11, 7, 1);
  const shift = night === "forward" ? 60 : -60;
  return Array.from({ length: 121 }, (_, i) => start + i + (i < 60 ? 0 : shift));
}

export const LINES: Record<Night, readonly [string, string]> = {
  forward: ["30 2 * * *", "*/30 * * * *"],
  back: ["30 1 * * *", "*/30 * * * *"],
};

/** 그림의 눈금: 30분마다 하나, 다섯 개 */
export const TICKS = [0, 30, 60, 90, 120] as const;

const HALF_DAY = 12 * 60;

export const hhmm = (t: Minute) => {
  const { hour, minute } = read(t);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

export interface Mark {
  tick: number;
  line: number;
  /** 도는 대로 돎, 건너뛴 몫을 늦게 돎, 때는 맞지만 돌리지 않음 */
  kind: "run" | "late" | "skipped";
  /** 표가 가리킨 때 */
  due: string;
}

/** 그 밤에 눈금마다 일어난 일 */
export function marks(night: Night): Mark[] {
  const wall = wallClock(night);
  const started = wakeUps(LINES[night], wall);
  return TICKS.flatMap((i, tick) =>
    LINES[night].flatMap((text, line): Mark[] => {
      const hit = started[i].find((s) => s.line === line);
      if (hit)
        return [{ tick, line, kind: hit.due === wall[i] ? "run" : "late", due: hhmm(hit.due) }];
      return runsAt(parseLine(text), wall[i])
        ? [{ tick, line, kind: "skipped", due: hhmm(wall[i]) }]
        : [];
    }),
  );
}

export interface ZoneState {
  kind: "zone";
  line: string;
  /** 표에 TZ=Asia/Seoul 을 적었나 */
  tz: boolean;
  /** 서버(UTC)의 시각 */
  t: Minute;
  dial: number;
}

export interface NightState {
  kind: "night";
  night: Night;
  /** 지금 몇 번째 눈금인가 */
  tick: number;
}

export type ClockState = ZoneState | NightState;

/** 서울은 UTC 보다 9시간 빠르다 */
export const SEOUL = 9 * 60;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: ClockState): string {
  if (s.kind === "zone") {
    const runs = runsAt(parseLine(s.line), s.t);
    return `${s.tz ? "TZ=Asia/Seoul, " : ""}${s.line} | server ${hhmm(s.t)} UTC | Seoul ${hhmm(s.t + SEOUL)} | ${runs ? `runs, command sees ${hhmm(s.t + (s.tz ? SEOUL : 0))}` : "does not run"}`;
  }
  const done = marks(s.night)
    .filter((m) => m.tick <= s.tick)
    .map((m) => `${LINES[s.night][m.line]} ${m.kind} ${m.due}`)
    .join(", ");
  return `clock ${s.night} | now ${hhmm(wallClock(s.night)[TICKS[s.tick]])} | ${done || "nothing yet"}`;
}

export function scenarios(locale: Locale): Scenario<ClockState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const monday = at(2026, 12, 14);
  const zone = (
    line: string,
    tz: boolean,
    hour: number,
    dial: number,
    ko: string,
    en: string,
  ): Frame<ClockState> => ({
    state: { kind: "zone", line, tz, t: monday + hour * 60, dial },
    caption: say(ko, en),
  });
  const night = (which: Night, tick: number, ko: string, en: string): Frame<ClockState> => ({
    state: { kind: "night", night: which, tick },
    caption: say(ko, en),
  });
  return [
    {
      label: say("시간대는 하나", "One time zone"),
      frames: [
        zone(
          "0 9 * * *",
          false,
          0,
          0,
          "아침 9시에 돌라고 적었습니다. 서울은 9시인데, 서버의 시계는 0시라 뜨지 않습니다.",
          "The table says nine in the morning. It is nine in Seoul, but midnight on the server: no run.",
        ),
        zone(
          "0 9 * * *",
          false,
          9,
          9 * 60,
          "cron 은 서버의 시간대로만 셉니다. 서버가 9시가 된 지금 돌고, 서울은 저녁 6시입니다.",
          "cron counts in the server's time zone only. It runs at nine there, six in the evening in Seoul.",
        ),
        zone(
          "0 9 * * *",
          true,
          9,
          9 * 60,
          "표에 TZ 를 적어도 도는 때는 그대로입니다. 띄운 명령이 보는 시간대만 바뀝니다.",
          "Writing TZ in the table does not move the run. Only the command sees the other time zone.",
        ),
        zone(
          "0 0 * * *",
          false,
          24,
          HALF_DAY,
          "서버의 시각으로 고쳐 적으면 됩니다. UTC 의 0시가 서울의 아침 9시입니다.",
          "So write the server's time instead: midnight in UTC is nine in the morning in Seoul.",
        ),
      ],
    },
    {
      label: say("앞으로 뛰는 밤", "The clock jumps ahead"),
      frames: [
        night(
          "forward",
          0,
          "3월의 어느 밤, 뉴욕의 시계는 02:00 이 되는 순간 03:00 으로 뜁니다. 지금은 01:00 입니다.",
          "One night in March, New York's clocks jump from 02:00 to 03:00. It is 01:00 now.",
        ),
        night(
          "forward",
          1,
          "30분마다 도는 작업은 01:30 에도 돌았습니다. 하루 한 번 작업은 02:30 차례입니다.",
          "The half-hourly job has run at 01:30 as well. The daily one is due at 02:30.",
        ),
        night(
          "forward",
          2,
          "01:59 다음이 03:00 입니다. 오늘은 02:30 이 없으니, 건너뛴 작업을 지금 돌립니다.",
          "After 01:59 comes 03:00. There is no 02:30 today, so cron runs the skipped job now.",
        ),
        night(
          "forward",
          4,
          "30분마다 도는 작업은 새 시각을 따를 뿐입니다. 사라진 두 번을 채우지는 않습니다.",
          "The half-hourly job simply follows the new time. Its two lost runs are not made up.",
        ),
      ],
    },
    {
      label: say("뒤로 돌아가는 밤", "The clock goes back"),
      frames: [
        night(
          "back",
          0,
          "11월의 어느 밤에는 02:00 이 되는 순간 01:00 으로 돌아갑니다. 한 시간이 두 번 옵니다.",
          "One night in November the clocks go from 02:00 back to 01:00. One hour comes twice.",
        ),
        night(
          "back",
          1,
          "첫 번째 01:30 입니다. 하루 한 번 작업도 제때 돌았습니다.",
          "The first 01:30. The daily job runs on time.",
        ),
        night(
          "back",
          2,
          "시계가 뒤로 갔습니다. 30분마다 도는 작업은 새 시각대로 01:00 에 또 돕니다.",
          "The clock has gone back. The half-hourly job follows it and runs at 01:00 again.",
        ),
        night(
          "back",
          3,
          "01:30 이 또 왔지만 하루 한 번 작업은 돌리지 않습니다. 이미 돌았기 때문입니다.",
          "01:30 comes again, but the daily job is not started a second time. It has already run.",
        ),
        night(
          "back",
          4,
          "이렇게 챙기는 것은 3시간 안쪽의 변화뿐입니다. 더 크게 바뀌면 새 시각부터 다시 셉니다.",
          "cron takes this care for changes under three hours. After a bigger one the new time just counts.",
        ),
      ],
    },
  ];
}
