// 세마포어로 만든 유한 버퍼 (레슨 semaphore-bounded-buffer). 두 시나리오:
//   right     OSTEP 그림 31.12. empty/full 기다림을 mutex 밖에 두어 누구도 mutex 를 쥔 채 잠들지 않는다.
//   deadlock  OSTEP 그림 31.11. mutex 를 바깥에 두면 소비자가 mutex 를 쥔 채 full 에서 잠들어 교착 상태가 된다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Actor = "P" | "C";
export type SemName = "empty" | "mutex" | "full";
export type Status = "ready" | "run" | "sleep";

export interface SemBufState {
  mode: "right" | "deadlock";
  buf: [string | null, string | null];
  touchedSlot: 0 | 1 | null;
  sem: Record<SemName, number>;
  waitOn: Record<SemName, Actor | null>;
  changedSem: readonly SemName[];
  actor: Actor | null;
  p: { action: string; status: Status; holdsMutex: boolean };
  c: { action: string; status: Status; holdsMutex: boolean };
  /** empty 나 full 을 얻어 넣거나 꺼내는 중인 칸 수 */
  inFlight: number;
  deadlock: boolean;
  summary: boolean;
}

const clone = (s: SemBufState): SemBufState => structuredClone(s);

function init(mode: SemBufState["mode"]): SemBufState {
  return {
    mode,
    buf: [null, null],
    touchedSlot: null,
    sem: { empty: 2, mutex: 1, full: 0 },
    waitOn: { empty: null, mutex: null, full: null },
    changedSem: [],
    actor: null,
    p: { action: "-", status: "ready", holdsMutex: false },
    c: { action: "-", status: "ready", holdsMutex: false },
    inFlight: 0,
    deadlock: false,
    summary: false,
  };
}

export function runRightOrder(): SemBufState[] {
  const out: SemBufState[] = [init("right")];
  const step = (fn: (s: SemBufState) => void) => {
    const next = clone(out[out.length - 1]);
    next.touchedSlot = null;
    next.changedSem = [];
    fn(next);
    out.push(next);
  };

  // 1: C 가 wait(full) -> full=0 이라 잠듦 (mutex 는 쥐지 않음)
  step((s) => {
    s.actor = "C";
    s.waitOn.full = "C";
    s.changedSem = ["full"];
    s.c = { action: "wait(full)", status: "sleep", holdsMutex: false };
  });
  // 2: P 가 wait(empty) (2->1) 후 wait(mutex) (1->0)
  step((s) => {
    s.actor = "P";
    s.sem.empty = 1;
    s.sem.mutex = 0;
    s.inFlight = 1;
    s.changedSem = ["empty", "mutex"];
    s.p = { action: "wait(empty)", status: "run", holdsMutex: true };
  });
  // 3: P 가 A 를 buf[0] 에 넣고 post(mutex) (0->1)
  step((s) => {
    s.actor = "P";
    s.buf[0] = "A";
    s.touchedSlot = 0;
    s.sem.mutex = 1;
    s.changedSem = ["mutex"];
    s.p = { action: "put A, unlock", status: "run", holdsMutex: false };
  });
  // 4: P 가 post(full) -> 잠든 C 를 깨움 (full 은 0 유지, C 가 찬 칸 1 을 이어받음)
  step((s) => {
    s.actor = "P";
    s.waitOn.full = null;
    s.changedSem = ["full"];
    s.p = { action: "post(full)", status: "ready", holdsMutex: false };
    s.c = { action: "wait(full) ok", status: "ready", holdsMutex: false };
  });
  // 5: P 가 B 를 넣으려 wait(empty) (1->0), wait(mutex) (1->0), buf[1] = B
  step((s) => {
    s.actor = "P";
    s.sem.empty = 0;
    s.sem.mutex = 0;
    s.inFlight = 2;
    s.buf[1] = "B";
    s.touchedSlot = 1;
    s.changedSem = ["empty", "mutex"];
    s.p = { action: "put B", status: "run", holdsMutex: true };
  });
  // 6: P 가 post(mutex) (0->1), post(full) (0->1). 버퍼 [A, B] 가득 참
  step((s) => {
    s.actor = "P";
    s.sem.mutex = 1;
    s.sem.full = 1;
    s.inFlight = 1;
    s.changedSem = ["mutex", "full"];
    s.p = { action: "post(full)", status: "ready", holdsMutex: false };
  });
  // 7: P 가 C 를 넣으려 wait(empty) -> empty=0 이라 잠듦 (mutex 는 쥐지 않음!)
  step((s) => {
    s.actor = "P";
    s.waitOn.empty = "P";
    s.changedSem = ["empty"];
    s.p = { action: "wait(empty)", status: "sleep", holdsMutex: false };
  });
  // 8: C 가 wait(mutex) (1->0), buf[0] 에서 A 를 꺼냄
  step((s) => {
    s.actor = "C";
    s.sem.mutex = 0;
    s.buf[0] = null;
    s.touchedSlot = 0;
    s.changedSem = ["mutex"];
    s.c = { action: "take A", status: "run", holdsMutex: true };
  });
  // 9: C 가 post(mutex) (0->1), post(empty) -> 잠든 P 깨움 (empty=0, P 가 빈 칸 이어받음)
  step((s) => {
    s.actor = "C";
    s.sem.mutex = 1;
    s.waitOn.empty = null;
    s.changedSem = ["mutex", "empty"];
    s.c = { action: "post(empty)", status: "ready", holdsMutex: false };
    s.p = { action: "wait(empty) ok", status: "ready", holdsMutex: false };
  });
  // 10: P 가 wait(mutex), buf[0] = C, post(mutex), post(full) (1->2)
  step((s) => {
    s.actor = "P";
    s.buf[0] = "C";
    s.touchedSlot = 0;
    s.sem.full = 2;
    s.inFlight = 0;
    s.changedSem = ["full"];
    s.p = { action: "put C", status: "ready", holdsMutex: false };
  });
  // 11: 정리
  step((s) => {
    s.actor = null;
    s.summary = true;
  });
  return out;
}

