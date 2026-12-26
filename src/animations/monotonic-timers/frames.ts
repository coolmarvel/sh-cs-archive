// 지난 시간으로 재는 timer (OS-012). 부팅한 때를 0분으로 두고, 무엇에서부터 몇 분을 재는지 본다.
// 기준과 다음 때는 systemd 262 의 timer.c (timer_enter_waiting) 를 분 단위로 옮겨 셈한다: OnBootSec= 은 한 번만 쓰고,
// 나머지 둘은 서비스가 한 번이라도 시작한 뒤에야 잴 곳이 생긴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Setting = "OnBootSec" | "OnUnitActiveSec" | "OnUnitInactiveSec";

/** 설정마다의 분 */
export type Rule = Partial<Record<Setting, number>>;

/** 서비스 한 번에 걸리는 분 */
export const LENGTH = 10;

/** 재는 구간: 어디서부터 언제까지, 어느 설정이 */
export interface Measure {
  by: Setting;
  from: number;
  to: number;
}

export interface Run {
  from: number;
  /** 이 실행을 부른 구간. 손으로 시작했으면 null */
  why: Measure | null;
}

export interface History {
  runs: Run[];
  /** 지금 재고 있는 구간. 서비스가 도는 동안과 잴 곳이 없을 때는 null */
  next: Measure | null;
}

/** 부팅부터 now 까지. byHand 는 손으로 systemctl start 한 때 */
export function simulate(rule: Rule, now: number, byHand: number | null = null): History {
  const runs: Run[] = [];
  let boot = rule.OnBootSec;
  for (;;) {
    const last = runs.at(-1);
    if (last && now < last.from + LENGTH) return { runs, next: null };
    const all: Measure[] = [];
    if (boot !== undefined) all.push({ by: "OnBootSec", from: 0, to: boot });
    if (last && rule.OnUnitActiveSec !== undefined)
      all.push({ by: "OnUnitActiveSec", from: last.from, to: last.from + rule.OnUnitActiveSec });
    if (last && rule.OnUnitInactiveSec !== undefined) {
      const end = last.from + LENGTH;
      all.push({ by: "OnUnitInactiveSec", from: end, to: end + rule.OnUnitInactiveSec });
    }
    const next = all.sort((a, b) => a.to - b.to)[0] ?? null;
    const free = last ? last.from + LENGTH : 0;
    if (byHand !== null && byHand <= now && byHand >= free && (!next || byHand < next.to)) {
      runs.push({ from: byHand, why: null });
      byHand = null;
      continue;
    }
    if (!next || next.to > now) return { runs, next };
    if (next.by === "OnBootSec") boot = undefined;
    runs.push({ from: Math.max(next.to, free), why: next });
  }
}

export interface MonotonicState {
  rule: Rule;
  now: number;
  byHand: number | null;
}

export const history = ({ rule, now, byHand }: MonotonicState) => simulate(rule, now, byHand);

/** 지금 도는 실행의 번호. 없으면 -1 */
export const runningIn = (s: MonotonicState) =>
  history(s).runs.findIndex((r) => s.now >= r.from && s.now < r.from + LENGTH);

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: MonotonicState): string {
  const { runs, next } = history(s);
  const rule = Object.entries(s.rule)
    .map(([name, min]) => `${name}=${min}min`)
    .join(", ");
  return `${rule} | ${s.now} min after boot | started at ${runs.map((r) => r.from).join(", ") || "never"} | next ${next ? `${next.to} (${next.by})` : runningIn(s) >= 0 ? "set when the job ends" : "none"}`;
}

export function scenarios(locale: Locale): Scenario<MonotonicState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (
    rule: Rule,
    now: number,
    ko: string,
    en: string,
    byHand: number | null = null,
  ): Frame<MonotonicState> => ({ state: { rule, now, byHand }, caption: say(ko, en) });
  const start: Rule = { OnBootSec: 10, OnUnitActiveSec: 30 };
  const end: Rule = { OnBootSec: 10, OnUnitInactiveSec: 30 };
  const alone: Rule = { OnUnitActiveSec: 30 };
  return [
    {
      label: say("시작부터 재기", "From the start"),
      frames: [
        step(
          start,
          0,
          "부팅한 때가 0분입니다. OnBootSec=10min 이 여기서부터 10분을 잽니다.",
          "Minute 0 is the boot. OnBootSec=10min measures ten minutes from there.",
        ),
        step(
          start,
          10,
          "10분이 되자 서비스가 처음으로 시작합니다. 일은 10분 걸립니다.",
          "At minute 10 the service starts for the first time. Its work takes ten minutes.",
        ),
        step(
          start,
          20,
          "이제 OnUnitActiveSec=30min 의 차례입니다. 마지막으로 시작한 10분부터 30분을 잽니다.",
          "Now OnUnitActiveSec=30min takes over. It measures 30 minutes from the last start.",
        ),
        step(start, 40, "40분에 두 번째가 시작합니다.", "The second run starts at minute 40."),
        step(
          start,
          70,
          "세 번째는 70분입니다. 시작에서 다음 시작까지 30분입니다. 벽시계는 보지 않았습니다.",
          "The third starts at 70: 30 minutes from start to start, without looking at any wall clock.",
        ),
      ],
    },
    {
      label: say("끝부터 재기", "From the end"),
      frames: [
        step(
          end,
          10,
          "둘째 줄만 바꿨습니다. 첫 시작은 아까와 같이 부팅하고 10분 뒤입니다.",
          "Only the second line is different. The first start is again ten minutes after the boot.",
        ),
        step(
          end,
          20,
          "이번에는 OnUnitInactiveSec=30min 입니다. 서비스가 끝난 20분부터 30분을 잽니다.",
          "Now OnUnitInactiveSec=30min measures 30 minutes from the end of the run, minute 20.",
        ),
        step(
          end,
          50,
          "그래서 40분이 아니라 50분에 두 번째가 시작합니다.",
          "So the second run starts at minute 50, not 40.",
        ),
        step(
          end,
          60,
          "끝난 뒤에는 언제나 30분을 쉽니다. 일이 길어지면 다음 시작도 그만큼 밀립니다.",
          "There is always a 30-minute rest after the end. A longer job moves the next start back.",
        ),
      ],
    },
    {
      label: say("첫 시작이 없으면", "No first run"),
      frames: [
        step(
          alone,
          0,
          "OnUnitActiveSec= 만 적었습니다. 시작한 적이 없으니 어디서부터 잴지 정할 수 없습니다.",
          "Only OnUnitActiveSec= is set. The service has never started, so there is no point to measure from.",
        ),
        step(
          alone,
          55,
          "한 시간 가까이 지나도 조용합니다. 다음에 울릴 때가 비어 있습니다.",
          "Almost an hour later it is still quiet. There is no next time.",
        ),
        step(
          alone,
          65,
          "55분에 서비스를 손으로 한 번 시작했습니다. 이제야 잴 곳이 생겨 85분을 기다립니다.",
          "At minute 55 we started the service by hand. Now there is a point to measure from: next is 85.",
          55,
        ),
        step(
          start,
          20,
          "그래서 보통은 OnBootSec= 을 함께 적습니다. 첫 시작을 맡기는 것입니다.",
          "That is why OnBootSec= is usually set as well. It takes care of the first start.",
        ),
      ],
    },
  ];
}
