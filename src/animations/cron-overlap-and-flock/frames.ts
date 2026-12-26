// 겹쳐 도는 작업과 flock (OS-012). 5분마다 띄우는데 한 번에 7분이 걸리는 작업을 세 가지로 돌려 본다:
// 그냥, flock -n(이미 돌면 그만둔다), flock(기다린다). cron 은 어느 쪽이든 5분마다 띄운다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const EVERY = 5;
export const LENGTH = 7;
export const COUNT = 4;

export type Mode = "plain" | "skip" | "wait";

export interface Run {
  /** cron 이 띄운 때 (분) */
  due: number;
  /** 일을 시작한 때. 그만두었으면 null */
  from: number | null;
}

/** 네 번의 실행이 언제 일을 시작하나 */
export function runs(mode: Mode): Run[] {
  let free = 0;
  return Array.from({ length: COUNT }, (_, i) => {
    const due = i * EVERY;
    if (mode === "plain") return { due, from: due };
    if (mode === "skip" && due < free) return { due, from: null };
    const from = Math.max(due, free);
    free = from + LENGTH;
    return { due, from };
  });
}

export type Phase = "future" | "waiting" | "running" | "done" | "refused";

export function phase(run: Run, now: number): Phase {
  if (now < run.due) return "future";
  if (run.from === null) return "refused";
  if (now < run.from) return "waiting";
  return now < run.from + LENGTH ? "running" : "done";
}

export interface OverlapState {
  mode: Mode;
  /** 지금 (분) */
  now: number;
}

export const running = (s: OverlapState) =>
  runs(s.mode).flatMap((r, i) => (phase(r, s.now) === "running" ? [i + 1] : []));

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: OverlapState): string {
  const list = runs(s.mode)
    .map((r, i) => `run ${i + 1}: ${phase(r, s.now)}`)
    .join(", ");
  return `${s.mode} | minute ${s.now} | ${list} | running at once: ${running(s).length}`;
}

export function scenarios(locale: Locale): Scenario<OverlapState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (mode: Mode, now: number, ko: string, en: string): Frame<OverlapState> => ({
    state: { mode, now },
    caption: say(ko, en),
  });
  return [
    {
      label: say("그냥 돌리면", "As it is"),
      frames: [
        step(
          "plain",
          0,
          "5분마다 띄우는 작업인데 한 번에 7분이 걸립니다. 첫 번째가 시작했습니다.",
          "A job is started every 5 minutes, but one run takes 7. The first has just begun.",
        ),
        step(
          "plain",
          5,
          "5분이 되자 cron 이 두 번째를 띄웁니다. 첫 번째가 끝났는지는 묻지 않습니다.",
          "At minute 5 cron starts the second one. It does not ask whether the first is done.",
        ),
        step(
          "plain",
          7,
          "첫 번째가 끝났습니다. 2분 동안 둘이 같은 파일을 함께 고쳤을지도 모릅니다.",
          "The first is done. For two minutes both may have been changing the same file.",
        ),
        step(
          "plain",
          10,
          "세 번째도 두 번째와 겹칩니다. 작업이 더 느려지면 셋, 넷이 함께 돕니다.",
          "The third overlaps the second. If the job gets slower, three or four run at once.",
        ),
      ],
    },
    {
      label: "flock -n",
      frames: [
        step(
          "skip",
          0,
          "명령 앞에 flock -n 을 붙였습니다. 첫 번째가 자물쇠를 잡고 일을 시작합니다.",
          "Now flock -n stands in front of the command. The first run takes the lock and works.",
        ),
        step(
          "skip",
          5,
          "두 번째도 뜨지만 자물쇠가 잠겨 있습니다. -n 이라 기다리지 않고 바로 끝납니다.",
          "The second starts, but the lock is taken. With -n it does not wait; it ends at once.",
        ),
        step(
          "skip",
          7,
          "첫 번째가 끝나면 자물쇠도 저절로 풀립니다.",
          "When the first run ends, the lock is released by itself.",
        ),
        step(
          "skip",
          10,
          "세 번째는 자물쇠를 잡고 일합니다. 언제나 하나만 돌고, 못 돈 것은 건너뛴 셈입니다.",
          "The third takes the lock and works. Only one runs at a time; the other was skipped.",
        ),
      ],
    },
    {
      label: say("-n 이 없으면", "Without -n"),
      frames: [
        step(
          "wait",
          0,
          "이번에는 -n 없이 flock 만 적었습니다. 첫 번째가 자물쇠를 잡습니다.",
          "This time it is flock without -n. The first run takes the lock.",
        ),
        step(
          "wait",
          6,
          "5분에 뜬 두 번째는 끝나지 않고 자물쇠가 풀리기를 기다립니다.",
          "The second one, started at minute 5, does not end. It waits for the lock.",
        ),
        step(
          "wait",
          7,
          "자물쇠가 풀리자 두 번째가 2분 늦게 시작합니다.",
          "The lock is free, and the second one starts, two minutes late.",
        ),
        step(
          "wait",
          12,
          "10분에 뜬 세 번째도 기다립니다. 14분에야 일을 시작할 수 있습니다.",
          "The third one, started at minute 10, waits as well. It can get to work only at minute 14.",
        ),
        step(
          "wait",
          16,
          "네 번째도 줄을 섭니다. 늦어지는 시간이 2분, 4분, 6분으로 점점 쌓입니다.",
          "The fourth queues up too. The delays pile up: 2, 4, then 6 minutes.",
        ),
      ],
    },
  ];
}
