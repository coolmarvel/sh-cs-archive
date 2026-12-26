// 놓친 실행과 Persistent= (OS-012). 매일 03:00 에 도는 같은 작업을 cron, 보통 timer, Persistent=true 인 timer 로 걸고
// 서버를 껐다 켜거나 노트북을 재웠다 깨운다. timer 는 마지막으로 띄운 때의 다음 때를 셈하고, 그때가 이미 지났으면
// 바로 한 번 띄운다 (systemd 262 의 timer.c). 꺼지면 그 기억이 디스크에 있어야 남고, 잠들면 메모리에 그대로 있다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { at, type Minute } from "../crontab-five-fields/model";
import { nextElapse, parseSpec, stamp as text } from "../systemd-calendar-events/model";

const SPEC = parseSpec("*-*-* 03:00");

export type Kind = "cron" | "timer" | "persistent";

/** 꺼졌나, 잠들었나 */
export type Story = "power" | "sleep";

/** 화요일 밤부터 목요일 아침까지. 두 이야기가 같은 때를 쓴다 */
export const GAP = { off: at(2026, 12, 22, 22), on: at(2026, 12, 24, 8, 20) };

/** 이야기를 시작하기 전의 마지막 실행: 월요일 03:00 */
const BEFORE = at(2026, 12, 21, 3);

export interface History {
  runs: { at: Minute; late: boolean }[];
  missed: Minute[];
  /** 디스크에 남은 때. Persistent=true 인 timer 만 남긴다 */
  stamp: Minute;
}

export function simulate(kind: Kind, story: Story, now: Minute): History {
  const runs: History["runs"] = [];
  let stamp = BEFORE;
  const fire = (t: Minute, late = false) => {
    runs.push({ at: t, late });
    stamp = t;
  };
  const due = (after: Minute, until: Minute) => {
    const all: Minute[] = [];
    for (let t = nextElapse(SPEC, after)!; t <= until; t = nextElapse(SPEC, t)!) all.push(t);
    return all;
  };
  due(BEFORE, Math.min(now, GAP.off)).forEach((t) => fire(t));
  const missed = due(GAP.off, Math.min(now, GAP.on - 1));
  if (now >= GAP.on) {
    // 마지막으로 띄운 때를 아직 아나: 잠들었다 깼거나, 디스크에 남겨 두었거나
    const base = story === "sleep" || kind === "persistent" ? stamp : GAP.on;
    if (nextElapse(SPEC, base)! < GAP.on) fire(GAP.on, true);
    due(GAP.on, now).forEach((t) => fire(t));
  }
  return { runs, missed, stamp };
}

export interface MissedState {
  story: Story;
  now: Minute;
  rows: Kind[];
  /** 켜진 순간, 남겨 둔 때를 읽기만 하고 아직 띄우지 않았다 */
  reading: boolean;
}

/** 그 줄에 지금까지 그릴 것 */
export const history = ({ story, now, reading }: MissedState, kind: Kind) =>
  simulate(kind, story, reading ? GAP.on - 1 : now);

export const isOff = ({ now, reading }: MissedState) => now >= GAP.off && now < GAP.on && !reading;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: MissedState): string {
  const rows = s.rows.map((kind) => {
    const { runs, missed } = history(s, kind);
    const last = runs.at(-1);
    return `${kind}: last run ${last ? text(last.at) : "before"}${last?.late ? " (caught up)" : ""}, missed ${missed.length}`;
  });
  const state = isOff(s) ? (s.story === "power" ? "off" : "asleep") : "on";
  return `${text(s.now)} | ${state}${s.reading ? " | reading the stamp" : ""} | ${rows.join(" | ")}`;
}

export function scenarios(locale: Locale): Scenario<MissedState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: MissedState, ko: string, en: string): Frame<MissedState> => ({
    state,
    caption: say(ko, en),
  });
  const power = (now: Minute, reading = false): MissedState => ({
    story: "power",
    now,
    rows: ["cron", "timer", "persistent"],
    reading,
  });
  const sleep = (now: Minute): MissedState => ({
    story: "sleep",
    now,
    rows: ["timer", "persistent"],
    reading: false,
  });
  const day = (d: number) => at(2026, 12, d, 3);
  return [
    {
      label: say("꺼져 있던 동안", "Switched off"),
      frames: [
        step(
          power(day(22)),
          "매일 3시에 도는 같은 작업을 세 가지로 걸었습니다. 화요일에는 셋 다 돌았습니다.",
          "The same daily job, set up in three ways. On Tuesday at three, all of them ran.",
        ),
        step(
          power(GAP.off),
          "밤 10시에 서버가 꺼집니다. 셋째가 마지막으로 돈 때는 디스크에 남아 있습니다.",
          "At ten in the evening the server goes off. The third one's last run is kept on disk.",
        ),
        step(
          power(day(24)),
          "수요일과 목요일의 3시가 지나갑니다. 꺼져 있으니 아무것도 돌지 못합니다.",
          "Three o'clock passes on Wednesday and Thursday. Nothing can run on a server that is off.",
        ),
        step(
          power(GAP.on, true),
          "켜지자 셋째는 남겨 둔 때를 읽습니다. 화요일 다음은 수요일 3시인데 이미 지났습니다.",
          "Back on, the third reads its saved time. The next one after it, Wednesday at three, has passed.",
        ),
        step(
          power(GAP.on),
          "그래서 바로 한 번 돕니다. 이틀을 놓쳤어도 한 번입니다. 나머지 둘은 그냥 기다립니다.",
          "So it runs right away, and only once, although two days were missed. The other two just wait.",
        ),
        step(
          power(day(25)),
          "금요일 3시에는 다시 셋 다 제때 돕니다.",
          "On Friday at three, all of them run on time again.",
        ),
      ],
    },
    {
      label: say("잠들어 있던 동안", "Asleep"),
      frames: [
        step(
          sleep(day(22)),
          "이번에는 노트북에 걸었습니다. 화요일 3시에는 둘 다 돌았습니다.",
          "This time the job is on a laptop. On Tuesday at three, both timers fired.",
        ),
        step(
          sleep(GAP.off),
          "밤 10시에 덮개를 덮어 재웁니다. 꺼진 것이 아니어서 메모리의 내용은 그대로입니다.",
          "At ten in the evening the lid is closed and it goes to sleep. Its memory is kept.",
        ),
        step(
          sleep(day(24)),
          "수요일과 목요일의 3시가 지나갑니다. 자는 동안에는 아무것도 돌지 못합니다.",
          "Three o'clock passes on Wednesday and Thursday. Nothing can run while it sleeps.",
        ),
        step(
          sleep(GAP.on),
          "깨어나자 둘 다 바로 한 번 돕니다. 기다리던 때가 지났음을 둘 다 압니다.",
          "On waking, both run at once, and only once. Both know that their time has passed.",
        ),
        step(
          sleep(day(25)),
          "금요일 3시에는 제때 돕니다. 잠들었을 뿐이라면 Persistent=true 없이도 따라잡습니다.",
          "On Friday at three they are on time. After sleep, no Persistent=true is needed to catch up.",
        ),
      ],
    },
  ];
}