export function runMutexOutside(): SemBufState[] {
  const out: SemBufState[] = [init("deadlock")];
  const step = (fn: (s: SemBufState) => void) => {
    const next = clone(out[out.length - 1]);
    next.touchedSlot = null;
    next.changedSem = [];
    fn(next);
    out.push(next);
  };

  // 1: C 가 먼저 wait(mutex) (1->0)
  step((s) => {
    s.actor = "C";
    s.sem.mutex = 0;
    s.changedSem = ["mutex"];
    s.c = { action: "wait(mutex)", status: "run", holdsMutex: true };
  });
  // 2: C 가 mutex 를 쥔 채 wait(full) -> full=0 이라 잠듦!
  step((s) => {
    s.actor = "C";
    s.waitOn.full = "C";
    s.changedSem = ["full"];
    s.c = { action: "wait(full)", status: "sleep", holdsMutex: true };
  });
  // 3: P 가 값을 넣으려 wait(mutex) -> mutex=0 이라 잠듦!
  step((s) => {
    s.actor = "P";
    s.waitOn.mutex = "P";
    s.changedSem = ["mutex"];
    s.p = { action: "wait(mutex)", status: "sleep", holdsMutex: false };
    s.deadlock = true;
  });
  // 4: 교착 확인 (빈 칸 둘인데 둘 다 잠듦)
  step((s) => {
    s.actor = null;
    s.changedSem = ["full", "mutex"];
    s.deadlock = true;
    s.summary = true;
  });
  return out;
}

export const describe = (s: SemBufState): string => {
  const slots = s.buf.map((x) => x ?? "_").join(",");
  return `buf [${slots}] | empty ${s.sem.empty} full ${s.sem.full} mutex ${s.sem.mutex} | inFlight ${s.inFlight} | P:${s.p.status}${s.p.holdsMutex ? "(mutex)" : ""} C:${s.c.status}${s.c.holdsMutex ? "(mutex)" : ""}${s.deadlock ? " | deadlock" : ""}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<SemBufState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const right = runRightOrder();
  const rightCaptions = [
    say(
      "두 칸짜리 버퍼입니다. empty 는 2, full 은 0, mutex 는 1 로 시작합니다.",
      "A two-slot buffer starts with empty = 2, full = 0 and mutex = 1.",
    ),
    say(
      "소비자 C 가 wait(full) 을 부르지만 0 이라 잠듭니다. mutex 는 쥐지 않았습니다.",
      "Consumer C calls wait(full) and sleeps because full is 0. It does not hold mutex.",
    ),
    say(
      "생산자 P 가 wait(empty) 로 빈 칸을 하나 잡고(2 -> 1), mutex 를 얻습니다.",
      "Producer P takes a free slot with wait(empty) (2 -> 1) and locks mutex.",
    ),
    say(
      "P 가 첫 칸에 A 를 넣고 곧바로 post(mutex) 로 잠금을 놓습니다.",
      "P puts A in slot 0 and immediately releases mutex with post(mutex).",
    ),
    say(
      "P 가 post(full) 을 부르자 잠들어 있던 C 가 깨어나 찬 칸 하나를 이어받습니다.",
      "P calls post(full), waking C to take the filled slot.",
    ),
    say(
      "P 가 남은 빈 칸도 wait(empty) 로 잡고 mutex 안에서 B 를 둘째 칸에 넣습니다.",
      "P takes the last free slot with wait(empty) and puts B in slot 1 under mutex.",
    ),
    say(
      "P 가 mutex 를 놓고 post(full) 을 부릅니다. 버퍼 [A, B] 가 가득 찼습니다.",
      "P releases mutex and calls post(full). Buffer [A, B] is now full.",
    ),
    say(
      "P 가 셋째 값을 넣으려 wait(empty) 에서 잠듭니다. 역시 mutex 는 비어 있습니다.",
      "P tries a third item and sleeps on empty, again without holding mutex.",
    ),
    say(
      "C 가 mutex 를 얻어 첫 칸의 A 를 꺼냅니다. P 가 잠들어도 막히지 않습니다.",
      "C locks mutex and takes A from slot 0. P sleeping does not block C.",
    ),
    say(
      "C 가 mutex 를 놓고 post(empty) 를 부르자 잠들어 있던 P 가 깨어납니다.",
      "C releases mutex and calls post(empty), waking the sleeping P.",
    ),
    say(
      "깨어난 P 가 mutex 안에서 첫 칸에 C 를 넣고 full 을 2 로 올립니다.",
      "P locks mutex, puts C into slot 0, releases mutex and raises full to 2.",
    ),
    say(
      "잠들 수 있는 wait 는 mutex 밖에 둡니다. empty + full + 진행 칸은 늘 2 입니다.",
      "Keep blocking waits outside mutex. empty + full + in-flight always equals 2.",
    ),
  ];

  const dl = runMutexOutside();
  const dlCaptions = [
    say(
      "이번에는 wait(mutex) 를 맨 바깥에 둔 잘못된 순서입니다.",
      "This broken version puts wait(mutex) on the outside of put and take.",
    ),
    say(
      "소비자 C 가 먼저 돌아 wait(mutex) 로 잠금을 쥡니다(mutex 1 -> 0).",
      "Consumer C runs first and locks mutex (1 -> 0).",
    ),
    say(
      "버퍼가 비어 C 가 wait(full) 에서 잠듭니다. 하지만 mutex 를 그대로 쥐고 있습니다.",
      "The buffer is empty, so C sleeps on full while still holding mutex.",
    ),
    say(
      "생산자 P 가 값을 넣으려 wait(mutex) 를 부르지만 0 이라 잠듭니다. 모두 멈췄습니다.",
      "Producer P calls wait(mutex) to put an item and sleeps too. Both are stuck.",
    ),
    say(
      "빈 칸이 둘이나 있는데 C 는 P 의 full 을, P 는 C 의 mutex 를 기다리는 교착 상태입니다.",
      "Two slots are free, yet C waits for P's full and P waits for C's mutex: deadlock.",
    ),
  ];

  const toFrames = (states: SemBufState[], captions: string[]): Frame<SemBufState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("바른 순서", "Right order"), frames: toFrames(right, rightCaptions) },
    { label: say("잠금 먼저", "Mutex outside"), frames: toFrames(dl, dlCaptions) },
  ];
}
